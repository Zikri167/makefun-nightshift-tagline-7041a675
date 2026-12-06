// Nightshift tagline entry.
//
// The line is assembled from two measured claims joined by a semicolon:
// first what Nightshift records, then how its record treats mistakes.
// The assembled text is checked against every contest bound before it
// is written, so a bad edit fails loudly instead of entering quietly.

import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const MEASURE_CLAIM: string =
  "Nightshift logs every settled x402 agent payment on-chain";
const CORRECTION_CLAIM: string = "wrong lines stay crossed out, dated";

function assembleTagline(measure: string, correction: string): string {
  return `${measure}; ${correction}.`;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((word) => word.length > 0).length;
}

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function assertContestBounds(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("tagline must not be blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("tagline must be a single line");
  }
  const words = countWords(line);
  if (words >= 15) {
    throw new Error(`tagline has ${words} words; the contest allows under 15`);
  }
  const bytes = utf8ByteLength(line);
  if (bytes > 100) {
    throw new Error(`tagline is ${bytes} UTF-8 bytes; the gate allows at most 100`);
  }
  if (line.length > 100) {
    throw new Error(`tagline is ${line.length} characters; the gate allows at most 100`);
  }
  for (const token of ["Nightshift", "x402", "on-chain"]) {
    if (!line.includes(token)) {
      throw new Error(`tagline must name ${token}`);
    }
  }
}

const tagline = assembleTagline(MEASURE_CLAIM, CORRECTION_CLAIM);
assertContestBounds(tagline);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", tagline, "utf8");

const digest = createHash("sha256").update(tagline, "utf8").digest("hex");
console.log(
  `wrote /output/entry.txt words=${countWords(tagline)} bytes=${utf8ByteLength(tagline)} sha256=${digest}`,
);
