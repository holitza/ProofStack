import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/check.mjs";
import sample from "../fixtures/relay.json" with { type: "json" };
const { assets, limits } = sample;
const statuses = (config) => assets.map((a) => check(a.text, config).status);
test("release impact depends on plan", () =>
  assert.deepEqual(statuses(limits), [
    "fail",
    "fail",
    "fail",
    "review",
    "pass",
  ]));
test("unchanged release", () =>
  assert.deepEqual(statuses(sample.previous), [
    "pass",
    "pass",
    "pass",
    "review",
    "pass",
  ]));
test("arbitrary rate drives output", () =>
  assert.equal(check(assets[0].text, { Pro: 7500 }).to, "7,500"));
test("replacement changes only the matched number and passes the next scan", () => {
  for (const { text } of assets.slice(0, 3)) {
    const out = check(text, limits);
    assert.equal(out.suggestion, text.replace("10,000", "5,000"));
    assert.equal(check(out.suggestion, limits).status, "pass");
  }
});
test("accepts plain digits and capitalization", () =>
  assert.equal(
    check("PRO supports 5000 API requests per minute.", limits).status,
    "pass",
  ));
test("no source", () =>
  assert.equal(check(assets[0].text, {}).status, "review"));
for (const text of [
  "10,000 requests per minute",
  "Pro and Enterprise allow 10,000 requests per minute",
  "Pro allows 100 requests per hour",
  "Pro allows 10,00 requests per minute",
  "Pro allows 1.5 requests per minute",
  "Pro offers at least 50 requests per minute",
  "Pro offers 5K requests per minute",
  "Pro allows 20 requests per minute or 30 requests per minute",
  "Pro previously supported 10,000 requests per minute",
  "Pro allows 0 requests per minute",
  "Pro supports 100 requests per minute except in June",
]) {
  test("manual review for " + text, () => {
    const out = check(text, limits);
    assert.equal(out.status, "review");
    assert.ok(!out.suggestion);
  });
}
