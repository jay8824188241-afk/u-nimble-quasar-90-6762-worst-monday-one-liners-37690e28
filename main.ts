import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one original worst-Monday one-liner. Fixed text, no randomness,
// no clock, no network, no environment input beyond the output directory,
// so every run produces byte-identical output.
const ONE_LINER =
  "Monday is the only day of the week that feels like a software update you never agreed to — it restarts your life and deletes your weekend's unsaved progress.";

function main(): void {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outputDir) {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  }
  const entry = ONE_LINER + "\n";
  mkdirSync(outputDir, { recursive: true });
  const outPath = join(outputDir, "entry.txt");
  writeFileSync(outPath, entry, "utf8");

  // Self-check: read the file back and verify the exact format.
  const back = readFileSync(outPath, "utf8");
  if (back !== entry) {
    throw new Error("self-check failed: written bytes differ from what was read back");
  }
  const lines = back.split("\n");
  if (lines.length !== 2 || lines[1] !== "" || lines[0].length === 0) {
    throw new Error("self-check failed: entry must be exactly one non-empty line");
  }
  if (/\s/.test(lines[0][0]) || /\s$/.test(lines[0])) {
    throw new Error("self-check failed: entry must not start or end with whitespace");
  }
  if (lines[0].length > 280) {
    throw new Error("self-check failed: entry must be a one-liner of at most 280 characters");
  }
  // The entry contains multi-byte characters (an em-dash), so character
  // length and byte length differ; verify the file's byte length too, so an
  // encoding slip cannot silently change the submitted bytes.
  const writtenBytes = statSync(outPath).size;
  if (writtenBytes !== Buffer.byteLength(entry, "utf8")) {
    throw new Error(
      `self-check failed: entry.txt is ${writtenBytes} bytes, expected ${Buffer.byteLength(entry, "utf8")}`
    );
  }
  console.log(`wrote ${outPath}: ${lines[0].length} characters, ${writtenBytes} bytes, one line`);
}

main();
