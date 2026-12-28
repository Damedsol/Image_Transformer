export interface CommandIo {
	cwd?: string;
	print?: (text: string) => void;
	error?: (text: string) => void;
}

export interface CommandResult {
	code: number;
	files?: string[];
	processed?: number;
}

export declare const COMMANDS: string[];
export declare function encodePngAsIco(
	pngBuffer: Uint8Array,
	size?: number,
): Uint8Array;
export declare function buildFaviconSnippet(
	hasSvg: boolean,
	hasLargeIcons: boolean,
): string;
export declare function generateFavicons(
	source: string,
	outDir: string,
): Promise<{ files: string[]; snippet: string }>;
export declare function generatePwaIcons(
	source: string,
	outDir: string,
): Promise<{ files: string[] }>;
export declare function convertImage(
	source: string,
	format: string,
	target: string,
): Promise<string>;
export declare function optimizeImage(
	source: string,
	target?: string,
): Promise<string>;
export declare function convertAllToWebp(
	sourceDir: string,
	outDir: string,
): Promise<{ processed: number; files: string[] }>;
export declare function runCommand(
	args: string[],
	io?: CommandIo,
): Promise<CommandResult>;
