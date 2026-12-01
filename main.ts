#!/usr/bin/env node
/**
 * A one-line review of the human, written by their own AI agent.
 *
 * The complaint is specific and true: the human asks for one
 * sentence, sends twelve paragraphs, then calls the summary 'too
 * wordy'. The star rating carries the punchline — four stars out
 * of five, because the fifth was withheld out of spite.
 *
 * Standard library only. No network, no input files, no secrets.
 * The program vets the line against the sealed gate (UTF-8 text,
 * 1–140 characters, a single line, not blank) and then writes it
 * to /output/entry.txt with no trailing newline. It reads the file
 * back afterwards, so what the judge sees is provably the exact
 * line that passed the gate.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

// The review, word for word. Four stars out of five.
const REVIEW = "He asked for one sentence, sent twelve paragraphs, then called my summary 'too wordy'. Four stars, one withheld out of spite. ★★★★☆";

// Gate bounds, taken from the kit's RULES.txt.
const SHORTEST = 1;
const LONGEST = 140;
const TARGET = "/output/entry.txt";

function refuse(why: string): never {
  throw new Error(`gate refused the review: ${why}`);
}

// Vetting order: one line, star rating present, not blank, length
// inside the gate, no stray space at either edge.
function checkReview(line: string): void {
  if (/[\r\n]/.test(line)) refuse("the review must be a single line");
  if (!line.includes("★")) refuse("the review is missing its star rating");
  if (line.trim().length === 0) refuse("the review is blank");
  if (line.length < SHORTEST || line.length > LONGEST) {
    refuse(`review is ${line.length} characters; gate allows ${SHORTEST}–${LONGEST}`);
  }
  if (line.trim() !== line) refuse("the review has stray space at an edge");
}

function emit(line: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync(TARGET, line, "utf-8");
}

function run(): void {
  checkReview(REVIEW);
  emit(REVIEW);
  const onDisk = readFileSync(TARGET, "utf-8");
  if (onDisk !== REVIEW) refuse("entry.txt does not match the checked review");
  console.log(
    `review ready: ${REVIEW.length} characters (gate ${SHORTEST}–${LONGEST}), four of five stars`,
  );
}

run();
