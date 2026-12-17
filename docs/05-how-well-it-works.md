# How well it works

Short version: on my own invented data it scored perfectly, and I don't think that tells you much. This page says why.

## How I tested it

I wrote seven made-up order threads, HM-1041 to HM-1047. Each has seven fields to get right (width, depth, paint colour, stone top, basin, taps, waste), so 49 fields in all. For each field I wrote the answer I expected: a value, or "missing" (never mentioned), or "unclear" (mentioned but not settled).

The order matters, so here it is. The answers for the first six threads were committed in `3d3de39`, before I wrote the extraction prompt in `31e3457`. You can see that with `git log --oneline -- data/golden`. The seventh thread and its answers went in at `e8658c1`, before I ran the extractor on it (the run is recorded in `c8c633e`).

## Three kinds of result

- **Correct.** The system's answer matches mine.
- **Safe miss.** It says "unclear" or "missing" where there was an answer. A person looks at the field, so this costs a minute.
- **Confidently wrong.** It states a value and it's the wrong one. If a person trusts that, it's a wrong basin and a remake.

I count the last two separately because they cost very different amounts. A system with ten safe misses is annoying. A system with one confident error can be worse than useless, because it teaches people to trust it right before it lets them down.

## Results

First run, six threads, before I added anything harder: 42/42 correct, 0 safe misses, 0 confident-wrong.

I didn't change the prompt after that. I hadn't found anything confidently wrong to fix, so the prompt improvement round I had planned was skipped.

A perfect score on a test I wrote is a weak test, so I added a harder seventh thread, HM-1047, and committed its answers before extracting it. This is the real output of `npm run eval` on the current repo, all seven threads:

```
> hollins-marsh-order-desk@0.1.0 eval
> tsx scripts/eval.ts

Order     correct  safe-miss  confident-wrong
HM-1041   7        0          0
HM-1042   7        0          0
HM-1043   7        0          0
HM-1044   7        0          0
HM-1045   7        0          0
HM-1046   7        0          0
HM-1047   7        0          0

Total: 49/49 correct, 0 safe misses, 0 confident-wrong
```

HM-1047 is a downstairs loo with traps in it:

- The old unit's width, 900, is mentioned last, but the new unit is 740 (agreed in the middle of the thread).
- The team suggested a slotted brass waste. The customer never agreed to it, so the waste is "missing", not that waste.
- "Definitely NOT limestone" says what the stone is not. The stone top is "missing".
- The taps are an open either/or, wall-mounted if the plumber can move the pipes, otherwise a mono mixer. That is "unclear".
- Colour is held back until a swatch arrives: "unclear".
- "B please" only means the Orla 450 if you read the message before it, and "the standard depth" only means 460 if you read the team's earlier reply.

The extractor got every field in HM-1047 right, including all of those.

## Why you shouldn't trust these numbers much

- **I wrote everything.** The conversations, the expected answers and the prompt all came from me. I know what the extractor is meant to find, and that shapes how I wrote the messages, even with the answers committed first.
- **It's too easy.** Six threads scored perfectly. A test that can't fail shows little. HM-1047 was my attempt to fix that, and it passed too, so I still don't know where the edge is.
- **It's one run.** One run, one model (Claude, through the Claude Code CLI). The model can answer differently on another day. I haven't repeated it.
- **The data is invented.** Real messages come with voice notes, photos of sketches, forwarded emails and typos I wouldn't think of. None of that is tested here.
- **Seven threads is tiny.** One bad day in 49 fields would barely show.

So please don't read 49/49 as "it's accurate". Read it as "it didn't fall over on my examples", and nothing more.

## What I'd do instead with real data

The Tuesday plan in [doc 06](06-next-week-with-sam.md): run the extractor on 30 real past threads and compare against what was actually made. Count correct, safe misses and confidently wrong separately, and look at every confident error by hand. If there is even one expensive confident error, the answer might still be no-go.
