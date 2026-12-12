#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
blender_bin="${BLENDER:-blender}"
if ! command -v "$blender_bin" >/dev/null; then blender_bin=/Applications/Blender.app/Contents/MacOS/Blender; fi
if [ "$#" -eq 0 ]; then set -- shell social suite; fi
for part in "$@"; do
  case "$part" in
    shell|social|suite) ;;
    *) echo "Expected shell, social or suite." >&2; exit 2 ;;
  esac
  "$blender_bin" -b --python-exit-code 1 -P blender/build.py -- "$part" "public/$part.glb"
  node_modules/.bin/gltf-transform meshopt "public/$part.glb" "public/$part.glb" --level high
done
# A moved chair also affects shadows on the floor. Refresh all three atlases.
if [ "${SKIP_AO:-0}" != 1 ]; then
  OPENBLAS_NUM_THREADS=1 "${PYTHON:-python3}" blender/bake.py
fi
