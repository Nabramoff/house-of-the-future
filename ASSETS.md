# Asset register

## Materials and outdoor lighting

All source scans and panoramas below are from [Poly Haven](https://polyhaven.com/license), released under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/). The runtime files are served locally. The renderer makes no calls to Poly Haven.

| File prefix in `public/maps` | Source | Artists | Treatment |
| --- | --- | --- | --- |
| `floor` | [Laminate Floor 02](https://polyhaven.com/a/laminate_floor_02) | Charlotte Baglioni, Dario Barresi | Lightened to match white oak |
| `oak` | [White Oak Veneer](https://polyhaven.com/a/white_oak_veneer) | Jenelle van Heerden | Pale joinery finish |
| `walnut` | [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) | Jenelle van Heerden | Warm stain |
| `plaster` | [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | Reduced contrast for painted walls |
| `stone` | [Marble Rock 01](https://polyhaven.com/a/marble_rock_01) | Amal Kumar | Shallow relief and a polished finish |
| `tile` | [Marble 01](https://polyhaven.com/a/marble_01) | Rob Tuytel | Honed, warm grey |
| `fabric` | [Rough Linen](https://polyhaven.com/a/rough_linen) | colormass, Rico Cilliers | Neutralized for dye colors in the scene |
| `garden` | [Garden Nook](https://polyhaven.com/a/garden_nook) | Dimitrios Savva, Jarod Guest | 1K Radiance HDR lighting and a tone-mapped 4K backdrop |

`steel` is an original procedurally generated brushed finish. A fixed seed controls the variation across the grain.

Each surface has an sRGB `.color.webp`, tangent-space OpenGL `.normal.webp` and linear `.arm.webp`. The packed channels store ambient occlusion in red, roughness in green and metalness in blue.

## Rebuilding the maps

The runtime assets are checked in. Regeneration requires a standalone Python 3 interpreter with NumPy and Pillow, plus curl on the system path. Run `python3 blender/prepare_maps.py` from the project root. An optional first argument sets a local source-cache directory. The script verifies the original download hashes before processing. It uses direct links to the CC0 assets and does not require an API key.

## Scene geometry and ambient occlusion

The shell, furnishings and hardware are authored for this project. The three scene models use Blender 4.3.2 and the glTF Transform CLI included in the package lock. The web build uses the checked-in GLBs and atlases directly.

To regenerate the models from the project root, install Blender and use a standalone Python 3.12 environment. The bake uses Embree through its Python bindings. It has been tested on Linux x86-64. A platform with a matching embreex wheel is needed to repeat that step.

```sh
npm ci
python3 -m pip install numpy scipy Pillow embreex
npm run models
```

The script checks for Blender on the command path and in the default macOS app bundle. Set `BLENDER` or `PYTHON` to override either executable. To rebuild one model, use `npm run models -- social`, substituting `shell` or `suite` as needed. Even one moved object can affect shadows in another model, so the script refreshes all three ambient occlusion maps and the corresponding `-ao.glb` files. It traces rays against all three meshes. Each atlas uses the second set of texture coordinates, independent of the repeating material maps.

For geometry-only inspection, use `SKIP_AO=1 npm run models`. Run `python3 blender/bake.py` afterwards to refresh the runtime files. For a quick preview of just one atlas, pass the model name and a lower sample count, for example `python3 blender/bake.py shell --samples 16`. The default is 48 rays per sample.

## Type and interface

- [Manrope](https://github.com/sharanda/manrope) by the Manrope Project Authors is distributed through Fontsource under the SIL Open Font License 1.1.
- [Lucide](https://lucide.dev/) icons are distributed under ISC, including Feather components under MIT.

The distribution includes [third-party notices](public/maps/LICENSES.txt) for the font, icons and runtime code.

## Images and sound

The landing image and Open Graph crop are original Cycles renders of the Blender scene, using the same materials as the tour. The favicon and outline house mark are original SVG paths. The muted-by-default click and motor sounds are generated with Web Audio. No video frames, third-party furniture models or recorded sounds are included.
