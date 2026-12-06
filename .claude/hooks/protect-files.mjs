// PreToolUse hook: stops Claude Code from writing files that must never be edited by an agent.
// Exit code 2 blocks the tool call and shows the stderr message to Claude.
import { readFileSync } from "node:fs";
import { basename } from "node:path";

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0); // not our input, do not block
}

const filePath = String(input?.tool_input?.file_path ?? "").replaceAll("\\", "/");
const name = basename(filePath);

const isSecretEnv = /^\.env(\..+)?$/.test(name) && name !== ".env.example";
const isLockfile = name === "pnpm-lock.yaml";

if (isSecretEnv) {
  console.error(
    `Blocked: ${name} may contain secrets. Document variable names in .env.example instead.`,
  );
  process.exit(2);
}

if (isLockfile) {
  console.error("Blocked: do not edit pnpm-lock.yaml by hand. Change dependencies with pnpm.");
  process.exit(2);
}

process.exit(0);
