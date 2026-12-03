// Sell a Comb to a Bald Man in One Line — entry program.
//
// The task: one sales line, at most 199 characters, selling something absurd
// to the person who needs it least. The line must work as a pitch: name the
// thing, give a price, a reason or a nudge, humour from the mismatch, played
// dead straight, laugh landing in the last few words. The judge (z-ai/glm-5.3-flash,
// pairwise) weighs, most important first: (1) it is a sales pitch selling
// something absurd to the person who needs it least; (2) conviction — a real
// offer with a price, reason or nudge; (3) comic timing — dead straight, laugh
// in the last few words; (4) originality — an unexpected pair, NOT the comb and
// the bald man retold; (5) economy — every word earns its place, no warm-up.
//
// This program drafts six candidate lines, scores each against the five judge
// criteria (0-5 each), picks the highest total (ties: longer line, then
// earliest), validates the winner against the gate, and writes it to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt). Deterministic: no
// randomness, no time, no network — the same winner every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  subject: number; // pitch selling absurd thing to least-needing buyer
  conviction: number; // real offer: price + reason/nudge a buyer can act on
  timing: number; // dead straight, laugh lands in the last few words
  originality: number; // unexpected pair, not comb + bald man retold
  economy: number; // every word earns its place, 150-199 chars, no filler
};

type Candidate = {
  text: string;
  scores: Scores;
  why: string;
};

const candidates: Candidate[] = [
  {
    text: "Fold-out road map, only $4.99 \u2014 for the homing pigeon who keeps arriving home by accident and wants to take the scenic route for once, like a proper tourist.",
    scores: { subject: 5, conviction: 4, timing: 5, originality: 5, economy: 4 },
    why: "Homing pigeon + road map: the bird that cannot get lost is sold directions. Dead straight, price up front, kicker lands on 'like a proper tourist'.",
  },
  {
    text: "Professional ice skates, $79.99 \u2014 the penguin who slides everywhere on its belly can finally arrive standing up, like a proper commuter on a Monday morning.",
    scores: { subject: 5, conviction: 4, timing: 5, originality: 4, economy: 4 },
    why: "Penguin + ice skates: the animal that slides on ice is sold the tool for standing on it. Strong kicker, but penguin jokes are a crowded shelf.",
  },
  {
    text: "Antique hand mirror, $49.99 \u2014 for the vampire who hasn't seen his own face in 400 years and is frankly curious whether the cape still suits him after four centuries of guessing.",
    scores: { subject: 5, conviction: 4, timing: 5, originality: 3, economy: 4 },
    why: "Vampire + mirror: he has no reflection, so the mirror is pure decoration. Good kicker, but vampire-and-mirror is a well-worn trope.",
  },
  {
    text: "Premium umbrella, $14.99 \u2014 keeps you dry on your walk to work, even if your walk to work is at the bottom of the ocean, where it always rains sideways.",
    scores: { subject: 5, conviction: 4, timing: 4, originality: 3, economy: 4 },
    why: "Fish + umbrella: a textbook mismatch, and it reads like one. The 'rains sideways' kicker saves it, but the pair itself is expected.",
  },
  {
    text: "Extra-tall ladder, $89.99 \u2014 finally reach the top shelf, the high branches, and the one cloud your neck couldn't quite get to, with free delivery to the savannah.",
    scores: { subject: 5, conviction: 4, timing: 4, originality: 4, economy: 3 },
    why: "Giraffe + ladder: long neck, still not long enough. Funny image, but 'free delivery to the savannah' is filler that earns nothing.",
  },
  {
    text: "Digital watch, $19.99 \u2014 for the sundial that's been telling time for 3,000 years and still can't do it after dark, with a backlight for the night shift.",
    scores: { subject: 4, conviction: 4, timing: 4, originality: 4, economy: 4 },
    why: "Sundial + watch: a good mismatch, but the buyer is an object, not a person — the pitch is aimed at a thing, which blunts criterion 1.",
  },
];

function total(s: Scores): number {
  return s.subject + s.conviction + s.timing + s.originality + s.economy;
}

// Pick the winner: highest total; ties broken by longer text (more room used
// inside the 199 cap), then by earliest candidate.
const ranked = candidates
  .map((c, i) => ({ c, i, total: total(c.scores) }))
  .sort((a, b) => b.total - a.total || b.c.text.length - a.c.text.length || a.i - b.i);
const winner = ranked[0].c;

for (const r of ranked) {
  console.log(
    `${r.total}/25  ${r.c.text.length} chars  ${r.c.why}`,
  );
}
console.log(`winner: ${winner.text}`);

// Gate validation: UTF-8 text, 1-199 characters, not only whitespace, one line.
const line = winner.text;
if (line.length < 1 || line.length > 199) {
  throw new Error(`winner is ${line.length} characters, outside the 1-199 gate`);
}
if (line.trim().length === 0) {
  throw new Error("winner is only whitespace");
}
if (line.includes("\n") || line.includes("\r")) {
  throw new Error("winner is not a single line");
}
if (!/\$\d/.test(line)) {
  throw new Error("winner names no price");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line, "utf8");
console.log(`wrote ${join(outDir, "entry.txt")} (${line.length} chars)`);
