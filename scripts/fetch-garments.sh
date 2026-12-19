#!/bin/sh
# Garment photos are binary assets hosted on the live demo; fetch them locally.
set -e
mkdir -p public/garments
for n in dress jacket overshirt sweater; do
  curl -fsSL "https://fitcheck-for-shops-dbot.vercel.app/garments/$n.jpg" -o "public/garments/$n.jpg"
done
echo "Garment photos downloaded to public/garments/"
