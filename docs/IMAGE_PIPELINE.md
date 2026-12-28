# Local Image Pipeline

A local CLI that replaces the image functions and aliases from `~/.zshrc` (section 8) with a single, predictable command set. It uses **Sharp 0.35.6** from the backend workspace — no extra dependencies, no shell interpolation, no server or Docker involvement.

## Usage

Run from the repository root:

```bash
node scripts/imagePipeline.js <command> <args...> [--out <dir>]
node scripts/imagePipeline.js --help
```

All commands accept absolute or relative origin paths (resolved against the current working directory) and fail with exit code `1` on invalid/missing input or `2` on unknown commands. Input files are never truncated in place: outputs are written atomically and conversion defaults avoid overwriting the origin.

## Command compatibility

| Command | Output | Semantics preserved from `.zshrc` |
| :--- | :--- | :--- |
| `to-favicon <origin>` | `favicons/` + HTML snippet | 32×32 `favicon.ico` (PNG-in-ICO) and `favicon-32x32.png`; sources `<32px` are centered on transparent padding; sources `>=64px` also produce `apple-touch-icon.png` (180×180, white background, alpha removed) and `icon-192.png`; `.svg` origins are copied to `favicon.svg` and advertised in the snippet. |
| `make-pwa-icons <origin>` | `pwa-icons/` | `favicon.png` (32), `apple-touch-icon.png` (180, white), `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png` (centered full canvas). |
| `optimize <image>` | `<name>_opt.<ext>` | Metadata stripped, JPEG quality 82 (or PNG compression level 9 / WebP effort 6). |
| `webp-all [dir]` | `<dir>/webp/` | Converts `*.jpg`, `*.jpeg`, `*.png` (case-insensitive) with quality 85, effort 6 and stripped metadata; empty directories exit 0 with `processed: 0`. |
| `towebp <image> [target]` | `<name>.webp` | Quality 85, effort 6, stripped metadata. |
| `tojpeg <image> [target]` | `<name>.jpg` | Quality 82, `4:2:0` chroma subsampling, progressive, sRGB, stripped metadata. |
| `topng <image> [target]` | `<name>_opt.png` for PNG origins, otherwise `<name>.png` | Compression level 9, stripped metadata. |

`--out <dir>` overrides the default output directory for `to-favicon`, `make-pwa-icons`, `webp-all`, and the conversion commands.

## Notes

- Sharp 0.35.6 has no ICO encoder; `favicon.ico` is written as a 32×32 PNG-compressed ICO container (valid on Windows Vista+ and readable by ImageMagick).
- The CLI reproduces dimensions, background, strip, quality and command names; exact compressed bytes differ from ImageMagick 7 because the encoder is different.
- `~/.zshrc` is intentionally untouched. To migrate, replace the old functions/aliases with a shell wrapper calling this CLI.

## Verification

```bash
pnpm vitest run src/__tests__/utils/imagePipeline.test.ts
node scripts/imagePipeline.js --help
```
