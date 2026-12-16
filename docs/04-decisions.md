# Decisions

Short notes on the ten choices that shape the prototype.

## 1. Keep the Google Sheet and export rows to it
**Context.** The team trusts the sheet and Sam is nervous about changing it. Replacing it is the riskiest thing I could do first.
**Decision.** The app produces a row (and a CSV) that can be pasted into the sheet. It doesn't replace it.
**Trade-off.** Data lives in two places until there's a proper sync. Change one thing at a time.

## 2. The AI suggests claims with quotes, not answers
**Context.** If the AI just fills in "basin: Ellis 500", nobody can tell whether that's right without rereading the thread, which is the job we're trying to remove.
**Decision.** It returns each value with the exact words that support it and which message they came from.
**Trade-off.** More tokens and a bit more code. Worth it: the person checking reads one sentence, not eighty emails.

## 3. Code checks every quote exists in the message it cites
**Context.** Language models sometimes make things up, and a confident invented quote is worse than a missing one.
**Decision.** Plain code looks for the quoted words in the cited message and checks the value is in the catalogue. If either fails, the claim is thrown out and shown as thrown out.
**Trade-off.** Some correct claims will be rejected over small wording differences. That fails safe: the field becomes "unclear" and a person looks at it.

## 4. Fitting rules are plain code, not AI
**Context.** Whether a basin fits, or whether the waste suits the basin, has to be right every time, and the team needs to be able to explain why.
**Decision.** The rules are ordinary TypeScript with tests, for example "the Ellis 500 needs a unit at least 600mm wide".
**Trade-off.** Someone has to write and update the rules by hand.

## 5. Nothing counts until a person clicks Confirm
**Context.** Trust is earned slowly, and a wrong basin means a remake.
**Decision.** Every field needs a person's confirmation, and nothing is sent to a customer automatically. A job card only appears when everything is confirmed and nothing blocks.
**Trade-off.** A few clicks per order.

## 6. Chase messages come from a template, not an LLM
**Context.** Customers will read these. The team wants to know exactly what will be said.
**Decision.** A fixed template fills in the questions that are still open. The team can edit it before sending.
**Trade-off.** Less warm than a message written by a person. Not everything needs AI.

## 7. Measure "confidently wrong" separately from "didn't know"
**Context.** Missing a field costs a minute. A wrong basin costs a remake. They aren't the same error.
**Decision.** The evaluation scores each field as correct, a safe miss, or confidently wrong, and reports them separately.
**Trade-off.** None worth mentioning.

## 8. The public demo uses recorded AI output, labelled as such
**Context.** A public site shouldn't hold an API key, cost money per visit, or give different answers each time.
**Decision.** The extraction runs once from a script, and the results are saved in the repo. The site reads those and says so.
**Trade-off.** The live extraction is shown in the video, not on the site.

## 9. No database
**Context.** This is a prototype and a database would add setup without changing what I'm trying to show.
**Decision.** Confirmations are kept in the browser.
**Trade-off.** Confirmations don't sync between people. That's a named next step.

## 10. Write the expected answers before the prompt
**Context.** It's easy to tune a prompt until it gets the examples right, then call that accuracy.
**Decision.** I wrote the expected answers (the "golden set") and committed them before writing the prompt.
**Trade-off.** None. The git history shows the order I did things in.
