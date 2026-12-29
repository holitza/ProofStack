# ProofStack
## 01 / Product brief
# Catch stale claims before launch
> ProofStack checks marketing copy against a product release and shows the smallest correction a reviewer can safely approve.

### The decision a launch owner needs to make
The Relay API team cuts the Pro rate limit in half. The homepage, a battlecard and a developer guide still quote the old limit. The same number is correct for Enterprise. A customer slide leaves the plan out entirely. Which assets need a change, and what can the team leave alone?

### Primary user and job
A product marketing manager preparing a release needs a short list of affected claims, the evidence behind each finding and a way to verify corrections. Sales enablement owns the ambiguous slide. A product owner supplies the limits. These are review responsibilities, with one local user in this demo.

### First release
Use five fictional excerpts and one versioned product specification. Open directly on the results. Let a reviewer inspect the source, approve a local edit, test the revised wording and try another limit. Keep every step available offline, without signup or credentials.

### What success would look like
| Measure | Proposed threshold |
| --- | --- |
| First use | Four of five first-time reviewers can verify a correction in 90 seconds without coaching. |
| Correctness | All five reference outcomes match. No edit is suggested for the Enterprise or unspecified plan examples. |
| Explainability | Four of five reviewers can explain why the same number led to three different decisions. |

> These are proposed usability targets. Validate them in observed sessions before claiming results. The fixture tests establish behavior on these examples only.

## 02 / Interaction design
# Review the evidence in context
> Start with the product change. Keep the claim, source and proposed wording together so the reviewer can make a decision in one view.

![Release impact review](desktop.png)

[Mobile layout](mobile.png)

### Reading order and visual language
The navy release panel establishes plan, version, unit and before/after values. Blue marks selection and actions. Each status pairs an icon with text. The comparison highlights only the changed number and preserves the surrounding sentence.

### Responsive behavior
Above 800 px, the asset list sits beside the evidence. On smaller screens, the details follow the list. Selecting a row moves focus to the details. Native dialogs hold source notes, activity, help and reset confirmation. Escape closes the dialog.


## 03 / Required behavior
# What the reviewer can do
> Version 0.1 covers a complete review of one metric. Each action below has an observable result in the local prototype.

### R1   Load and identify the change
Read the previous and current limits from the sample release. Display Pro changing from 10,000 to 5,000 requests per minute. Enterprise remains at 10,000. Open on the homepage with the initial run complete.

### R2   Triage the assets
Show five rows with asset name, location and status. Filter by status and show counts across all assets. Keep a visible selection when possible. An empty filter offers a route back to All. Approval and rerun return to All so work stays visible.

### R3   Explain the decision
A failed claim includes the excerpt, linked source note, observed rate, expected rate and suggested wording. A matching claim explains its scope. A missing plan requires human review. A reviewer cannot approve a replacement for either of the latter cases.

### R4   Stage and recheck
Approve draft stages only the proposed change. The original remains visible until Run checks applies all staged drafts to local copies and reevaluates every excerpt. A staged draft is never counted as passed. Record each approval and run in Activity.

### R5   Explore and reset
View source accepts a whole Pro rate from 1 to 999,999. Reject empty, fractional and out-of-range values. A simulation starts with the original assets, clears prior activity and leaves Enterprise unchanged. Reset requires confirmation. Refresh discards the session.

### R6   Make the limits visible
Label the dataset fictional and disclose that edits are local. Explain that a pass covers one rate claim. Support keyboard operation, readable status text, visible focus and an announcement after each run.

> Excluded from this version are account management, live repository access, document ingestion, model calls, background monitoring and publication to a CMS.

## 04 / Technical design
# Separate the rule from the review
> The product specification supplies the expected rate. A pure function evaluates each excerpt. The interface owns temporary drafts and review history.

### Data and boundaries
| Component | Responsibility |
| --- | --- |
| fixtures/relay.json | Version, previous and current limits keyed by plan, plus stable asset IDs, names, locations and excerpts. |
| src/check.mjs | check(text, limits) returns a decision and either a review reason or the matched plan, number, offset and expected rate. |
| src/ui.js | Create session copies, derive counts, stage suggestions, run checks and present local activity. |
| src/template.html | Semantic layout, focus states, responsive styling, icons and dialogs. |
| build.mjs | Inline the local fixture and scripts into one portable HTML file. No server or network dependency. |

### Evaluation contract
Identify one supported plan and one positive integer rate in requests per minute. Normalize comma separators and case. Require a usable source value. The rule routes missing plans, multiple numbers and selected qualifiers to review. On mismatch, replace only the matched numeric span. Reread the revised text on the next run.

### Known limitation
The parser is intentionally narrow. It can misread unfamiliar negation, conditional wording or a product named Pro. It cannot verify the rest of a sentence. Keep input curated until a broader labeled test set covers these cases. Never infer the missing plan from a number.

### Evolution toward a shared service
If team use warrants storage, separate releases, facts, asset revisions, runs, findings and decisions. Tie a decision to both a release ID and an immutable asset revision. Reject stale approvals if either changes. Keep separate workspaces isolated.

> A future language model could propose the excerpt and its scope. Require an exact source span and validate numeric comparisons in code. Preserve a human decision for ambiguity.

## 05 / Verification plan
# Prove the change is selective
> A global search and replace would corrupt a valid Enterprise claim. The reference set checks whether the system knows when to leave copy alone.

### Expected results for Relay API v2.4
| Asset | Expected outcome |
| --- | --- |
| Product homepage | Failed. Replace 10,000 with 5,000 in the Pro hero copy. |
| Sales battlecard | Failed. Correct the Pro comparison without changing other words. |
| Developer guide | Failed. Preserve the scope across all API keys. |
| Customer presentation | Review. The plan is missing. No correction is offered. |
| Enterprise overview | Passed. Enterprise still allows 10,000 requests per minute. |

### Acceptance scenarios
| Test | Observable result |
| --- | --- |
| A1   First load | Three failed, one review, one passed. Source identifies each plan. |
| A2   Approve one | Two failed, one staged, one review, one passed. The current excerpt still shows the original rate. |
| A3   Run again | Two failed, one review, two passed. A repeat run leaves the copy unchanged. Activity records each run. |
| A4   Finish all fixes | Four passed and one review. The presentation stays unresolved. |
| A5   Simulate 10,000 | No failures, four passes and one review on fresh copy. Failed shows an empty state. |
| A6   Reset | Cancel keeps the active session. Confirm restores the original five results and one run event. |

> Run npm test for the evaluator and npm run build to regenerate the prototype. The optional browser suite exercises the main paths at four widths. Manually check keyboard focus and invalid input before release.

## 06 / Delivery plan
# Make the next build count
> The most valuable next feature is a comparison between two runs. It should tell a launch owner exactly what changed and what still needs attention.

### Now   •   v0.1 working reference
Use the offline prototype to test the review flow. Capture observations from five first-time users. Ask them to fix the homepage and explain why the Enterprise overview and customer slide deserve different treatment. Record completion time and any mistaken approvals.

### Next   •   v0.2 run comparison
Snapshot the inputs and findings for every run. Add Compare runs to Activity. Match findings by asset ID, show before and after with source version, and distinguish fixed, newly failed, still failed, needs review and unchanged. Treat a staged edit as pending until checked.

### Then   •   Broader coverage
Add a second metric such as retention days and support multiple facts per asset. Use a labeled test collection with mixed plans, units, ambiguous conditions and historical statements. Measure incorrect suggestions separately from the number of claims successfully evaluated.

### Later   •   Integration decision
Add a read-only public release adapter only after the rule and review flow prove useful. Consider a TypeScript web app and Postgres when persistent collaboration becomes a real need. Keep the offline demo as a regression reference. Defer any model integration until it can be evaluated against the same labeled examples.

### A 90-second interview demo
| Time | What to show |
| --- | --- |
| 0 to 20 seconds | Open the source. Explain which plan changed and which stayed the same. |
| 20 to 55 seconds | Approve the homepage draft, rerun the checks and show the new count in Activity. |
| 55 to 90 seconds | Compare the slide and Enterprise overview. Simulate 10,000 to show how the evidence drives the result. |

> Interview takeaway   •   “I applied my test automation background to a launch problem. The hard part was knowing when the software had enough evidence to recommend an edit.”
