# Images, logos and illustrations

Prefer supplied transparent PNG/WebP logos or screenshots; use `asset` IDs in layers. Never invent a filesystem path or image URL. The editor embeds images, including SVG imports rasterised to PNG. unDraw illustrations must be supplied by the user (never fetched or bundled); assets with an unDraw `credit` should keep it. For layered depth, place an illustration over a soft dark ellipse ground shadow and give the image `shadowBlur` plus a slow `y` float track. In the browser workflow, existing payloads are represented by `KEEP_EXISTING_EMBEDDED_ASSET`; preserve their IDs and markers. Only the editor can resolve these markers against its current project.

For filesystem-capable LLMs, create an asset manifest next to the files:

```json
{
  "companyLogo": {
    "path": "images/logo.png",
    "name": "Company logo",
    "credit": "Asset supplied by the user"
  }
}
```

Reference `companyLogo` from the draft's image layer, then run from the package root:

```sh
node scripts/embed-assets.cjs draft.json assets.json final.motion.json
node scripts/validate.cjs final.motion.json
```

Manifest paths are relative to the manifest. Embedding accepts PNG/JPEG/WebP and MP4/WebM and refuses to overwrite an existing output file. It replaces/creates the requested asset entries and validates the final project. A draft may therefore have missing assets until this step. Other than this temporary draft, deliver valid self-contained project JSON. Store original source/credit strings when known. Credit metadata is not automatically drawn on the stage: add a visible text layer when needed.

## Local illustration library

When the user has a local illustration library (filenames are listed in the editor prompt), add depth with it. Return `{"project": {...}, "illustrations": [placements]}`, where a placement is `{scene, file, x, y, width, height, index, layer:"back"|"mid"|"front", motion:"float"|"sway"|"none", start}`. Use only listed filenames, use each file once, and keep front/mid boxes clear of text and cards. Use faded `layer:"back"` plates where space is tight. The editor imports, recolours and shadows each file itself. Never embed illustration bytes.
