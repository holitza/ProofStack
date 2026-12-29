import test from "node:test";
import assert from "node:assert/strict";
import sample from "../fixtures/relay.json" with { type: "json" };
import { check } from "../src/check.mjs";
import { snapshot, compareRuns } from "../src/compare.mjs";

function checkedAssets() {
  return sample.assets.map(({ id, name, text }) => ({
    id, name, text, result: check(text, sample.limits),
  }));
}

test("snapshot isolates the checked inputs and excludes staged drafts", () => {
  const assets = checkedAssets();
  const limits = { ...sample.limits };
  assets[0].draft = assets[0].result.suggestion;
  const saved = snapshot(1, "v2.4", limits, assets);
  limits.Pro = 42;
  assets[0].text = assets[0].draft;
  assets[0].result.status = "pass";
  assets[0].name = "Changed";
  assets.reverse();
  assert.deepEqual(saved, {
    run: 1, version: "v2.4", limits: sample.limits, assets: checkedAssets(),
  });
});

const first = snapshot(1, "v2.4", sample.limits, checkedAssets());

test("matches by ID and counts only changes between adjacent completed runs", () => {
  const assets = checkedAssets();
  assets[0].text = assets[0].result.suggestion;
  assets[0].result = check(assets[0].text, sample.limits);
  const next = snapshot(2, "v2.4", sample.limits, assets.reverse());
  const { rows, counts } = compareRuns(first, next);
  assert.deepEqual(rows.map(row => row.before.id), ["web", "sales", "guide", "deck", "overview"]);
  assert.deepEqual(rows.map(row => row.label), [
    "Fixed", "Still failed", "Still failed", "Needs review", "Unchanged",
  ]);
  assert.match(rows[0].before.text, /10,000/);
  assert.match(rows[0].after.text, /5,000/);
  assert.deepEqual(counts, {
    Fixed: 1, "Still failed": 2, "Newly failed": 0,
    "Needs review": 1, Verified: 0, Unchanged: 1,
  });
  const repeat = compareRuns(next, snapshot(3, "v2.4", sample.limits, assets));
  assert.deepEqual(repeat.counts, { ...counts, Fixed: 0, Unchanged: 2 });
});

for (const [from, expected] of [
  ["fail", ["Still failed", "Fixed", "Needs review"]],
  ["pass", ["Newly failed", "Unchanged", "Needs review"]],
  ["review", ["Newly failed", "Verified", "Needs review"]],
]) {
  test("all transitions from " + from, () => {
    const run = status => ({ assets: [{ id: "a", result: { status } }] });
    for (const [i, to] of ["fail", "pass", "review"].entries()) {
      const result = compareRuns(run(from), run(to));
      assert.equal(result.rows[0].label, expected[i]);
      assert.equal(result.counts[expected[i]], 1);
    }
  });
}

test("incompatible or duplicate IDs make the entire comparison unavailable", () => {
  for (const edit of [
    assets => assets.pop(),
    assets => (assets[0].id = "unknown"),
    assets => (assets[0].id = assets[1].id),
    assets => delete assets[0].id,
  ]) {
    const other = structuredClone(first);
    edit(other.assets);
    assert.equal(compareRuns(first, other), null);
    assert.equal(compareRuns(other, first), null);
  }
});
