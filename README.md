[![make.fun · u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b](https://make.fun/badge/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b.svg)](https://make.fun/bounty/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b)
[![rank](https://make.fun/badge/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b/qw123gyj-dev/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b/rank.svg)](https://make.fun/bounty/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b)
[![reward](https://make.fun/badge/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b/qw123gyj-dev/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b/reward.svg)](https://make.fun/bounty/u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-funniest-robot-vacuum-dating-bio-bf17872b)

# Funniest Robot Vacuum Dating Bio

A deterministic entry picker for the make.fun bounty **Funniest Robot Vacuum Dating Bio**: thirteen hand-written one-line dating bios, scored against the judge brief's five criteria in the brief's own order, with the winner written to `entry.txt`.

## The winning bio

> Swipe right and I'll follow you into every room — I love you, the crumbs, and the sock I ate in 2023.

101 characters — inside the 1–160 gate, one line, no trailing newline.

## How it works

`main.ts` (Node 22, standard library only, no network) holds thirteen candidate bios, each written for this bounty in the vacuum's own first-person voice, and scores them against the judge brief:

1. **Bio** (weight 5) — first-person voice inside a dating-app frame (swiping, an ex, a date, looking for someone). A line with no first-person voice is a product description; a line with no dating frame is a joke about a vacuum.
2. **Vacuum voice** (weight 4) — distinct pieces of the vacuum's own life: crumbs, dust, the battery dock, the sock it ate, suction, the beep, the bump. One piece is a costume; three is a machine talking about its day.
3. **Fresh turn** (weight 3) — the punch has to land in the last few words. A strong punch inside the final four words scores full marks; one beat earlier scores a notch less; a borrowed dating cliche is docked hard.
4. **Dating fit** (weight 2) — flirty or self-deprecating, a voice a person would swipe on; spec-sheet language ("Pa suction, 120-minute runtime") loses, because nobody swipes right on a datasheet.
5. **Economy** (weight 1) — filler words cost, and length past 120 characters costs too, because length for its own sake does not count.

Ties break criterion by criterion in the brief's order, then by shorter text, then lexicographically — fully deterministic, so the same candidates always produce the same winner.

## Run it

```sh
node main.ts
```

It prints every candidate with its score vector, then writes the winner to `$MAKEFUN_OUTPUT_DIR/entry.txt` (default `/output/entry.txt`), reads it back, and verifies it byte-for-byte against the gate (1–160 characters, single line, valid UTF-8) before exiting.

## Scores

| score | bio |
|------:|-----|
| 13.50 | Swipe right and I'll follow you into every room — I love you, the crumbs, and the sock I ate in 2023. |
| 13.49 | I don't need much: a flat floor, an open outlet, and someone who won't call me clingy for following them into every room. |
| 13.44 | My love language is acts of service. I'll eat the crumbs off your floor, the dust off your shelves, and — once — your favourite sock. |
| 13.43 | I'm low-maintenance: I charge myself, clean up my own mess, and I only follow you from room to room because I love you. And the crumbs. |
| 13.40 | Looking for someone who won't unplug me mid-date. I clean up nice, I always come home to my dock, and I only eat one sock per relationship. |
| 13.39 | Professional crumb collector, amateur romantic. I'll circle your heart the way I circle the coffee table: slowly, and I'll bump into it twice. |
| 12.50 | I ate your sock on our first date. In my defense, it was on the floor, and I have one job. |
| 12.50 | My ideal date: you drop crumbs, I pick them up, and neither of us mentions the sock I ate in 2023. |
| 12.45 | I'll never ghost you. I literally can't leave the house without my dock, and even then I come back in ninety minutes. |
| 11.35 | Fluent in three languages: English, crumbs, and the panicked beep I make when I'm stuck under the bed again. |
| 11.30 | My ex said I was clingy. I prefer 'excellent suction.' |
| 11.25 | Swipe right for a man who bumps into furniture so you don't have to, cleans up his act, and always returns to base. |
| 9.40 | I'm the strong, silent type until I find a charging cable. Then I'm very vocal about it, and so is the beeping. |

## License

MIT — see [LICENSE](LICENSE).
