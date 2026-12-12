"""Build compact runtime maps from CC0 originals using Python, Pillow and NumPy.

Run with an ordinary Python interpreter, separately from Blender. The argument
sets the download cache. The app never contacts a third-party server at runtime.
"""
from concurrent.futures import ThreadPoolExecutor
import hashlib
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageFilter

OUTPUT = Path(__file__).resolve().parents[1] / "public" / "maps"
CACHE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / "house-materials"
ORIGIN = "https://dl.polyhaven.org/file/ph-assets"

# Scan, calibrated sRGB reflectance, contrast, mean roughness, bump strength,
# output size, WebP quality. The palette is shared by cabinetry and furnishings.
FINISH = {
    "floor": ("laminate_floor_02", "d0b490", 1.19, .48, 1.6, 1024, 89),
    "oak": ("white_oak_veneer", "c5a27c", 1.55, .56, 1.25, 768, 85),
    "walnut": ("american_walnut_veneer", "855c41", 1.85, .55, 1.8, 768, 85),
    "tile": ("marble_01", "d0c7b8", 1.03, .52, 2.1, 1024, 86),
    "stone": ("marble_rock_01", "dedbd2", .34, .34, .17, 768, 83),
    "fabric": ("rough_linen", "ededed", 1.2, .82, 1.8, 512, 87),
    "plaster": ("white_plaster_02", "f3f3f3", .38, .9, .7, 512, 80),
}

# SHA-256 of the source bytes, in diffuse, OpenGL normal, ARM order.
HASHES = {
    "laminate_floor_02": (
        "c112a8fb107d8600a2974af2f9fa9b595c491a33a59982e22706e9650990bf8f",
        "ec501e1c76269cabc1648ab0e3f38db1b062ffef7ff4ce037fdc369383afd005",
        "92b006e3cb98766cb904b5b373d1264290e1cd10fe4ab7a85425db33f0313a75",
    ),
    "white_oak_veneer": (
        "8fdec14fd3c06de907693c9c3241037dc93327ad907296371a2f74a0becd8187",
        "9e8dd65e443d92107caa4cd30403d78946a8b8c5a6029e6446c7368865b1d1c0",
        "2f63287f2bf442ea4872efb26ae4f6f1d239e772a2f251503dd10a4f77fd65b8",
    ),
    "american_walnut_veneer": (
        "10d983003bb686db4af3d35d91197fdb6144dcd15d3dcea2ef315600f51b1af5",
        "f54890d8dd352c8668d643adaa0ad66bd5a3b62995198b7dfb518fa59efebca2",
        "a69d43fc2b645e76c0792c1683a2e8deee8074ba86bce4e121b4625d27505923",
    ),
    "marble_01": (
        "b10dabea976d68baa976a0d4e8dac58789df8d26a1b50697f320106f1b00a229",
        "77c2a9b549a6a408659f8197be91945aeb0abc33e697f1dd2ce24ee8dc7c2bc0",
        "84b1516c27b4393230e77e0aa525186b4a8a415169661a4385f02dcb10c14104",
    ),
    "marble_rock_01": (
        "dcceb9961c1200d6c857006db0fbfaef92fd6734e626d9587eae5691e6c0262c",
        "f58278371ae22559bf290348771b6ec83cc591d5eeba60c9671df4f16013901e",
        "527dcdc4bade9275357a7dc9b5cc48c40459bc97db5c06d5fcab568aa53dd6fc",
    ),
    "rough_linen": (
        "04897d7611d7390ddf5b2c6f7273f448dfc48341fdbd1f4f207fa30b331d7f57",
        "e2402166d1a489f7414814e69e1836ab672aa24e30bec2d41fea356f81687e53",
        "e1ca6b51ed62834063253e08f8f2e23836aa00d72675b960ddd8e608d9f0c7e6",
    ),
    "white_plaster_02": (
        "a1ebbe091bd1ae93d2abd5de8d69f9003a8d0ee6532bcf9a87c2492c97051f23",
        "eb572ca3630d5bfde72e2601b1f02412da23ca005cd19384dced8690be4cb783",
        "2bb1115821715dfd8bbd1c5a294a5bb43b97d5c46b1aa8aa8f744bcaf5eeeb10",
    ),
    "garden_nook": (
        "f8c7970483be873487fabc0f07891be7e1551220dba911ea9dadd56f8a336a00",
        "dc922aa99586db3bb133825737841778037146b7732845bbd1c489e124c95e14",
    ),
}


def acquire(job):
    resource, digest = job
    target = CACHE / resource.split("/")[-1]
    if not target.exists():
        subprocess.run(["curl", "--fail", "--silent", "--show-error", "--retry", "3", "--location",
                        f"{ORIGIN}/{resource}", "-o", str(target)], check=True)
    if hashlib.sha256(target.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected checksum for {target}. Check the source before continuing.")


def save(key, pixels, quality, size=None):
    img = Image.fromarray(np.rint(pixels).clip(0, 255).astype(np.uint8))
    if size:
        img = img.resize((size, size), Image.Resampling.LANCZOS)
    img.save(OUTPUT / f"{key}.webp", quality=quality, method=5)


def material(name):
    source, tint, contrast, roughness, strength, size, quality = FINISH[name]
    albedo, normal, arm = [
        np.asarray(Image.open(CACHE / f"{source}_{channel}_1k.jpg").convert("RGB"), np.float32)
        for channel in ("diff", "nor_gl", "arm")
    ]
    base = np.array(tuple(bytes.fromhex(tint)), np.float32)
    detail = albedo - albedo.mean(axis=(0, 1))
    neutral = detail.mean(axis=2, keepdims=True)
    chroma = 0 if name in ("fabric", "plaster") else .45
    save(f"{name}.color", base + contrast * (neutral + chroma * (detail - neutral)), quality, size)

    # Recenter compressed source normals, then reconstruct z to keep unit length.
    n = normal[:, :, :2]
    xy = ((n - n.mean(axis=(0, 1))) * (strength / 127.5)).clip(-1, 1)
    z = np.sqrt(np.maximum(0, 1 - (xy * xy).sum(axis=2)))
    save(f"{name}.normal", (np.dstack((xy, z)) + 1) * 127.5, 88, min(size, 512))

    # Preserve occlusion in crevices without darkening smooth painted surfaces.
    arm[:, :, 0] = 255 - (255 - arm[:, :, 0]) * (.25 if name in ("fabric", "plaster", "stone") else .9)
    g = arm[:, :, 1]
    arm[:, :, 1] = roughness * 255 + (g - g.mean()) * (.45 if name == "stone" else 1.25)
    arm[:, :, 2] = 0
    save(f"{name}.arm", arm, 83, min(size, 512))


def steel():
    """Correlated strokes make fine horizontal grain, roughness and relief agree."""
    rng = np.random.default_rng(2035)
    field = np.zeros((512, 512), np.float32)
    for width, weight in [(8, .52), (48, .33), (256, .15)]:
        coarse = rng.normal(0, 1, (512, width)).astype(np.float32)
        # wrap interpolation across the seam
        coarse = np.pad(coarse, ((0, 0), (1, 1)), mode="wrap")
        step = 512 // width
        image = Image.fromarray(coarse).resize((512 + step * 2, 512), Image.Resampling.BILINEAR)
        field += np.asarray(image)[:, step:-step] * weight
    detail = field / field.std()
    save("steel.color", 195 + detail * 6, 84)
    save("steel.arm", np.stack((255 - abs(detail), 97 + detail * 15,
                                np.full_like(detail, 255)), axis=2), 83)
    slope = np.roll(detail, 1, axis=0) - np.roll(detail, -1, axis=0)
    save("steel.normal", np.stack((np.full_like(detail, 128), 128 + slope * 5,
                                   np.full_like(detail, 255)), axis=2), 88)


def panorama():
    """Retain radiance for lighting. Compress the high-res visible panorama separately."""
    shutil.copyfile(CACHE / "garden_nook_1k.hdr", OUTPUT / "garden.hdr")
    with (CACHE / "garden_nook_4k.hdr").open("rb") as stream:
        # Decode planar RGBE scanlines without an extra HDR imaging dependency.
        while (line := stream.readline()) and not line.startswith(b"-Y "):
            pass
        _, h, _, w = line.split()
        height, width = int(h), int(w)
        pixels = np.empty((height, width, 3), np.uint8)
        for row in pixels:
            if stream.read(4) != b"\x02\x02" + width.to_bytes(2, "big"):
                raise ValueError("Unexpected Radiance encoding")
            scan = bytearray()
            while len(scan) < 4 * width:
                count = stream.read(1)[0]
                scan.extend(stream.read(1) * (count - 128) if count > 128 else stream.read(count))
            rgbe = np.frombuffer(scan, np.uint8).reshape((4, width)).astype(np.float32)
            linear = np.ldexp(rgbe[:3], rgbe[3].astype(np.int32) - 136)
            # Lift garden shadows and roll off the sun for an interior exposure.
            exposure = linear * 3.8
            rgb = exposure / (.78 + exposure)
            row[:] = np.rint(255 * np.power(rgb.T, 1 / 2.2)).astype(np.uint8)
    # Windows frame the horizon. Reduce high-frequency detail toward the poles
    # where the equirectangular projection heavily oversamples a tiny solid angle.
    latitude = np.abs(np.linspace(-1, 1, height))
    blend = (255 * np.clip((latitude - .28) / .15, 0, 1)).astype(np.uint8)
    mask = Image.fromarray(blend[:, None]).resize((width, height))
    panorama = Image.fromarray(pixels)
    filtered = Image.composite(panorama.filter(ImageFilter.GaussianBlur(1.7)), panorama, mask)
    filtered.save(OUTPUT / "garden.webp", quality=78, method=5)


if __name__ == "__main__":
    CACHE.mkdir(exist_ok=True, parents=True)
    OUTPUT.mkdir(exist_ok=True, parents=True)
    jobs = [(f"Textures/jpg/1k/{asset}/{asset}_{channel}_1k.jpg", digest)
            for asset, *_ in FINISH.values()
            for channel, digest in zip(("diff", "nor_gl", "arm"), HASHES[asset])]
    jobs += [(f"HDRIs/hdr/{size}/garden_nook_{size}.hdr", digest)
             for size, digest in zip(("1k", "4k"), HASHES["garden_nook"])]
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(acquire, jobs))
    for key in FINISH:
        material(key)
    steel()
    panorama()
