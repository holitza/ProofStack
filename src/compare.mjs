// Keep only checked evidence. Drafts belong to the working session.
export function snapshot(run, version, limits, assets) {
  return structuredClone({
    run,
    version,
    limits,
    assets: assets.map(({ id, name, text, result }) => ({
      id, name, text, result,
    })),
  });
}

function changeLabel(previous, current) {
  if (current === "review") return "Needs review";
  if (current === "fail")
    return previous === "fail" ? "Still failed" : "Newly failed";
  if (previous === "fail") return "Fixed";
  return previous === "review" ? "Verified" : "Unchanged";
}

export function compareRuns(previous, current) {
  const remaining = new Map(current.assets.map(asset => [asset.id, asset]));
  if (remaining.size !== current.assets.length ||
      remaining.size !== previous.assets.length) return null;

  const rows = [];
  const counts = {
    Fixed: 0,
    "Still failed": 0,
    "Newly failed": 0,
    "Needs review": 0,
    Verified: 0,
    Unchanged: 0,
  };
  // Consume each match once so a repeated ID on either side fails closed.
  for (const before of previous.assets) {
    const after = remaining.get(before.id);
    if (!before.id || !after) return null;
    remaining.delete(before.id);
    const label = changeLabel(before.result.status, after.result.status);
    rows.push({ before, after, label });
    counts[label]++;
  }
  return { rows, counts };
}
