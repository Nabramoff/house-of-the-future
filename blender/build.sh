#!/usr/bin/env bash
set -eu
blender_bin="${BLENDER:-blender}"
if ! command -v "$blender_bin" >/dev/null; then blender_bin=/Applications/Blender.app/Contents/MacOS/Blender; fi
for part in ${*:-shell social suite}; do
  "$blender_bin" -b --python-exit-code 1 -P blender/build.py -- "$part" "public/$part.glb"
  node_modules/.bin/gltf-transform meshopt "public/$part.glb" "public/$part.glb" --level high
done
