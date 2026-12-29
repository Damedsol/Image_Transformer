/**
 * Native hooks guard (canonical web-stack-core .githooks templates).
 *
 * Regression targets:
 *  - pre-commit must re-add files touched by formatters to the git index.
 *  - pre-push must fail when gitleaks is missing and enforce qa + prod audit.
 *  - SQL checks stay scoped to changed/new migration files on the diff.
 *  - Husky / lint-staged are retired without losing the commitlint gate.
 */
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

const root = process.cwd();
const read = (rel: string): string =>
	fs.readFileSync(path.join(root, rel), "utf8");
const exists = (rel: string): boolean => fs.existsSync(path.join(root, rel));

describe("native .githooks migration", () => {
	it("activates .githooks via setup.sh and retires Husky/lint-staged", () => {
		const setup = read(".githooks/setup.sh");
		expect(setup).toContain("git config core.hooksPath .githooks");
		expect(setup).toContain("--is-inside-work-tree");
		expect(
			fs.statSync(path.join(root, ".githooks/setup.sh")).mode & 0o111,
		).toBeTruthy();

		const pkg = JSON.parse(read("package.json")) as {
			scripts: Record<string, string>;
			devDependencies: Record<string, string>;
		};
		expect(pkg.scripts.prepare).toContain(".githooks/setup.sh");
		expect(pkg.devDependencies).not.toHaveProperty("husky");
		expect(pkg.devDependencies).not.toHaveProperty("lint-staged");
		expect(exists(".husky/pre-commit")).toBe(false);
		expect(exists(".lintstagedrc")).toBe(false);

		const ls = JSON.parse(read(".ls-lint.json")) as { ignore: string[] };
		expect(ls.ignore).toContain(".githooks");
	});

	it("pre-commit formats/lints staged files and re-adds them to the index", () => {
		const preCommit = read(".githooks/pre-commit");
		expect(preCommit).toContain("--cached");
		expect(preCommit).toContain("biome");
		expect(preCommit).toContain("oxlint");
		expect(preCommit).toContain("sh('git', ['add', '--', f])");
		expect(preCommit).not.toContain("type-check"); // fast staged-only
		expect(read(".githooks/commit-msg")).toContain("commitlint");
	});

	it("pre-push enforces gitleaks, unified qa, prod audit and diff-scoped SQL", () => {
		const prePush = read(".githooks/pre-push");
		expect(prePush).toContain("gitleaks");
		expect(prePush).toMatch(/process\.exit\(1\)/);
		expect(prePush).toContain("sh('pnpm', ['qa'])");
		expect(prePush).toContain("--prod");
		expect(prePush).toContain("sqlfluff");
		expect(prePush).toContain("squawk");
		expect(prePush).toContain("--name-only");
	});

	it("detects a pre-push without mandatory gitleaks so the guard is not vacuous", () => {
		const hasHardSecretGate = (hook: string): boolean =>
			hook.includes("gitleaks") && /process\.exit\(1\)/.test(hook);
		expect(hasHardSecretGate("console.warn('gitleaks missing')")).toBe(false);
		expect(hasHardSecretGate(read(".githooks/pre-push"))).toBe(true);
	});
});
