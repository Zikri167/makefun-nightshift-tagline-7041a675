// Nightshift tagline entry.
//
// The line is assembled from two measured claims joined by a semicolon:
// first what Nightshift records, then how its record treats mistakes.
// The assembled text is checked against every contest bound before it
// is written, so a bad edit fails loudly instead of entering quietly.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

const REQUIRED_TOKENS: readonly string[] = ["Nightshift", "x402", "on-chain"];
const HYPE_WORDS: readonly string[] = [
  "revolutionary",
  "next generation",
  "game-changing",
  "disruptive",
  "seamless",
];

function occurrences(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

function assertContestBounds(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("tagline must not be blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("tagline must be a single line");
  }
  if (line !== line.trim() || line.includes("  ")) {
    throw new Error("tagline must have no stray or doubled spaces");
  }
  const words = countWords(line);
  const recounted = line.split(" ").length;
  if (words !== recounted) {
    throw new Error(`word count disagrees with itself: ${words} vs ${recounted}`);
  }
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
  for (const token of REQUIRED_TOKENS) {
    if (occurrences(line, token) !== 1) {
      throw new Error(`tagline must name ${token} exactly once`);
    }
  }
  for (const hype of HYPE_WORDS) {
    if (line.toLowerCase().includes(hype)) {
      throw new Error(`tagline must not lean on the hype word "${hype}"`);
    }
  }
  if (occurrences(line, ";") !== 1 || !line.endsWith(".") || line.endsWith("..")) {
    throw new Error("tagline must join its two claims with one semicolon and end with one period");
  }
  const [measurePart, correctionPart] = line.slice(0, -1).split("; ");
  if (!measurePart.includes("Nightshift") || correctionPart.length === 0) {
    throw new Error("both claims must survive assembly intact");
  }
}

const tagline = assembleTagline(MEASURE_CLAIM, CORRECTION_CLAIM);
assertContestBounds(tagline);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", tagline, "utf8");

const writtenBack = readFileSync("/output/entry.txt", "utf8");
if (writtenBack !== tagline) {
  throw new Error("entry.txt on disk differs from the validated tagline");
}
const digest = createHash("sha256").update(writtenBack, "utf8").digest("hex");
console.log(
  `wrote /output/entry.txt words=${countWords(tagline)} bytes=${utf8ByteLength(tagline)} sha256=${digest}`,
);
