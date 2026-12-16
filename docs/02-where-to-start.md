# Where to start

Every row in the "who feels it", "is it an AI problem" and "risk" columns is my guess from one email. I'll check them with Sam.

| Problem | Who feels it | Is it really an AI problem? | Risk if it goes wrong | My call |
|---|---|---|---|---|
| Chasing decisions before quoting | The whole sales team, every day | Yes. Reading messy human messages is what language models are now good at | Medium. A wrong spec means a remake, so it needs evidence and a human check | **Start here** |
| "Where's this order?" | Everyone | Mostly falls out of the first one | Low | Comes free with the first |
| Job cards and invoices by hand | One person, days at a time | No. Once the spec is clean it's a template | Low | Next, no AI needed |
| Partner commissions | Sam or accounts | No. It's arithmetic once the partner is on the order | Low | After the partner is recorded |
| Delivery routes and van loading | Sam, hours a week | No. It's an optimisation problem, and good tools exist | Medium | Buy, don't build, once sizes are structured |
| Leaving the Google Sheet | Everyone | No | High: people stop trusting the system | Not yet |

## Why spec capture first

It's the root cause. The choices a customer makes (size, colour, stone, basin, taps, waste) sit in chat threads, so every later job starts with someone rereading them. It touches every order and everyone on the team, every day. Once those choices are in a structure, the job card, the quote and the sheet row are just the same data in a different shape.

## Why not routing, even though it costs Sam the most hours

Three reasons. Only Sam feels it, while the spec problem hits the whole team daily. Route planning is a solved problem with off-the-shelf tools, so I'd buy one rather than build one. And van loading needs each unit's size and weight in a structured form, which today is buried in chats. Fix the spec first and routing gets easier.

## What "a button my team will trust" means

Sam said he doesn't want a lazy button that makes mistakes. In practice that means three things. Every value shows the exact words it came from. Nothing is final until a person confirms it. And when the system doesn't know, it says so instead of guessing.
