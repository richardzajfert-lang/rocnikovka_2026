// PostToolUse hook: formats a file with the project's Prettier right after Claude Code edits it,
// so CI's `format:check` does not fail on formatting. Never blocks (always exits 0).
import { readFileSync, writeFileSync, existsSync } from "node:fs";

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const file = input?.tool_input?.file_path;
  if (!file || !existsSync(file)) process.exit(0);

  const prettier = await import("prettier");
  const info = await prettier.getFileInfo(file, { ignorePath: ".prettierignore" });
  if (info.ignored || !info.inferredParser) process.exit(0);

  const config = (await prettier.resolveConfig(file)) ?? {};
  const source = readFileSync(file, "utf8");
  const formatted = await prettier.format(source, { ...config, filepath: file });
  if (formatted !== source) writeFileSync(file, formatted);
} catch {
  // Prettier not installed yet or file not parseable: do nothing.
}
process.exit(0);
