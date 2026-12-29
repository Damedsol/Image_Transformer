import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

import { encodePngAsIco, runCommand } from "../../../scripts/imagePipeline.js";

const makePng = (
	width: number,
	height: number,
	background = { r: 120, g: 200, b: 90, alpha: 0.8 },
) =>
	sharp({
		create: { width, height, channels: 4, background },
	})
		.png()
		.toBuffer();

interface TestIo {
	lines: string[];
	errors: string[];
	print: (text: string) => void;
	error: (text: string) => void;
}

const output = (): TestIo => {
	const lines: string[] = [];
	const errors: string[] = [];
	return {
		lines,
		errors,
		print: (text: string) => {
			lines.push(text);
		},
		error: (text: string) => {
			errors.push(text);
		},
	};
};

describe("imagePipeline CLI", () => {
	let dir: string;
	let io: TestIo;

	beforeEach(() => {
		dir = fs.mkdtempSync(path.join(os.tmpdir(), "image-pipeline-"));
		io = output();
	});

	afterEach(() => {
		fs.rmSync(dir, { recursive: true, force: true });
	});

	it("to-favicon generates favicons, apple-touch, 192 icon, valid ICO and HTML snippet", async () => {
		const source = path.join(dir, "logo.png");
		fs.writeFileSync(source, await makePng(200, 200));

		const result = await runCommand(["to-favicon", source], {
			...io,
			cwd: dir,
		});

		expect(result.code).toBe(0);
		const out = path.join(dir, "favicons");
		const ico = fs.readFileSync(path.join(out, "favicon.ico"));
		expect(ico.readUInt16LE(0)).toBe(0);
		expect(ico.readUInt16LE(2)).toBe(1);
		expect(ico.readUInt16LE(4)).toBe(1);
		expect(ico.subarray(22, 26).toString("hex")).toBe("89504e47");
		const meta32 = await sharp(path.join(out, "favicon-32x32.png")).metadata();
		expect([meta32.width, meta32.height]).toEqual([32, 32]);
		const metaApple = await sharp(
			path.join(out, "apple-touch-icon.png"),
		).metadata();
		expect([metaApple.width, metaApple.height]).toEqual([180, 180]);
		const meta192 = await sharp(path.join(out, "icon-192.png")).metadata();
		expect([meta192.width, meta192.height]).toEqual([192, 192]);
		const snippet = io.lines.join("\n");
		expect(snippet).toContain('href="/favicon-32x32.png"');
		expect(snippet).toContain('href="/favicon.ico"');
		expect(snippet).toContain('rel="apple-touch-icon"');
	});

	it("to-favicon pads sources smaller than 32px and omits large icons below 64px", async () => {
		const source = path.join(dir, "tiny.png");
		fs.writeFileSync(source, await makePng(16, 16));

		const result = await runCommand(["to-favicon", source], {
			...io,
			cwd: dir,
		});

		expect(result.code).toBe(0);
		const out = path.join(dir, "favicons");
		const meta = await sharp(path.join(out, "favicon-32x32.png")).metadata();
		expect([meta.width, meta.height]).toEqual([32, 32]);
		expect(fs.existsSync(path.join(out, "apple-touch-icon.png"))).toBe(false);
		expect(fs.existsSync(path.join(out, "icon-192.png"))).toBe(false);
		expect(io.lines.join("\n")).not.toContain('rel="apple-touch-icon"');
	});

	it("to-favicon copies SVG source and advertises favicon.svg", async () => {
		const source = path.join(dir, "logo.svg");
		fs.writeFileSync(
			source,
			'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" fill="#b9f27c"/></svg>',
		);

		const result = await runCommand(["to-favicon", source], {
			...io,
			cwd: dir,
		});

		expect(result.code).toBe(0);
		expect(fs.existsSync(path.join(dir, "favicons", "favicon.svg"))).toBe(true);
		expect(io.lines.join("\n")).toContain('href="/favicon.svg"');
	});

	it("make-pwa-icons writes the six PWA assets with exact dimensions", async () => {
		const source = path.join(dir, "logo.png");
		fs.writeFileSync(source, await makePng(512, 512));

		const result = await runCommand(["make-pwa-icons", source], {
			...io,
			cwd: dir,
		});

		expect(result.code).toBe(0);
		const out = path.join(dir, "pwa-icons");
		const expected = {
			"favicon.png": [32, 32],
			"apple-touch-icon.png": [180, 180],
			"icon-192.png": [192, 192],
			"icon-512.png": [512, 512],
			"icon-maskable-192.png": [192, 192],
			"icon-maskable-512.png": [512, 512],
		};
		for (const [name, [w, h]] of Object.entries(expected)) {
			const meta = await sharp(path.join(out, name)).metadata();
			expect([meta.width, meta.height], name).toEqual([w, h]);
		}
	});

	it("optimize writes _opt with stripped metadata and rejects missing input", async () => {
		const source = path.join(dir, "photo.jpg");
		fs.writeFileSync(
			source,
			await sharp(await makePng(40, 40))
				.jpeg({ quality: 95 })
				.withMetadata({ exif: { IFD0: { Copyright: "test" } } })
				.toBuffer(),
		);

		const ok = await runCommand(["optimize", source], { ...io, cwd: dir });
		expect(ok.code).toBe(0);
		const opt = path.join(dir, "photo_opt.jpg");
		expect(fs.existsSync(opt)).toBe(true);
		expect((await sharp(opt).metadata()).exif).toBeUndefined();

		const fail = await runCommand(["optimize", path.join(dir, "missing.png")], {
			...io,
			cwd: dir,
		});
		expect(fail.code).toBe(1);
		expect(io.errors.join("\n")).toMatch(/does not exist|not a file/i);
	});

	it("webp-all converts uppercase extensions, skips non-images and handles empty directories", async () => {
		fs.writeFileSync(
			path.join(dir, "A.JPG"),
			await sharp(await makePng(20, 20))
				.jpeg()
				.toBuffer(),
		);
		fs.writeFileSync(path.join(dir, "B.PNG"), await makePng(20, 20));
		fs.writeFileSync(path.join(dir, "notes.txt"), "ignore");

		const result = await runCommand(["webp-all", dir], { ...io, cwd: dir });

		expect(result.code).toBe(0);
		expect(result.processed).toBe(2);
		const files = fs.readdirSync(path.join(dir, "webp")).sort();
		expect(files).toEqual(["A.webp", "B.webp"]);
		expect(fs.existsSync(path.join(dir, "A.JPG"))).toBe(true);
		expect(
			(await sharp(path.join(dir, "webp", "A.webp")).metadata()).format,
		).toBe("webp");

		const emptyDir = path.join(dir, "empty");
		fs.mkdirSync(emptyDir);
		const empty = await runCommand(["webp-all", emptyDir], { ...io, cwd: dir });
		expect(empty.code).toBe(0);
		expect(empty.processed).toBe(0);
	});

	it.each([
		["towebp", "webp"],
		["tojpeg", "jpeg"],
		["topng", "png"],
	])("%s converts to %s with strip by default", async (command, format) => {
		const source = path.join(dir, "input.jpg");
		fs.writeFileSync(
			source,
			await sharp(await makePng(32, 32))
				.jpeg({ quality: 90 })
				.withMetadata({ exif: { IFD0: { Copyright: "test" } } })
				.toBuffer(),
		);

		const result = await runCommand([command, source], { ...io, cwd: dir });

		expect(result.code).toBe(0);
		const file = result.files?.[0] ?? "";
		expect(file).toMatch(
			new RegExp(`\\.${format === "jpeg" ? "jpg" : format}$`),
		);
		const meta = await sharp(file).metadata();
		expect(meta.format).toBe(format);
		expect(meta.exif).toBeUndefined();
	});

	it("reports unknown commands with exit 2 and help with exit 0", async () => {
		const unknown = await runCommand(["nope"], { ...io, cwd: dir });
		expect(unknown.code).toBe(2);
		expect(io.errors.join("\n")).toMatch(/unknown command/i);

		const help = await runCommand(["--help"], { ...io, cwd: dir });
		expect(help.code).toBe(0);
		expect(io.lines.join("\n")).toContain("to-favicon");
	});

	it("rejects in-place overwrite targets without touching the origin", async () => {
		const source = path.join(dir, "keep.png");
		const original = await makePng(24, 24);
		fs.writeFileSync(source, original);

		const optimizeResult = await runCommand(["optimize", source, source], {
			...io,
			cwd: dir,
		});
		const convertResult = await runCommand(["topng", source, source], {
			...io,
			cwd: dir,
		});

		expect(optimizeResult.code).toBe(1);
		expect(convertResult.code).toBe(1);
		expect(fs.readFileSync(source)).toEqual(original);
	});

	it("encodePngAsIco rejects sizes greater than 256", () => {
		expect(() =>
			encodePngAsIco(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 512),
		).toThrow(/256/);
	});
});
