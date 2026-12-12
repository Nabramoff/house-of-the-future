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
