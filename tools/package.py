"""Builds dist/fabric-repo-picker-<version>.zip with only the files Chrome Web Store needs. Run: python tools/package.py"""
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
ver = json.loads((root / "manifest.json").read_text(encoding="utf-8"))["version"]
files = ["manifest.json", "background.js", "content.js", "content.css", "popup.html", "popup.js",
         "icons/icon16.png", "icons/icon32.png", "icons/icon48.png", "icons/icon128.png"]
out = root / "dist"
out.mkdir(exist_ok=True)
zip_path = out / f"fabric-repo-picker-{ver}.zip"
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(root / f, f)  # forward slashes in the path, as Chrome expects
print("Laget", zip_path)
