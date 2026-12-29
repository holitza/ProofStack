# PS-01 · Compare the last two runs

A launch owner needs to show sales which corrections were verified and which assets still need attention. Use the six outcomes and acceptance examples in [HANDOFF.md](../../../HANDOFF.md).

## Approaches

Activity already records events, but its strings omit checked wording and expected rates. Reconstructing findings from current working copies would lose the previous excerpts. The approved design saves two independent snapshots in memory, enough to show exactly what changed without storing a full history.

## Review flow

Above the Activity log, show “Run checks again to compare results.” until a second run completes. Warn about untested drafts separately. Then show both run numbers and release labels, counts from the results and five expandable rows in fixture order. Match by asset ID and withhold comparisons if the sets differ.

Each row shows both decisions and a change label. Expand it with a click or keyboard to inspect both excerpts and expected rates side by side, stacked on phones. A missing plan leaves the rate unknown. Escape returns focus to Activity.

Only completed checks change the pair. Reset and simulation start fresh. Keep the existing evaluator, fictional data and portable offline file. No persistence, publishing or additional metrics.
