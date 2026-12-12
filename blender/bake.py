"""Optional static AO pass, after npm run models.

python3 -m pip install numpy scipy Pillow embreex
python3 blender/bake.py [shell social suite] [--samples 48]

Each input comes from build.py. Its metric, box-projected texture coordinates
already separate sides into islands. Pack the larger islands into TEXCOORD_1.
Very small pieces interpolate vertex occlusion along an isolated grey ramp in
the same atlas. This avoids thousands of tiny charts and additional vertices.
"""
import argparse
from pathlib import Path
import json
import struct
import subprocess
import tempfile

from embreex import mesh_construction, rtcore_scene
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
GLTF = ROOT / 'node_modules' / '.bin' / 'gltf-transform'
PARTS = ('shell', 'social', 'suite')
PADDING = 4
STRIP = 48
RAMP_WIDTH = 128


def pack_glb(doc, binary):
    doc['buffers'][0]['byteLength'] = len(binary)
    header = json.dumps(doc, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    size = len(header) + len(binary) + 28
    return (struct.pack('<4sIII4s', b'glTF', 2, size, len(header), b'JSON') +
            header + struct.pack('<I4s', len(binary), b'BIN\0') + binary)


class Model:
    """Handle the single-scene, unskinned static subset exported by build.py."""

    def __init__(self, name, tmp):
        self.name = name
        self.temp = tmp / (name + '.glb')
        subprocess.run([GLTF, 'dequantize', PUBLIC / (name + '.glb'), self.temp], check=True)
        with self.temp.open('rb') as stream:
            size = struct.unpack('<5I', stream.read(20))[3]
            doc = self.doc = json.loads(stream.read(size))
            stream.read(8)
            self.binary = stream.read()
        verts, normals, faces, uv, boundaries, materials = [], [], [], [], [], []
        offset = 0
        for node in doc['nodes']:
            if 'mesh' not in node:
                continue
            if 'rotation' in node or 'matrix' in node or node.get('children'):
                raise ValueError('Expected world-aligned geometry exported by build.py')
            for primitive in doc['meshes'][node['mesh']]['primitives']:
                attr = primitive['attributes']
                v = self.array(attr['POSITION']) * np.asarray(node.get('scale', [1]), np.float32)
                v += np.asarray(node.get('translation', [0]), np.float32)
                verts.append(v)
                normals.append(self.array(attr['NORMAL']))
                uv.append(self.array(attr['TEXCOORD_0']))
                f = self.array(primitive['indices']).reshape(-1, 3).astype(np.int32)
                faces.append(offset + f)
                mat = doc['materials'][primitive['material']]['name']
                materials.extend([mat] * len(f))
                boundaries.append((attr, slice(offset, offset + len(v))))
                offset += len(v)
        self.p = np.vstack(verts)
        self.n = np.vstack(normals)
        self.uv = np.vstack(uv)
        self.f = np.vstack(faces)
        self.mats = np.array(materials)
        self.slices = boundaries

    def array(self, index):
        acc = self.doc['accessors'][index]
        view = self.doc['bufferViews'][acc['bufferView']]
        dt = np.dtype({5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[acc['componentType']])
        cols = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[acc['type']]
        start = view.get('byteOffset', 0) + acc.get('byteOffset', 0)
        stride = view.get('byteStride', dt.itemsize * cols)
        return np.ndarray((acc['count'], cols), dt, self.binary, start, (stride, dt.itemsize))

    def write(self, atlas_uv, image):
        base = self.name + '-ao'
        doc = self.doc
        blob = bytearray(self.binary)
        for attr, section in self.slices:
            coords = np.ascontiguousarray(atlas_uv[section], dtype='<f4')
            attr['TEXCOORD_1'] = len(doc['accessors'])
            doc['accessors'].append(dict(bufferView=len(doc['bufferViews']), count=len(coords),
                                         componentType=5126, type='VEC2'))
            doc['bufferViews'].append(dict(buffer=0, byteLength=coords.nbytes,
                                           byteOffset=len(blob), target=34962))
            blob.extend(coords.tobytes())
        self.temp.write_bytes(pack_glb(doc, blob))
        dest = PUBLIC / (base + '.glb')
        subprocess.run([GLTF, 'meshopt', self.temp, dest, '--level', 'high',
                        '--quantize-position', '16', '--quantize-texcoord', '16'], check=True)
        Image.fromarray(image).save(PUBLIC / (base + '.webp'), quality=91, method=5)

    def layout(self, size):
        # Reuse connectivity of the UV0 charts. No indices or normals change.
        a = self.f.flatten()
        b = self.f[:, [1, 2, 0]].flatten()
        graph = coo_matrix((np.ones_like(a), (a, b)), shape=(len(self.p),) * 2)
        num, chart = connected_components(graph, directed=False)
        low = np.full((num, 2), np.inf, np.float32)
        high = -low
        np.minimum.at(low, chart, self.uv)
        np.maximum.at(high, chart, self.uv)
        span = high - low
        # Rotate wide islands for efficient shelf packing.
        flip = span[:, 0] < span[:, 1]
        span[flip] = span[flip, ::-1]
        visible = np.ones(num, dtype=bool)
        if self.name == 'shell':
            # Never viewed from below the foundation or above the ceiling.
            up = self.n[self.f[:, 0], 1]
            hidden = ((self.mats == 'floor') & (up < -.85)) | ((self.mats == 'ceiling') & (up > .85))
            visible[chart[self.f[hidden, 0]]] = False
        # Thin bevels and tiny appliqués interpolate better than sub-pixel charts.
        tris = self.p[self.f]
        area = np.linalg.norm(np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0]), axis=1) * .5
        coverage = np.bincount(chart[self.f[:, 0]], weights=area, minlength=num)
        atlas = visible & (span[:, 1] > .05) & (coverage > .018)
        order = np.where(atlas)[0]
        order = order[np.argsort(-span[order, 1], kind='stable')]
        pos = np.zeros((num, 2), np.float32)
        density = min((size - 2 * PADDING) / span[order].max(),
                      np.sqrt(size * (size - STRIP) / span[order].prod(axis=1).sum()))
        for _ in range(100):
            dims = np.ceil(span * density).astype(int) + 2 * PADDING
            x = y = row = 0
            for idx in order:
                w, h = dims[idx]
                if x + w > size:
                    x, y, row = 0, y + row, 0
                pos[idx] = [x + PADDING, y + PADDING]
                row = max(row, h)
                x += w
            if y + row <= size - STRIP:
                break
            density *= .96
        else:
            raise RuntimeError('Atlas too small')
        print(f'{self.name}: {len(order)} large islands of {num}, {density:.1f} texels/m', flush=True)
        uv = self.uv - low[chart]
        uv[flip[chart]] = uv[flip[chart], ::-1]
        return pos[chart] + uv * density, atlas[chart]


def ray_scene(models):
    scene = rtcore_scene.EmbreeScene()
    for model in models:
        cast = ~np.isin(model.mats, ('window', 'glass', 'mirror-glass', 'ceiling-light'))
        mesh_construction.TriangleMesh(scene, model.p, model.f[cast])
    return scene


def ambient(scene, points, normals, count):
    """Cosine-weighted hemisphere with a golden-angle sequence per point."""
    result = np.empty(len(points), np.float32)
    rng = np.random.default_rng(2035)
    radius = np.sqrt((np.arange(count, dtype=np.float32) + .5) / count)
    rise = np.sqrt(1 - radius ** 2)
    for start in range(0, len(points), 4096):
        batch = slice(start, start + 4096)
        n = normals[batch].copy()
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), .001)
        tangent = np.stack((n[:, 2], np.zeros(len(n), np.float32), -n[:, 0]), axis=1)
        tangent[np.abs(n[:, 1]) > .99] = [1, 0, 0]
        tangent -= n * (n * tangent).sum(axis=1, keepdims=True)
        tangent /= np.maximum(np.linalg.norm(tangent, axis=1, keepdims=True), .001)
        side = np.cross(n, tangent)
        angle = (rng.random((len(n), 1), dtype=np.float32) * (2 * np.pi) +
                 np.arange(count, dtype=np.float32) * 2.399963)
        directions = ((radius * np.cos(angle))[:, :, None] * tangent[:, None, :] +
                      (radius * np.sin(angle))[:, :, None] * side[:, None, :] +
                      rise[:, None] * n[:, None, :]).reshape(-1, 3)
        origins = np.repeat(points[batch] + n * .0022, count, axis=0)
        distances = scene.run(origins, directions, np.full(len(origins), 10., np.float32), query='DISTANCE')
        d = np.minimum(distances, 10.)
        # Short contact shadows plus a slower room-scale falloff.
        blocked = .50 * np.exp(-d / .13) + .33 * np.exp(-d / .76) + .17 * np.exp(-d / 3.8)
        result[batch] = 1 - .91 * blocked.reshape(-1, count).mean(axis=1)
    return result


def raster(model, uv, mapped, size):
    """Rasterize triangles at pixel centres and interpolate world positions."""
    mask = np.zeros((size, size), bool)
    points = np.zeros((size, size, 3), np.float32)
    normals = np.zeros_like(points)
    for face in model.f[mapped[model.f[:, 0]]]:
        coords = uv[face] - .5
        x0, y0 = np.ceil(coords.min(axis=0)).astype(int)
        x1, y1 = np.floor(coords.max(axis=0)).astype(int)
        if x0 > x1 or y0 > y1:
            continue
        ax, ay = coords[0]
        (bx, by), (cx, cy) = coords[1:] - coords[0]
        det = bx * cy - by * cx
        if abs(det) < .00001:
            continue
        x = np.arange(x0, x1 + 1, dtype=np.float32) - ax
        y = np.arange(y0, y1 + 1, dtype=np.float32)[:, None] - ay
        b = (cy * x - cx * y) / det
        c = (bx * y - by * x) / det
        ii, jj = np.nonzero((b >= -1e-5) & (c >= -1e-5) & (b + c <= 1.00001))
        if not len(ii):
            continue
        b, c = b[ii, jj], c[ii, jj]
        weights = np.stack([1 - b - c, b, c], axis=1)
        idx = ii + y0, jj + x0
        mask[idx] = True
        points[idx] = weights @ model.p[face]
        normals[idx] = weights @ model.n[face]
    return mask, points[mask], normals[mask]


def bake(model, scene, count, size):
    uv, mapped = model.layout(size)
    mask, positions, normals = raster(model, uv, mapped, size)
    print(f'Casting {count} rays at {len(positions)} texels and {sum(~mapped)} vertices', flush=True)
    img = np.ones(mask.shape, np.float32)
    img[mask] = ambient(scene, positions, normals, count)
    # Fill gutters before filtering to avoid light seams at chart boundaries.
    nearest = distance_transform_edt(~mask, return_distances=False, return_indices=True)
    img = gaussian_filter(img[tuple(nearest)], sigma=.82)
    grey = ambient(scene, model.p[~mapped], model.n[~mapped], count)
    # A short ramp keeps the texture derivative small on millimetre details.
    img[-STRIP:] = np.clip((np.arange(size) - size / 2) / RAMP_WIDTH + .5, 0, 1)
    uv[~mapped, 0] = .5 + size / 2 + (grey - .5) * RAMP_WIDTH
    uv[~mapped, 1] = size - STRIP / 2
    model.write(uv / size, np.rint(img * 255).clip(0, 255).astype(np.uint8))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('parts', nargs='*', default=list(PARTS))
    parser.add_argument('--samples', type=int, default=48)
    parser.add_argument('--scale', type=float, default=1)
    args = parser.parse_args()
    if not set(args.parts) <= set(PARTS) or args.samples < 1:
        parser.error('Choose shell, social or suite and a positive sample count.')
    with tempfile.TemporaryDirectory() as folder:
        models = {name: Model(name, Path(folder)) for name in PARTS}
        scene = ray_scene(models.values())
        for name in args.parts:
            bake(models[name], scene, args.samples, round(args.scale * (2048 if name == 'shell' else 1536)))
