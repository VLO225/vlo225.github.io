#!/usr/bin/env bash
# Shrink a GLB for embedding: dedup, prune, weld, simplify, resize textures, JPEG, meshopt.
# Usage: tools/optimize_glb.sh in.glb out.glb [--ratio 0.5] [--error 0.001] [--tex 1024] [--quality 80] [--keep-png] [--no-simplify]
#   --ratio      share of vertices to keep (default 0.5)
#   --error      simplify stops before this error, as a fraction of mesh radius (default 0.001)
#   --tex        max texture size in px (default 1024)
#   --quality    JPEG quality for colour textures (default 80)
#   --keep-png   don't convert textures to JPEG (use when textures need alpha)
#   --no-simplify  skip simplify (hard-surface models with few triangles)
# Pages that load the result must register MeshoptDecoder (src/lib/loadGLB.js does).
set -euo pipefail
cd "$(dirname "$0")/.."
in=$1; out=$2; shift 2 || { echo "Usage: tools/optimize_glb.sh in.glb out.glb [options]"; exit 1; }
ratio=0.5; err=0.001; tex=1024; q=80; jpeg=1; simp=1
while [ $# -gt 0 ]; do
  case $1 in
    --ratio) ratio=$2; shift 2;; --error) err=$2; shift 2;; --tex) tex=$2; shift 2;;
    --quality) q=$2; shift 2;; --keep-png) jpeg=0; shift;; --no-simplify) simp=0; shift;;
    *) echo "unknown option $1"; exit 1;;
  esac
done
gt=./node_modules/.bin/gltf-transform
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
size() { stat -c %s "$1"; }
verts() { python3 -c '
import json,struct,sys
b=open(sys.argv[1],"rb").read(); n=struct.unpack("<I",b[12:16])[0]; j=json.loads(b[20:20+n])
print(f"{sum(j["accessors"][p["attributes"]["POSITION"]]["count"] for m in j.get("meshes",[]) for p in m["primitives"] if "POSITION" in p["attributes"]):,}")' "$1"; }
human() { awk -v b="$1" 'BEGIN{ if (b>=1048576) printf "%.2f MB", b/1048576; else printf "%.0f KB", b/1024 }'; }

cp "$in" "$tmp/0.glb"
$gt dedup "$tmp/0.glb" "$tmp/1.glb" >/dev/null
$gt prune "$tmp/1.glb" "$tmp/2.glb" >/dev/null
$gt weld "$tmp/2.glb" "$tmp/3.glb" >/dev/null
if [ $simp = 1 ]; then $gt simplify "$tmp/3.glb" "$tmp/4.glb" --ratio "$ratio" --error "$err" >/dev/null; else cp "$tmp/3.glb" "$tmp/4.glb"; fi
$gt resize "$tmp/4.glb" "$tmp/5.glb" --width "$tex" --height "$tex" >/dev/null
if [ $jpeg = 1 ]; then $gt jpeg "$tmp/5.glb" "$tmp/6.glb" --quality "$q" --formats "*" >/dev/null; else cp "$tmp/5.glb" "$tmp/6.glb"; fi
$gt meshopt "$tmp/6.glb" "$out" >/dev/null

a=$(size "$in"); b=$(size "$out")
echo "$(basename "$in"): $(human $a) -> $(human $b), vertices $(verts "$in") -> $(verts "$out") ($(awk -v a=$a -v b=$b 'BEGIN{printf "%.0f", 100*b/a}')%)  [simplify ${simp:+ratio $ratio}, textures ≤${tex}px$( [ $jpeg = 1 ] && echo ", JPEG q$q"), meshopt]"
