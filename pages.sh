# Cloudflare Pages: copies only the files players need into dist/
set -e
rm -rf dist && mkdir dist
cp -r a screenshots .well-known _headers index.html privacy.html delete.html manifest.webmanifest sw.js icon-*.png dist/
