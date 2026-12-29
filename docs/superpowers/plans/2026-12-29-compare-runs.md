# Compare Runs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show the impact of the latest completed check in Activity.

**Architecture:** Snapshot evaluated assets in scan(). Compare by ID in a pure module. Render the result above the existing log.

**Tech Stack:** Node 24, native HTML and JavaScript, Python Playwright.

**Spec:** [Approved design](../specs/2026-12-29-compare-runs-design.md) and [PS-01](../../../HANDOFF.md).

## Global Constraints

- Keep the offline file and template marker. Rebuild with npm run build.
- Escape dynamic HTML. Preserve the evaluator and v0.1 references.
- Keep two completed runs in memory. Never publish.

## Review Focus

- Mutable results must leave saved excerpts and limits intact.
- Reordering and duplicate IDs must never misattribute a change.
- Missing scope leaves the expected rate unknown.
- Pending drafts must preserve the last completed comparison.
- Narrow dialogs must support keyboard operation without horizontal scrolling.

### Task 1: Snapshot and comparison

**Files:** src/compare.mjs and tests/compare.test.mjs

**Interfaces:** snapshot(run, version, limits, assets) returns a detached record. compareRuns(previous, current) returns {rows, counts} in previous fixture order or null on incompatible IDs.

- [ ] Test isolation, all nine transitions and fixture counts in tests/compare.test.mjs. Reverse current assets and check the homepage is Fixed. Assert null for missing, duplicate or replaced IDs.
- [ ] Run npm test and confirm failure for missing comparison logic.
- [ ] Implement both exports with structuredClone and an ID map in src/compare.mjs.
- [ ] Verify npm test passes and commit the module and tests.

### Task 2: Offline Activity dialog

**Files:** qa/browser.py, src/ui.js, src/template.html, build.mjs, prototype/ProofStack.html, README.md and package.json

**Interfaces:** Use Task 1 in scan() and Activity. Reset the pair in init().

- [ ] Extend qa/browser.py for the one-run hint, pending notice, verified 10,000 to 5,000 change, unknown rate, repeat run, reset, simulation, keyboard and responsive layout.
- [ ] Run python3 qa/browser.py on v0.1 and confirm the missing comparison fails.
- [ ] Bundle the module and add native details rows, summary and labels above the log. Stack excerpts on phones.
- [ ] Update README instructions and version to 0.2.0. Run npm test, npm run build and python3 qa/browser.py. Expect all tests and four widths to pass.
- [ ] Commit the interface, documentation, browser tests and generated prototype locally.
