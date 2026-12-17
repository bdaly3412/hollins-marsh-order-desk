# How it works

A Next.js app shows each order's conversation next to the spec pulled from it. The only AI step is a script that reads each thread and records claims. Everything after that is ordinary TypeScript with tests.

## 1. The pipeline

```mermaid
flowchart LR
    subgraph In["Conversations (made up for the demo)"]
        E[Email]
        W[WhatsApp]
        I[Instagram]
        P[Phone notes]
    end
    In --> T[One thread per order]
    T --> X["AI extractor<br/>(claims + exact quotes)"]
    X --> V["Checker (code)<br/>quote really there?<br/>value in catalogue?"]
    V --> M["Merge (code)<br/>latest wins, history kept"]
    M --> R["Rules (code)<br/>does it fit?"]
    R --> H{Team member<br/>confirms}
    H -->|gaps or problems| C["Chase draft<br/>(person sends it)"]
    C -.-> T
    H -->|all confirmed| Q[Ready to quote]
    Q --> J[Job card]
    Q --> S[Row for the Google Sheet]
```

A thread goes in, claims come out, and code does the rest. The loop back from the chase draft is the team sending a message and the customer replying. I don't build that part; a person does it.

## 2. One message arriving

```mermaid
sequenceDiagram
    participant C as Customer
    participant D as Order desk
    participant AI as Extractor (AI)
    participant K as Checker (code)
    participant T as Ellie (team)
    C->>D: WhatsApp: "it's actually 1000mm not 800"
    D->>AI: the whole thread
    AI-->>K: width = 1000, quote, message m4
    K->>K: is the quote in m4? is 1000 a real size?
    K-->>D: Width: Changed (was 800mm)
    D-->>T: badge "Changed" + the quote
    T->>D: Confirm 1000mm
    D->>D: rules run again, draft message updates
```

This is the HM-1042 order. The extractor sees the whole thread each time, not just the new message, because a short reply like "B please" means nothing on its own. The width shows as Changed, with the old 800mm kept in the history, so Ellie sees that something moved and doesn't just see the new number.

## 3. The trust layers

```mermaid
flowchart TD
    A["1. The AI suggests, with the exact words as proof"] --> B["2. Code checks the words are really there and the product exists"]
    B --> C["3. Code checks it can be made (basin fits, right waste…)"]
    C --> D["4. A person confirms each line"]
    D --> E["5. Only then: job card, sheet row, quote"]
```

Each layer catches a different failure. If the quote isn't in the message, or the value isn't in the catalogue, the claim is thrown out and the screen says so. If the AI is unsure, the field shows as "Maybe" and has no Confirm button, so a guess can't be confirmed by accident. Confirming is the person's decision, and it's the only way a job card appears.

## 4. Data model

```mermaid
erDiagram
    ORDER ||--o{ MESSAGE : "has"
    MESSAGE ||--o{ CLAIM : "backs up"
    ORDER ||--o{ CONFIRMATION : "checked by the team"
    ORDER }o--o| PARTNER : "came through"
```

Small on purpose. Messages and partner come from files in `data/threads`, claims from `data/extractions`. Confirmations are the odd one out: they live in the browser's localStorage only, so they stay on one machine and don't sync between people. A real version would need a database here, which is the main gap I'd close first.

## 5. What a real version would look like (not built)

```mermaid
flowchart LR
    G[Gmail API] --> IN
    W[WhatsApp Business Platform webhook] --> IN
    I[Instagram messaging API] --> IN
    P[Call notes form] --> IN
    IN[(Messages)] --> MT["Match message to order<br/>(hard, skipped in the prototype)"]
    MT --> X[Extract claims]
    X --> DB[(Database: claims, confirmations, audit log)]
    DB --> UI[Order desk]
    DB <--> S[Google Sheet sync]
```

None of this exists. The hard part is the matching step: deciding which order a new WhatsApp belongs to. The prototype skips it by starting with messages already grouped by order. I'd expect real data to show up problems there before it shows up any in the extractor, but that's a guess.

## What's plain code and what's AI

Only the extractor is AI. It lives in `src/extraction`, and there are two versions of it: one calls the Anthropic API, the other runs the Claude Code CLI. The recorded demo data came from the CLI one, so the public site makes no AI calls at all.

Checking, merging, fitting rules, readiness, chase drafts, the job card and the sheet row are all plain TypeScript in `src/domain`, with tests in `tests/`:

- `catalogue.test.ts`, `merge.test.ts` (including the checker), `rules.test.ts`
- `readiness.test.ts`, `chase.test.ts`, `sheetRow.test.ts`, `format.test.ts`
- `evaluation.test.ts` for the scoring, `fixtures.test.ts` for the demo data, `scenarios.test.ts` for HM-1042 and HM-1043 end to end

`npm test` runs 62 tests across those ten files. They test the code around the AI. They say nothing about how good the AI is; that is what [doc 05](05-how-well-it-works.md) is for.
