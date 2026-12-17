# Hollins & Marsh order desk

A prototype I built for Sam at Hollins & Marsh. It reads customer conversations, pulls out the made-to-measure spec with the exact words as evidence, and lets the team confirm it before anything gets made.

**Live demo:** https://hollins-marsh-order-desk.vercel.app · **Video:** _to be added once it's recorded_

![The order desk, with seven made-up orders and what each is waiting on](docs/images/01-order-desk.png)

## Try it in two minutes

1. Open **HM-1042**. The customer changed the width from 800mm to 1000mm in a later WhatsApp. The spec shows 1000mm as "Changed", keeps the old value, and "show me" highlights the message it came from.
2. Open **HM-1043**. The basin the customer picked needs a unit at least 600mm wide and the unit is 550mm. The page says so, and drafts a reply to the designer.
3. Open **HM-1041** and confirm each of the seven lines. The job card link only appears once every line is confirmed and nothing needs fixing.
4. Back on the home page, try **Download rows for the Google Sheet**. The sheet stays; this feeds it.

Confirmations are saved in your browser only. "Reset demo" clears them.

## Why you can trust what it shows

```mermaid
flowchart TD
    A["1. The AI suggests, with the exact words as proof"] --> B["2. Code checks the words are really there and the product exists"]
    B --> C["3. Code checks it can be made (basin fits, right waste…)"]
    C --> D["4. A person confirms each line"]
    D --> E["5. Only then: job card, sheet row, quote"]
```

The AI does one job: it reads a thread and proposes claims, each with a quote. Everything after that is ordinary code with tests. If the AI isn't sure, the field shows as "Maybe" and has no Confirm button.

## Read more

- [01 What I heard](docs/01-what-i-heard.md): Sam's email as I understood it, and what I'm assuming.
- [02 Where to start](docs/02-where-to-start.md): why I began with capturing the spec, not routing.
- [03 How it works](docs/03-how-it-works.md): five diagrams, and what is code versus AI.
- [04 Decisions](docs/04-decisions.md): the ten choices that shape it.
- [05 How well it works](docs/05-how-well-it-works.md): the evaluation, and why its numbers are optimistic.
- [06 Next week with Sam](docs/06-next-week-with-sam.md): what I'd do first with real data.

## Run it yourself

You need Node 20.9 or newer (Next.js requires it; I built it on Node 24).

```bash
npm install
npm run dev      # the app, at http://localhost:3000
npm test         # 63 tests on the code around the AI
npm run eval     # scores the recorded AI output against the answers I wrote first
```

`npm run extract` re-runs the AI on the threads in `data/threads`. Copy `.env.example` to `.env.local` first. The default, `EXTRACTOR=claude-cli`, uses the Claude Code CLI if you have it installed and logged in. The other option, `EXTRACTOR=anthropic`, needs your own API key and costs money. The site itself never calls an AI; it reads the recorded results in `data/extractions`, and I don't edit those by hand.

## What's real and what isn't

- **The data is made up.** Seven customers, written by me. Any accuracy number is optimistic: on these seven threads it got 49 of 49 fields right, which says it didn't fall over on my examples and not much more. [Doc 05](docs/05-how-well-it-works.md) has the detail.
- **The AI output is recorded**, from one run of Claude through the Claude Code CLI on 16 and 17 December 2026.
- **Confirmations live in your browser**, so they don't sync between people. A real version needs a shared database with an audit log.
- **Matching a message to an order is skipped.** Threads arrive already grouped. That is the hard part of the real problem, and I haven't solved it.
- **The catalogue and fitting rules are invented.** Sam's real ones will differ.

## How I built it

Next.js (App Router, TypeScript, Tailwind), Zod for the shapes, Vitest for tests, and Claude for the extraction step.

I used AI coding assistants for much of the typing: Claude (Sonnet 5.5) working through the Hermes agent tool, which also ran the tests, builds and browser checks. I'm saying so because the brief asks for the tools, and because the point of this project is knowing what to trust.

What was decided by a person: what to build first, that only the extractor is AI, that confirmations are always a human's call, and that the expected answers get committed before the extraction is run. The assistant wrote most of the code and prose to a plan I approved, and each step was checked against real test, type-check, lint, build and browser output before moving on.
