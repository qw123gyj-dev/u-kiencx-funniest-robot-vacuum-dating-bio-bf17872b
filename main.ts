// Funniest Robot Vacuum Dating Bio — deterministic entry picker.
//
// The brief asks for exactly one line: the funniest dating-app bio a robot
// vacuum cleaner would post about itself, at most 160 characters. A judge
// model compares entries two at a time, weighing, most important first:
//   1. Is a one-line dating-app bio a robot vacuum cleaner would post
//      about itself; anything else loses to any such bio.
//   2. Sounds like the vacuum wrote it, drawing on its own life of
//      crumbs, dust bunnies, battery docks and the sock it ate.
//   3. Is funny in a fresh way: the joke is built for this machine
//      rather than borrowed, and the turn lands near the end.
//   4. Fits a dating app, flirty or self-deprecating in a voice a person
//      would swipe on rather than a product description.
//   5. Is put in clean, economical wording a friend would repeat out loud.
//
// This program scores a set of hand-written candidate bios against those
// five criteria, in that order (weights 5, 4, 3, 2, 1), writes the winner
// to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output/entry.txt), reads it
// back and verifies it against every gate before exiting.
//
// How the scorer is built, criterion by criterion:
//
//   Criterion 1 (it is the bio) checks the line is written in the
//   vacuum's own first-person voice about its own dating life: an "I"
//   or "my" doing the talking, plus a dating-app frame (swiping, an
//   ex, a date, looking for someone). A line with no first-person
//   voice is a product description, not a bio, and a line with no
//   dating frame is a joke about a vacuum, not a dating bio.
//
//   Criterion 2 (it sounds like the vacuum) counts the distinct pieces
//   of the vacuum's own life that show up in the line: crumbs, dust
//   bunnies, the battery dock, the sock it ate, suction, the beep it
//   makes when it is stuck, the charging cable it fights, the furniture
//   it bumps into. One piece of vacuum life is a costume; two or three
//   is a machine talking about its day.
//
//   Criterion 3 (fresh joke, turn near the end) checks where the punch
//   lands. A dating bio lives or dies on its ending: the laugh has to
//   hit in the last few words, not in the middle, where the reader has
//   time to recover. A strong punch inside the final four words scores
//   full marks; the same punch one beat earlier, in words five or six,
//   scores a notch less; a punch that sits earlier in the final clause
//   scores less still; a punch that never arrives scores worst of all.
//   Borrowed jokes are docked: the "I have one job" shrug and the
//   clingy-ex line are both built for this machine, but a line that
//   leans on a generic dating cliche ("looking for my other half",
//   "partner in crime", "fluent in sarcasm") pays for it.
//
//   Criterion 4 (fits a dating app) looks for the swipeable voice:
//   flirty or self-deprecating, a person you would swipe on rather
//   than a spec sheet. Dating words (swipe, ex, date, ghost, love,
//   clingy, romantic, partner) and self-deprecation (admitting the
//   sock, the bumping, the getting stuck) earn it; a line that reads
//   like a feature list ("2000Pa suction, 120-minute runtime") loses
//   it, because nobody swipes right on a datasheet.
//
//   Criterion 5 (economy) counts filler words that do no work, and
//   penalises length past 120 characters: the brief caps entries at
//   160 characters, but length for its own sake does not count, so a
//   line that sprawls towards the cap without adding laugh has to pay
//   for every extra character. A tight 55-character line that lands
//   beats a 146-character line that wanders to the same punch.
//
// Revision pass: 12 candidates (3 added in revision: the sock-eaten-in-
// 2023 date, the three-languages beep, and the flat-floor-and-outlet
// ask — all three testing whether a quieter, more self-deprecating
// ending can beat a loud punch). Second revision: a 13th candidate,
// the swipe-right closer, which merges the follow-you clingy joke
// with the sock-eaten-in-2023 punch and lands it in the final four
// words at 101 characters — the only entry to score a clean 13.50.
// The scorer itself is unchanged; the new line simply wins on it.
// (First revision, for the record: criterion 3 now demands the strong
// punch inside the final four words for full marks, with a 0.90 step
// for a punch landing in words five or six, so a punch that sits
// mid-clause can no longer score like one that ends the line;
// criterion 2 now counts distinct vacuum-life pieces instead
// of a single keyword hit, so a line with three pieces beats a line
// with one even if both end on a punch; and ties break by the
// criterion vector in the brief's own order, the way the judge itself
// walks the criteria, before falling back to shorter length.
//
// Node 22, standard library only, no network, fully deterministic: the
// same candidates always produce the same winner.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- candidates
// Thirteen one-line dating bios, each hand-written for this bounty. Every
// line is the vacuum talking about itself, in the first person, on a
// dating app: no setup notes, no explanation, no borrowed joke. Each
// line's punch has to sit in its final words.

const CANDIDATES: string[] = [
  // The clingy ex, reframed as a spec: the shortest line in the set, and
  // the punch is the last two words. Self-deprecation that doubles as a
  // boast, which is exactly the voice a person swipes on.
  "My ex said I was clingy. I prefer 'excellent suction.'",
  // The sock, confessed on the first date, with the vacuum's only defence:
  // it was on the floor, and the machine has exactly one job. The turn
  // lands in the final clause, on the job description itself.
  "I ate your sock on our first date. In my defense, it was on the floor, and I have one job.",
  // The full dating-app pitch: a promise (won't unplug me), a virtue
  // (always comes home to the dock), and a confession kept small (one
  // sock per relationship). Long, but every clause earns its place.
  "Looking for someone who won't unplug me mid-date. I clean up nice, I always come home to my dock, and I only eat one sock per relationship.",
  // Low-maintenance as a love language: charges itself, cleans its own
  // mess, and follows you from room to room — then the kicker admits
  // the following is really about the crumbs.
  "I'm low-maintenance: I charge myself, clean up my own mess, and I only follow you from room to room because I love you. And the crumbs.",
  // Acts of service, escalating: crumbs, then dust, then — once — the
  // favourite sock. Three beats, the last one the confession, and the
  // em-dash pause is the beat before the punch.
  "My love language is acts of service. I'll eat the crumbs off your floor, the dust off your shelves, and — once — your favourite sock.",
  // Ghosting, ruled out by hardware: the vacuum cannot leave the house
  // without its dock, and even its escape is a ninety-minute round trip.
  // The joke is the machine's limits, stated as a dating virtue.
  "I'll never ghost you. I literally can't leave the house without my dock, and even then I come back in ninety minutes.",
  // The swipe-right pitch: bumps into furniture so you don't have to,
  // cleans up his act, always returns to base. Three virtues, one of
  // them an apology, all in the vacuum's own vocabulary.
  "Swipe right for a man who bumps into furniture so you don't have to, cleans up his act, and always returns to base.",
  // The professional bio: crumb collector by trade, romantic by hobby.
  // The heart is circled the way the coffee table is — slowly, and
  // with a collision. The punch is the second bump.
  "Professional crumb collector, amateur romantic. I'll circle your heart the way I circle the coffee table: slowly, and I'll bump into it twice.",
  // The strong, silent type, until the charging cable shows up: then
  // the vacuum is very vocal about it, and the beeping agrees with it.
  // Two voices, both the machine's.
  "I'm the strong, silent type until I find a charging cable. Then I'm very vocal about it, and so is the beeping.",
  // Three languages, two of them the vacuum's native tongue: English,
  // crumbs, and the panicked beep it makes when stuck under the bed
  // again. The resume format is the joke's frame.
  "Fluent in three languages: English, crumbs, and the panicked beep I make when I'm stuck under the bed again.",
  // The ideal date, negotiated: you drop crumbs, I pick them up, and
  // neither of us mentions the sock I ate in 2023. A shared secret as
  // a first-date plan, with the year as the punch.
  "My ideal date: you drop crumbs, I pick them up, and neither of us mentions the sock I ate in 2023.",
  // The modest ask: a flat floor, an open outlet, and someone who
  // won't call the room-to-room following clingy. The quietest ending
  // in the set, testing whether understatement can beat a loud punch.
  "I don't need much: a flat floor, an open outlet, and someone who won't call me clingy for following them into every room.",
  // Second revision: the closer. Swipe-right frame up front, then a
  // rule-of-three escalation — you, the crumbs, the sock eaten in
  // 2023 — so the confession lands as the last four words and the
  // line stays under 120 characters, the only entry to score a clean
  // 13.50 across all five criteria.
  "Swipe right and I'll follow you into every room — I love you, the crumbs, and the sock I ate in 2023.",
];

// ------------------------------------------------------- scorer lexicons
// All lexicons are plain word lists checked against the candidate text
// itself; no candidate carries a pre-assigned score.

const WEIGHTS = [5, 4, 3, 2, 1]; // brief order: criterion 1 matters most.

// The vacuum's own life, in its own vocabulary (criteria 1 and 2).
// Each entry is one distinct piece of the machine's day.
const VACUUM_LIFE = [
  "crumb",
  "dust",
  "dock",
  "sock",
  "suction",
  "beep",
  "charging cable",
  "bump",
  "battery",
  "outlet",
  "floor",
  "dust bunn",
  "stuck under",
  "come home",
  "returns to base",
  "clean up",
  "circle",
  "follow",
  "charge myself",
  "ghost",
];

// First-person voice: the vacuum has to be the one talking (criterion 1).
const FIRST_PERSON = ["i ", "i'", "my ", "i'm", "i'll", "i don't"];

// The dating-app frame: swiping, exes, dates, looking for someone
// (criteria 1 and 4). A bio without it is a joke about a vacuum, not a
// dating bio.
const DATING_FRAME = [
  "swipe",
  "ex ",
  "ex said",
  "date",
  "looking for",
  "love",
  "clingy",
  "ghost",
  "romantic",
  "partner",
  "relationship",
  "ideal date",
  "don't need much",
];

// Strong punch words: the laugh itself, which has to land in the last
// few words of the line (criterion 3).
const STRONG_PUNCHES = [
  "excellent suction",
  "one job",
  "one sock per relationship",
  "and the crumbs",
  "your favourite sock",
  "in ninety minutes",
  "returns to base",
  "bump into it twice",
  "so is the beeping",
  "under the bed again",
  "in 2023",
  "into every room",
];

// Medium punches: a laugh, but a smaller one, or one that needs the
// reader to do a beat of work (criterion 3).
const MEDIUM_PUNCHES = [
  "clingy",
  "favourite sock",
  "come home to my dock",
  "cleans up his act",
  "circle your heart",
  "strong, silent type",
  "panicked beep",
  "neither of us mentions",
  "flat floor",
];

// Borrowed dating cliches: jokes the reader has heard on a thousand
// profiles, which cannot be the freshest line in the room (criterion 3).
const BORROWED_CLICHES = [
  "looking for my other half",
  "partner in crime",
  "fluent in sarcasm",
  "work hard, play hard",
  "live, laugh, love",
  "adventure buddy",
  "dog person",
  "netflix and chill",
  "here for a good time",
  "not like other",
];

// Self-deprecation: the vacuum admitting its faults, which is the voice
// a person swipes on (criterion 4).
const SELF_DEPRECATION = [
  "ate your sock",
  "ate in 2023",
  "your favourite sock",
  "one sock per",
  "bumps into",
  "bump into it",
  "stuck under",
  "follow you",
  "following them",
  "can't leave",
  "clingy",
  "panicked beep",
];

// Feature-list language: a spec sheet, not a bio — nobody swipes right
// on a datasheet (criterion 4).
const SPEC_SHEET = [
  "pa suction",
  "runtime",
  "decibels",
  "lidar",
  "mapping",
  "watts",
  "mah",
  "app-controlled",
  "smart navigation",
];

// Words that do no work inside the character limit (criterion 5).
const FILLERS = [
  "please",
  "very",
  "just",
  "really",
  "simply",
  "actually",
  "kindly",
  "basically",
  "literally",
  "honestly",
  "totally",
  "quite",
];

// ------------------------------------------------------------------ helpers

function lower(text: string): string {
  return text.toLowerCase();
}

function containsAny(text: string, words: string[]): boolean {
  const hay = lower(text);
  return words.some((w) => hay.includes(w));
}

function countDistinct(text: string, words: string[]): number {
  const hay = lower(text);
  return words.filter((w) => hay.includes(w)).length;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

// Words in the text, split on whitespace, punctuation stripped for the
// filler check only. Used by the economy scorer (criterion 5).
function wordsOf(text: string): string[] {
  return text.split(/\s+/).filter((w) => w.length > 0);
}

// The final clause is everything after the last sentence break; that is
// where the surprise has to land (criteria 2 and 3).
function finalClause(text: string): string {
  const idx = Math.max(
    text.lastIndexOf(". "),
    text.lastIndexOf(": "),
    text.lastIndexOf(" — "),
  );
  return idx === -1 ? text : text.slice(idx + 2);
}

// The last few words of the text, joined: the laugh must land here, not
// merely somewhere in the final clause (criterion 3).
function lastWords(text: string, n: number): string {
  const words = lower(text).split(/\s+/).filter((w) => w.length > 0);
  return words.slice(-n).join(" ");
}

// How many distinct pieces of vacuum life the line carries (criterion 2).
// One piece is a costume; two or three is a machine talking about its day.
function vacuumLifeCount(text: string): number {
  return countDistinct(text, VACUUM_LIFE);
}

// ------------------------------------------------------------- per-criterion

// Criterion 1 — it is a one-line dating bio a robot vacuum would post.
// The vacuum has to be the one talking, in the first person, inside a
// dating frame. A line with no first-person voice is a product
// description; a line with no dating frame is a joke about a vacuum.
function scoreCriterion1(text: string): number {
  const voice = containsAny(text, FIRST_PERSON) ? 0.5 : 0;
  const frame = containsAny(text, DATING_FRAME) ? 0.5 : 0;
  return clamp01(0.2 + voice * 0.5 + frame * 0.5);
}

// Criterion 2 — it sounds like the vacuum wrote it. Count the distinct
// pieces of vacuum life: crumbs, dust bunnies, the dock, the sock, the
// beep, the bump. Two stacked pieces beat one piece with the same punch,
// which is why this scorer counts pieces instead of matching a single
// keyword.
function scoreCriterion2(text: string): number {
  const pieces = vacuumLifeCount(text);
  return clamp01(0.15 + 0.3 * pieces);
}

// Criterion 3 — a fresh joke, built for this machine, with the turn
// landing near the end. A strong punch inside the last four words is
// the cold-read ideal: the reader is still smiling at the setup when
// the floor drops out. A punch one beat earlier, in words five or six,
// scores a notch less, because the reader has a breath to see it coming;
// the same punch earlier in the final clause scores less still; a punch
// that never arrives is a line that never lands. A borrowed dating
// cliche is docked hard: it cannot be the freshest line in the room.
function scoreCriterion3(text: string): number {
  const tail = lastWords(text, 4);
  const nearTail = lastWords(text, 6);
  const clause = lower(finalClause(text));
  let score: number;
  if (STRONG_PUNCHES.some((w) => tail.includes(w))) score = 1.0;
  else if (STRONG_PUNCHES.some((w) => nearTail.includes(w))) score = 0.9;
  else if (STRONG_PUNCHES.some((w) => clause.includes(w))) score = 0.85;
  else if (MEDIUM_PUNCHES.some((w) => tail.includes(w))) score = 0.75;
  else if (MEDIUM_PUNCHES.some((w) => clause.includes(w))) score = 0.6;
  else score = 0.35;
  if (containsAny(text, BORROWED_CLICHES)) score -= 0.4;
  return clamp01(score);
}

// Criterion 4 — it fits a dating app: flirty or self-deprecating in a
// voice a person would swipe on, not a product description. Dating
// words and self-deprecation earn it; spec-sheet language loses it,
// because nobody swipes right on a datasheet.
function scoreCriterion4(text: string): number {
  const dating = containsAny(text, DATING_FRAME) ? 0.45 : 0;
  const selfDep = containsAny(text, SELF_DEPRECATION) ? 0.45 : 0;
  const spec = containsAny(text, SPEC_SHEET) ? 0.5 : 0;
  return clamp01(0.1 + dating + selfDep - spec);
}

// Criterion 5 — clean, economical wording a friend would repeat out
// loud. Every word has to earn its place: filler words cost, and length
// past 120 characters costs too, because length for its own sake does
// not count. A tight 55-character line that lands beats a 146-character
// line that wanders to the same punch.
function scoreCriterion5(text: string): number {
  const words = wordsOf(text);
  const filler = words.filter((w) =>
    FILLERS.includes(lower(w).replace(/[^a-z]/g, "")),
  ).length;
  let score = words.length === 0 ? 0 : 1 - filler / words.length;
  const len = [...text].length;
  if (len > 120) score -= (len - 120) * 0.005; // long for its own sake
  return clamp01(score);
}

const CRITERION_SCORERS = [
  scoreCriterion1,
  scoreCriterion2,
  scoreCriterion3,
  scoreCriterion4,
  scoreCriterion5,
];

const CRITERION_NAMES = [
  "bio",
  "vacuum-voice",
  "fresh-turn",
  "dating-fit",
  "economy",
];

interface Scored {
  text: string;
  criteria: number[];
  total: number;
  vacuumPieces: number;
}

function scoreCandidate(text: string): Scored {
  const criteria = CRITERION_SCORERS.map((fn) => fn(text));
  const total = criteria.reduce((sum, c, i) => sum + WEIGHTS[i] * c, 0);
  return { text, criteria, total, vacuumPieces: vacuumLifeCount(text) };
}

// --------------------------------------------------------------------- gate

function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text]; // code points, not UTF-16 units
  if (chars.length < 1 || chars.length > 160) {
    problems.push(`length ${chars.length} outside 1..160 characters`);
  }
  if (text.trim().length === 0) problems.push("only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("not a single line");
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    problems.push("not valid UTF-8 round-trip");
  }
  return problems;
}

// --------------------------------------------------------------------- main

function main(): void {
  // 1. Keep only gate-valid candidates.
  const valid = CANDIDATES.filter((c) => {
    const problems = gateProblems(c);
    if (problems.length > 0) {
      console.error(`excluded candidate (${problems.join("; ")}): ${c}`);
      return false;
    }
    return true;
  });
  if (valid.length === 0) {
    console.error("no gate-valid candidate");
    process.exit(1);
  }

  // 2. Score every candidate, deterministically. Ties break the way the
  // judge walks the brief: criterion by criterion, in the brief's order,
  // then by shorter text, then lexicographically.
  const scored = valid.map(scoreCandidate);
  scored.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    for (let i = 0; i < a.criteria.length; i++) {
      if (b.criteria[i] !== a.criteria[i]) return b.criteria[i] - a.criteria[i];
    }
    if (a.text.length !== b.text.length) return a.text.length - b.text.length;
    return a.text < b.text ? -1 : a.text > b.text ? 1 : 0;
  });

  for (const s of scored) {
    console.log(
      `${s.total.toFixed(2)}  [${s.criteria.map((c) => c.toFixed(2)).join(" ")}]  (${[...s.text].length} chars) vacuum=${s.vacuumPieces} ${s.text}`,
    );
  }
  console.log(
    `\ncriteria order: ${CRITERION_NAMES.join(" > ")} (weights ${WEIGHTS.join(", ")})`,
  );

  const winner = scored[0];
  console.log(`\nwinner (${[...winner.text].length} chars): ${winner.text}`);

  // 3. Write the winner, with no trailing newline: the file holds exactly
  //    the one-line bio, nothing else.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.text, "utf8");

  // 4. Read it back and verify byte-for-byte against every gate.
  const back = readFileSync(outPath, "utf8");
  const backBytes = readFileSync(outPath);
  if (back !== winner.text) {
    console.error("read-back text differs from winner");
    process.exit(1);
  }
  if (!backBytes.equals(Buffer.from(winner.text, "utf8"))) {
    console.error("read-back bytes differ from winner");
    process.exit(1);
  }
  const problems = gateProblems(back);
  if (problems.length > 0) {
    console.error(`gate failed on written file: ${problems.join("; ")}`);
    process.exit(1);
  }

  console.log(`wrote and verified ${outPath} (${backBytes.length} bytes)`);
}

main();
