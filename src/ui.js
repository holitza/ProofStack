const $ = (selector) => document.querySelector(selector);
const paths = {
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
  card: "M3 4h18v16H3zM3 9h18M7 13h4m-4 3h6",
  code: "M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18",
  screen: "M2 4h20v13H2zM12 17v4m-5 0h10M6 13l4-4 3 2 4-4",
  file: "M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6",
  review: "M12 3 1 21h22zM12 9v5m0 3v.2",
  fail: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 8l8 8m0-8-8 8",
  pass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7",
  pending: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  external: "M6 18 18 6M7 6h11v11",
  close: "M6 6l12 12M18 6 6 18",
  reset: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  play: "M6 3l14 9-14 9z",
  check: "M4 12l5 5L20 6",
};
const icon = (name, n = 17) =>
  `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const format = (n) => n.toLocaleString("en-US");
const labels = {
  fail: "Failed",
  review: "Review",
  pass: "Passed",
  pending: "Staged",
};
const tag = (status) =>
  `<span class="tag ${status}">${icon(status, 14)}${labels[status]}</span>`;
$(".wave").innerHTML = Array.from(
  { length: 38 },
  (_, i) =>
    `<path d="M0 ${170 + i * 3} C180 ${210 - i * 6} 225 ${-142 + i * 10} 398 ${54 + i * 4} S600 ${135 - i * 7} 730 ${-65 + i * 2}" stroke="${i % 5 ? "#6388ff" : "#97c6ff"}" opacity=".52" stroke-width=".9" fill="none"/>`,
).join("");
$(".source").innerHTML += " " + icon("external", 15);
$("#run").innerHTML = icon("play", 16) + " Run checks";
$("nav .end").innerHTML = icon("reset", 15) + " Reset demo";
let assets, limits, filter, selected, events, runs, run, timer;
const modal = $("dialog");
const log = (message) => events.unshift(message);
function announce(s) {
  clearTimeout(timer);
  $("#message").textContent = s;
  timer = setTimeout(() => ($("#message").textContent = ""), 3200);
}
function init(limit = data.limits.Pro) {
  assets = structuredClone(data.assets);
  limits = { ...data.limits, Pro: limit };
  events = [];
  runs = [];
  run = 0;
  filter = "all";
  selected = assets[0].id;
  scan();
}
function scan() {
  for (const a of assets) {
    if (a.draft) {
      a.text = a.draft;
      delete a.draft;
    }
    a.result = check(a.text, limits);
  }
  run++;
  runs = [...runs.slice(-1), snapshot(run, version(), limits, assets)];
  log(
    `Run #${run} · ${assets.filter((a) => a.result.status === "fail").length} failed, ${assets.filter((a) => a.result.status === "review").length} for review, ${assets.filter((a) => a.result.status === "pass").length} passed. Pro limit ${format(limits.Pro)}/min.`,
  );
  filter = "all";
  render();
}
const statusOf = (a) => (a.draft ? "pending" : a.result.status);
const current = () => assets.find((a) => a.id === selected);
const version = () =>
  limits.Pro === data.limits.Pro ? "v" + data.release : "Simulation";
function render() {
  $("#summary").innerHTML =
    `<div class="eyebrow">Relay API &nbsp; / &nbsp; ${escapeText(version())} &nbsp; · &nbsp; Sample release</div><h2>Pro plan rate limit</h2><div class="rate"><span>${format(data.previous.Pro)}</span>${icon("arrow", 27)}${format(limits.Pro)} <small>requests per minute</small></div>`;
  const counts = {
    all: assets.length,
    fail: 0,
    review: 0,
    pass: 0,
    pending: 0,
  };
  assets.forEach((a) => counts[statusOf(a)]++);
  $("#count").textContent = "Run #" + run;
  $("#filters").innerHTML = Object.keys(counts)
    .filter((k) => k !== "pending" || counts[k])
    .map(
      (k) =>
        `<button data-action="filter" data-key="${k}" aria-pressed="${filter === k}">${labels[k] || "All"} ${counts[k]}</button>`,
    )
    .join("");
  const list = assets.filter((a) => filter === "all" || filter === statusOf(a));
  if (!list.some((a) => a.id === selected)) selected = list[0]?.id;
  $("#rows").innerHTML =
    list
      .map(
        (a) =>
          `<button class="row" data-action="select" data-key="${escapeText(a.id)}" aria-current="${selected === a.id}"><span class="tile">${icon(a.icon, 19)}</span><span>${escapeText(a.name)}<small>${escapeText(a.location)}</small></span><span class="end">${tag(statusOf(a))}</span></button>`,
      )
      .join("") || '<p class="empty">No assets match this filter.</p>';
  const a = current(),
    box = $("#detail");
  if (!a) {
    box.innerHTML =
      "<h2>Nothing to show</h2><p>Select All to see every asset.</p>";
    return;
  }
  const r = a.result,
    s = statusOf(a),
    failed = r.status === "fail";
  const quote = (replacement = false) =>
    failed
      ? escapeText(a.text.slice(0, r.index)) +
        (replacement ? `<ins>${escapeText(r.to)}</ins>` : `<del>${escapeText(r.from)}</del>`) +
        escapeText(a.text.slice(r.index + r.from.length))
      : escapeText(a.text);
  const reason =
    r.reason ||
    `${r.plan} allows ${r.to} requests per minute. ${s === "pass" ? "This claim matches the release." : "The current claim says " + r.from + "."}`;
  box.innerHTML = `<div class="line"><div><h2>${escapeText(a.name)}</h2><span class="subtitle">${escapeText(a.location)}</span></div>${tag(s)}</div>
 <div class="section"><div class="eyebrow">Current claim</div><div class="quote">${quote()}</div></div>
 <div class="evidence">${icon("file", 18)}<div><button class="link" data-action="source">Relay API ${escapeText(version())} · Rate limits ${icon("external", 14)}</button><p>${escapeText(reason)}</p></div></div>
 ${failed ? `<div class="section"><div class="eyebrow">${a.draft ? "Approved draft" : "Suggested correction"}</div><div class="quote">${quote(true)}</div></div>` : ""}
 <div class="line foot"><p>${a.draft ? "Run checks to test the approved draft." : failed ? "Approval stages a local draft. Nothing is published." : r.reason ? "No automatic edit. Ask the asset owner to confirm the plan." : "No edits required."}</p>
 ${a.draft ? '<button class="btn" data-action="run">Run checks</button>' : failed ? `<button class="btn" data-action="approve">${icon("check")}Approve draft</button>` : '<button class="link" data-action="home">All assets</button>'}</div>`;
}
function excerpt(asset, runNumber) {
  const expected = asset.result.to
    ? escapeText(asset.result.to) + " requests per minute"
    : "Plan unknown";
  return `<div><strong>Run #${escapeText(runNumber)}</strong>
    <p>${escapeText(asset.text)}</p>
    <span class="tiny">Expected: ${expected}</span></div>`;
}

function comparePanel() {
  const [previous, current] = runs;
  if (!current) return "<p>Run checks again to compare results.</p>";
  const comparison = compareRuns(previous, current);
  if (!comparison)
    return "<p>Comparison unavailable. The runs contain different assets.</p>";

  const describe = (r) => `Run #${escapeText(r.run)} · ${escapeText(r.version)}`;
  const totals = Object.entries(comparison.counts)
    .filter(([label, count]) => count || label === "Fixed")
    .map(([label, count]) => `${count} ${escapeText(label.toLowerCase())}`)
    .join(" · ");
  const rows = comparison.rows.map(({ before, after, label }) => {
    const from = labels[before.result.status];
    const to = labels[after.result.status];
    const tone = label === "Unchanged" ? "neutral" : after.result.status;
    return `<details>
      <summary>
        <span class="asset-name">${escapeText(after.name)}</span>
        <span class="decisions">${escapeText(from)} → ${escapeText(to)}</span>
        <span class="tag ${escapeText(tone)}">${escapeText(label)}</span>
      </summary>
      <div class="excerpts">
        ${excerpt(before, previous.run)}
        ${excerpt(after, current.run)}
      </div>
    </details>`;
  });
  return `<p class="run-pair">${describe(previous)} → ${describe(current)}</p>
    <p class="totals">${totals}</p>${rows.join("")}`;
}

function activity() {
  const pending = assets.some(a => a.draft)
    ? '<p class="pending">Staged drafts are untested. Run checks to include them.</p>'
    : "";
  show(
    "Activity",
    `<section class="comparison" aria-labelledby="compare-title">
      <h3 id="compare-title">Compare runs</h3>
      ${pending}${comparePanel()}
    </section>
    <h3>Event log</h3>
    <p class="tiny">Latest activity first. Resetting clears this session.</p>
    <ol>${events.map(x => `<li>${escapeText(x)}</li>`).join("")}</ol>`,
  );
}

function show(title, body) {
  modal.innerHTML = `<div class="line"><h2 id="heading">${escapeText(title)}</h2><button aria-label="Close" data-action="close">${icon("close", 22)}</button></div>${body}`;
  modal.showModal();
}
function source() {
  show(
    "Relay API · " + version(),
    `<div class="eyebrow">Release notes / Rate limits</div><p>The Pro rate limit changes from ${format(data.previous.Pro)} to <strong>${format(limits.Pro)} requests per minute</strong>. Enterprise stays at ${format(limits.Enterprise)} requests per minute.</p><p class="tiny">Fictional product specification for this demo.</p>
 <form><label for="limit"><strong>Try another Pro limit</strong></label><input type="number" min="1" step="1" max="999999" id="limit" required value="${limits.Pro}"><p class="tiny">Starting a simulation replaces local drafts and activity with a fresh run on the original copy.</p><button class="btn">Start simulation</button></form>`,
  );
  $("dialog form").onsubmit = (e) => {
    e.preventDefault();
    const n = $("#limit").valueAsNumber;
    if (Number.isInteger(n) && n > 0 && n < 1000000) {
      modal.close();
      init(n);
      announce(events[0]);
    }
  };
}
function focusDetail() {
  $("#detail").focus({ preventScroll: true });
  if (matchMedia("(max-width:800px)").matches)
    $("#detail").scrollIntoView({ block: "start" });
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const { action, key } = btn.dataset;
  switch (action) {
    case "select":
      selected = key;
      render();
      focusDetail();
      break;
    case "filter":
      filter = key;
      render();
      $("#filters [aria-pressed=true]").focus({ preventScroll: true });
      break;
    case "home":
      filter = "all";
      render();
      $(".row").focus();
      break;
    case "run":
      scan();
      announce(events[0]);
      if (btn.id !== "run") focusDetail();
      break;
    case "approve": {
      const a = current();
      if (!a?.result.suggestion || a.draft) return;
      a.draft = a.result.suggestion;
      log(
        "Approved a local draft for " +
          a.name +
          " · " +
          a.result.from +
          " to " +
          a.result.to +
          ".",
      );
      filter = "all";
      render();
      focusDetail();
      announce("Draft staged. Run checks to verify it.");
      break;
    }
    case "source":
      source();
      break;
    case "history":
      activity();
      break;
    case "help":
      show(
        "How it works",
        "<p>ProofStack checks whether a product release makes existing marketing copy inaccurate.</p><ol><li>Select a failed asset and inspect the rate in the release notes.</li><li>Approve a draft. Run checks to verify the change locally.</li><li>Compare the presentation with the Enterprise overview. A missing plan needs a human decision.</li><li>Open View source and try a Pro limit of 10,000 to simulate an unchanged release.</li></ol><p>These rules compare one explicit rate per excerpt. A pass covers that rate only. No AI service, publishing or data storage is connected.</p>",
      );
      break;
    case "reset":
      show(
        "Reset the demo?",
        '<p>This clears local edits and activity and restores the sample release.</p><div class="side"><button class="btn" data-action="confirm">Reset demo</button><button data-action="close">Cancel</button></div>',
      );
      break;
    case "confirm":
      modal.close();
      init();
      announce("Sample release restored.");
      break;
    case "close":
      modal.close();
      break;
  }
});
init();
