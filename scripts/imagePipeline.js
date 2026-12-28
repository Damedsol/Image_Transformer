#!/usr/bin/env node
/**
 * Local image pipeline CLI — compat layer for the zshrc image functions.
 *
 * Uses Sharp from the backend workspace (no new dependencies) and prints
 * deterministic results. Origin files are never overwritten by conversion.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const locateSharp = () => {
	const candidates = [];
	try {
		candidates.push(
			path.join(
				path.dirname(fileURLToPath(import.meta.url)),
				"../backend/package.json",
			),
		);
	} catch {
		// Vitest/jsdom rewrites import.meta.url to an http URL; fall back to cwd.
	}
	candidates.push(path.resolve(process.cwd(), "backend/package.json"));
	for (const manifest of candidates) {
		if (fs.existsSync(manifest)) return createRequire(manifest)("sharp");
	}
	return createRequire(path.resolve(process.cwd(), "package.json"))("sharp");
};
const sharp = locateSharp();

const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

export const COMMANDS = [
	"to-favicon",
	"make-pwa-icons",
	"optimize",
	"webp-all",
	"towebp",
	"tojpeg",
	"topng",
];

const USAGE = [
	"Local image pipeline (compat with zshrc functions)",
	"",
	`  node scripts/imagePipeline.js <command> <args...> [--out <dir>]`,
	"",
	...COMMANDS.map((command) => `  ${command}`),
	"",
	"Use --help to show this message.",
].join("\n");

const fail = (message, code = 1) => Object.assign(new Error(message), { code });

/** Wraps a 32..256px PNG buffer in a single-image PNG-compressed ICO container. */
export function encodePngAsIco(pngBuffer, size = 32) {
	if (size < 1 || size > 256) {
		throw fail("ICO size must be between 1 and 256 pixels");
	}
	const header = Buffer.alloc(22);
	header.writeUInt16LE(0, 0); // reserved
	header.writeUInt16LE(1, 2); // type: icon
	header.writeUInt16LE(1, 4); // image count
	header.writeUInt8(size === 256 ? 0 : size, 6); // width
	header.writeUInt8(size === 256 ? 0 : size, 7); // height
	header.writeUInt8(0, 8); // palette
	header.writeUInt8(0, 9); // reserved
	header.writeUInt16LE(1, 10); // color planes
	header.writeUInt16LE(32, 12); // bits per pixel
	header.writeUInt32LE(pngBuffer.length, 14); // image size
	header.writeUInt32LE(22, 18); // image offset
	return Buffer.concat([header, pngBuffer]);
}

export function buildFaviconSnippet(hasSvg, hasLargeIcons) {
	const lines = [
		hasSvg
			? '<link rel="icon" href="/favicon.svg" type="image/svg+xml">'
			: '<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">',
		'<link rel="icon" href="/favicon.ico" sizes="32x32">',
	];
	if (hasLargeIcons) {
		lines.push('<link rel="apple-touch-icon" href="/apple-touch-icon.png">');
	}
	return lines.join("\n");
}

const ensureInput = (file, cwd) => {
	const resolved = path.resolve(cwd, file);
	let stat;
	try {
		stat = fs.statSync(resolved);
	} catch {
		throw fail(`Input does not exist: ${file}`);
	}
	if (!stat.isFile()) {
		throw fail(`Input is not a file: ${file}`);
	}
	return resolved;
};

const writeAtomic = async (target, buffer) => {
	fs.mkdirSync(path.dirname(target), { recursive: true });
	const temporary = `${target}.${process.pid}.${Date.now()}.tmp`;
	try {
		await fs.promises.writeFile(temporary, buffer);
		await fs.promises.rename(temporary, target);
	} catch (error) {
		await fs.promises.rm(temporary, { force: true });
		throw error;
	}
	return target;
};

/** Resizes inside a square box without enlargement and centers on `background`. */
const fitOnCanvas = async (source, size, background) => {
	const resized = await sharp(source)
		.resize(size, size, { fit: "inside", withoutEnlargement: true })
		.toBuffer();
	const { width, height } = await sharp(resized).metadata();
	const left = Math.max(0, Math.floor((size - width) / 2));
	const top = Math.max(0, Math.floor((size - height) / 2));
	return sharp(resized)
		.extend({
			top,
			bottom: Math.max(0, size - height - top),
			left,
			right: Math.max(0, size - width - left),
			background,
		})
		.png()
		.toBuffer();
};

const appleTouchIcon = async (source) => {
	const canvas = await fitOnCanvas(source, 180, WHITE);
	return sharp(canvas).flatten({ background: WHITE }).png().toBuffer();
};

export async function generateFavicons(source, outDir) {
	const { width } = await sharp(source).metadata();
	if (!Number.isFinite(width) || width <= 0) {
		throw fail("Unable to determine source width");
	}
	const png32 = await fitOnCanvas(source, 32, TRANSPARENT);
	const files = [];
	files.push(
		await writeAtomic(
			path.join(outDir, "favicon.ico"),
			encodePngAsIco(png32, 32),
		),
	);
	files.push(await writeAtomic(path.join(outDir, "favicon-32x32.png"), png32));

	const hasLargeIcons = width >= 64;
	if (hasLargeIcons) {
		files.push(
			await writeAtomic(
				path.join(outDir, "apple-touch-icon.png"),
				await appleTouchIcon(source),
			),
		);
		files.push(
			await writeAtomic(
				path.join(outDir, "icon-192.png"),
				await fitOnCanvas(source, 192, TRANSPARENT),
			),
		);
	}

	const hasSvg = source.toLowerCase().endsWith(".svg");
	if (hasSvg) {
		files.push(
			await writeAtomic(
				path.join(outDir, "favicon.svg"),
				await fs.promises.readFile(source),
			),
		);
	}
	return { files, snippet: buildFaviconSnippet(hasSvg, hasLargeIcons) };
}

export async function generatePwaIcons(source, outDir) {
	const files = [];
	files.push(
		await writeAtomic(
			path.join(outDir, "favicon.png"),
			await fitOnCanvas(source, 32, TRANSPARENT),
		),
	);
	files.push(
		await writeAtomic(
			path.join(outDir, "apple-touch-icon.png"),
			await appleTouchIcon(source),
		),
	);
	for (const size of [192, 512]) {
		files.push(
			await writeAtomic(
				path.join(outDir, `icon-${size}.png`),
				await sharp(source)
					.resize(size, size, { fit: "inside", withoutEnlargement: true })
					.png()
					.toBuffer(),
			),
		);
		files.push(
			await writeAtomic(
				path.join(outDir, `icon-maskable-${size}.png`),
				await fitOnCanvas(source, size, TRANSPARENT),
			),
		);
	}
	return { files };
}

const encodeTarget = (pipeline, format) => {
	switch (format) {
		case "webp":
			return pipeline.webp({ quality: 85, effort: 6 });
		case "jpeg":
			return pipeline
				.flatten({ background: WHITE })
				.toColourspace("srgb")
				.jpeg({ quality: 82, chromaSubsampling: "4:2:0", progressive: true });
		case "png":
			return pipeline.png({ compressionLevel: 9 });
		default:
			throw fail(`Unsupported output format: ${format}`);
	}
};

const suffixFor = (format) => (format === "jpeg" ? "jpg" : format);

export async function convertImage(source, format, target) {
	if (path.resolve(target) === path.resolve(source)) {
		throw fail("Output would overwrite the source");
	}
	const buffer = await encodeTarget(sharp(source).rotate(), format).toBuffer();
	return writeAtomic(target, buffer);
}

export async function optimizeImage(source, target) {
	const ext = path.extname(source);
	const output = target ?? `${source.slice(0, -ext.length)}_opt${ext}`;
	if (path.resolve(output) === path.resolve(source)) {
		throw fail("Output would overwrite the source");
	}
	const format = ext.toLowerCase();
	const known = [".jpg", ".jpeg", ".png", ".webp"];
	const encoder = known.includes(format)
		? encodeTarget(
				sharp(source).rotate(),
				format.slice(1) === "jpg" ? "jpeg" : format.slice(1),
			)
		: sharp(source).rotate();
	return writeAtomic(output, await encoder.toBuffer());
}

export async function convertAllToWebp(sourceDir, outDir) {
	const entries = fs
		.readdirSync(sourceDir, { withFileTypes: true })
		.filter((entry) => entry.isFile() && /\.(jpe?g|png)$/i.test(entry.name))
		.sort((a, b) => a.name.localeCompare(b.name));
	const files = [];
	for (const entry of entries) {
		const source = path.join(sourceDir, entry.name);
		const target = path.join(outDir, `${path.parse(entry.name).name}.webp`);
		files.push(await convertImage(source, "webp", target));
	}
	return { processed: files.length, files };
}

const parseOptions = (args, cwd, fallbackDir) => {
	const cleaned = [];
	let outDir = fallbackDir;
	for (let i = 0; i < args.length; i++) {
		if (args[i] === "--out") {
			const value = args[++i];
			if (!value) throw fail("--out requires a directory");
			outDir = path.resolve(cwd, value);
		} else {
			cleaned.push(args[i]);
		}
	}
	return { positional: cleaned, outDir };
};

const defaultConversionTarget = (source, format) => {
	const ext = path.extname(source);
	const stem = source.slice(0, -ext.length);
	const sameFormat = ext.toLowerCase().replace(/^\./, "") === suffixFor(format);
	return sameFormat ? `${stem}_opt${ext}` : `${stem}.${suffixFor(format)}`;
};

const dispatch = async (command, args, { cwd, print }) => {
	const { positional, outDir } = parseOptions(args, cwd, null);
	switch (command) {
		case "to-favicon": {
			if (!positional[0])
				throw fail("Usage: to-favicon <source> [--out <dir>]");
			const source = ensureInput(positional[0], cwd);
			const result = await generateFavicons(
				source,
				outDir ?? path.resolve(cwd, "favicons"),
			);
			print(result.snippet);
			return { files: result.files };
		}
		case "make-pwa-icons": {
			if (!positional[0])
				throw fail("Usage: make-pwa-icons <source> [--out <dir>]");
			const source = ensureInput(positional[0], cwd);
			return {
				files: (
					await generatePwaIcons(
						source,
						outDir ?? path.resolve(cwd, "pwa-icons"),
					)
				).files,
			};
		}
		case "optimize": {
			if (!positional[0]) throw fail("Usage: optimize <source> [target]");
			const source = ensureInput(positional[0], cwd);
			const target = positional[1] ? path.resolve(cwd, positional[1]) : outDir;
			return { files: [await optimizeImage(source, target)] };
		}
		case "webp-all": {
			const sourceDir = path.resolve(cwd, positional[0] ?? ".");
			if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
				throw fail(`Directory does not exist: ${positional[0] ?? "."}`);
			}
			return convertAllToWebp(
				sourceDir,
				outDir ?? path.join(sourceDir, "webp"),
			);
		}
		case "towebp":
		case "tojpeg":
		case "topng": {
			if (!positional[0]) throw fail(`Usage: ${command} <source> [target]`);
			const source = ensureInput(positional[0], cwd);
			const format =
				command === "towebp" ? "webp" : command === "tojpeg" ? "jpeg" : "png";
			const target = positional[1]
				? path.resolve(cwd, positional[1])
				: (outDir ?? defaultConversionTarget(source, format));
			return { files: [await convertImage(source, format, target)] };
		}
		default:
			throw fail(`Unknown command: ${command}`, 2);
	}
};

export async function runCommand(args, io = {}) {
	const print = io.print ?? ((text) => console.log(text));
	const error = io.error ?? ((text) => console.error(text));
	const cwd = io.cwd ?? process.cwd();
	const [command, ...rest] = args;
	try {
		if (!command || command === "--help" || command === "-h") {
			print(USAGE);
			return { code: 0 };
		}
		return { code: 0, ...(await dispatch(command, rest, { cwd, print })) };
	} catch (err) {
		error(`Error: ${err.message}`);
		return { code: err.code ?? 1 };
	}
}

if (
	process.argv[1] &&
	pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
) {
	const result = await runCommand(process.argv.slice(2));
	process.exitCode = result.code;
}
