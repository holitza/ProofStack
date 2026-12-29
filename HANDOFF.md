# Codex handoff • ProofStack

## Starting point

The local v0.1 prototype runs end to end. Node 24 passed 17 rule tests. Chromium exercised widths 320, 390, 820 and 1360. The package contains no Git history, server or hosted deployment. No code needs to be recovered from chat.

The release example intentionally uses the number 10,000 in all five excerpts. Correct behavior depends on who the claim is about. Preserve the distinction between a failed check, an uncertain one and a valid one.

## PS-01 • Compare the last two completed runs

**User story**  
As the PMM responsible for a release, I want to show which claims changed after I approved a correction, so sales can see the remaining work.

**Design**  
Extend Activity with a Compare runs section above the event log. With only one run, show “Run checks again to compare results.” With two or more runs, default to the latest pair. Show their run numbers and product versions, summarize changes, then list five assets in fixture order with old and new decisions. Expand a row to inspect both excerpts and expected rates. On mobile stack the two excerpts. Keep the activity log and support Escape, keyboard activation and focus return. Include a notice if untested drafts exist.

**Implementation**

1. First establish the baseline with npm test and npm run build. Inspect src/ui.js, especially init(), scan(), render() and the history action. Today the activity list holds strings and scan mutates working copies.
2. Add a pure snapshot and comparison module under src. Each snapshot captures run number, release label, a copy of limits and an ordered list of asset IDs, names, checked text and evaluation results. Preserve the last two snapshots in memory. Do not retain mutable object references. The approval event alone never creates a completed run.
3. Compare by stable ID. For this fixed asset set use the table below in order. Never use rendered row order to join runs. If IDs differ, show a clear comparison-unavailable message. Include the module in build.mjs and preserve the portable HTML.
4. Clear snapshots on reset and simulation. A simulation starts a fresh comparison series. Keep the original v0.1 reference images. Update the README, version and test notes for the new implementation.

| Previous | Current | Label |
| --- | --- | --- |
| Any | Review | Needs review |
| Failed | Passed | Fixed |
| Failed | Failed | Still failed |
| Passed or Review | Failed | Newly failed |
| Review | Passed | Verified |
| Passed | Passed | Unchanged |

**Acceptance tests**

- With one run and a staged draft, show the one-run hint and pending notice. Never show Fixed until Run checks completes.
- Approve only the homepage and rerun. Expect one fixed, two still failed, one needs review and one unchanged. The homepage comparison shows 10,000 then 5,000. The earlier snapshot stays intact.
- Rerun unchanged. Expect zero fixed, two still failed, one needs review and two unchanged. Keep counts consistent with the list.
- Test shuffled rows, synthetic new failures, review-to-pass, an unmatched ID and snapshot isolation in pure unit tests. Cover the UI path in qa/browser.py.
- Confirm reset and simulation both discard earlier comparisons. Check desktop and phone layouts. Run npm test and npm run build, then verify the resulting offline file.

**Out of scope**  
Keep this increment local. Defer framework migration, new metrics, identity, persistence, hosted APIs, AI and publishing. Use the existing styling and language.

**Completion report**  
Summarize changes and test results, identify any gaps and give Matt a short demo script. Stop after PS-01.
