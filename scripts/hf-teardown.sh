#!/usr/bin/env bash
# hf-teardown.sh — generate a Higgsfield "tech part teardown frame" sequence
# and drop the frames into public/teardown/<slug>/ for Teardown3D to consume.
#
# Usage:
#   ./scripts/hf-teardown.sh <slug> <job_type> [frame_count]
#
# Example:
#   ./scripts/hf-teardown.sh motherboard flux_pro 8
#
# Each frame is rendered from the SAME base prompt with a numbered suffix so the
# sequence reads as a layered teardown (component layers peeling apart), which
# Teardown3D then lays out as a 3D exploded assembly.
#
# Prerequisite: `higgsfield auth login` (browser OAuth) + a workspace selected.
set -euo pipefail

SLUG="${1:?usage: hf-teardown.sh <slug> <job_type> [frame_count]}"
JOB="${2:?job_type (e.g. flux_pro, flux_dev, seedream, ideogram, recraft)}"
COUNT="${3:-8}"

OUT="public/teardown/${SLUG}"
mkdir -p "$OUT"

BASE_PROMPT=(
  "macro studio photograph of a modern computer motherboard and CPU cooler"
  "in an exploded teardown layout on a matte black surface, cinematic rim lighting"
  "with cyan accent light, hyper-realistic, 8k, f/2.8, shallow depth of field"
  "component layers separated and floating apart like an exploded assembly"
)
BASE_PROMPT="${BASE_PROMPT[*]}"

echo "Generating ${COUNT} teardown frames for '${SLUG}' via ${JOB}..."

for i in $(seq 1 "$COUNT"); do
  PAD=$(printf '%02d' "$i")
  PROMPT="${BASE_PROMPT}. Frame ${i} of ${COUNT}: component layer ${i} separated and suspended, "
  PROMPT+="clean technical illustration style, dark studio backdrop, neon cyan edge highlights."

  echo "  -> frame ${PAD}"
  URL=$(higgsfield generate create "$JOB" \
    --prompt "$PROMPT" \
    --wait --wait-timeout 10m --wait-interval 5s \
    --json 2>/dev/null \
    | node -e '
        let s=""; process.stdin.on("data",d=>s+=d);
        process.stdin.on("end",()=>{
          let j={};
          try { j=JSON.parse(s); } catch(e){ process.stderr.write("parse: "+s.slice(0,200)+"\n"); process.exit(2); }
          const url = j.result?.url || j.url || j.assets?.[0]?.url || j.files?.[0]?.url || "";
          if (!url) { process.stderr.write("no url in: "+s.slice(0,300)+"\n"); process.exit(3); }
          process.stdout.write(url);
        });')

  if [ -z "$URL" ]; then
    echo "  !! frame ${PAD} produced no URL — skipping"
    continue
  fi
  curl -fsSL "$URL" -o "${OUT}/frame-${PAD}.jpg" && echo "     saved ${OUT}/frame-${PAD}.jpg"
done

echo "Done. Frames are in ${OUT}/"
echo "Wire them into Teardown3D with frames={[...import.meta.glob]} or a manifest."