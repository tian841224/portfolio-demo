#!/usr/bin/env bash
# Offline only. Run from the project checkout with Node 24, Embree 4,
# OpenMP, an optimizing C++ compiler, and ImageMagick available.
set -euo pipefail
src="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf -- "$work"' EXIT
cd "$work"
node --experimental-transform-types "$src/collect.mjs"
"${CXX:-g++}" -std=c++17 -O3 -march=native -ffast-math -fopenmp "$src/bake.cpp" -lembree4 -o bake
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-2}"
for layout in east west; do
  ./bake "$layout" "${SAMPLES:-92}"
  convert "$layout.ppm" -quality 97 "light-$layout.webp"
done
cp light-east.webp light-west.webp "$src/../"
