# ProofStack

Marketing regression testing, designed by Matt Holitza. Working portfolio prototype v0.2.

[Visit ProofStack](https://holitza.github.io/ProofStack/) · [Launch the demo](https://holitza.github.io/ProofStack/ProofStack.html)

For offline use, choose **Download offline demo** on the landing page or open [ProofStack.html](prototype/ProofStack.html) from a local checkout. No signup is required.

## Compare two runs

1. Approve the **Product homepage** draft. Open **Activity** to see that the draft is still untested.
2. Close Activity, select **Run checks**, then reopen **Activity**. Expand **Product homepage** to compare 10,000 with 5,000 requests per minute.
3. Check the other four assets. Two still fail, the presentation needs human review because the plan is missing, and the Enterprise rate remains correct.
4. Run checks again. The comparison now shows zero fixes because the homepage passed both of the latest checks.

Only the last two completed runs are kept for comparison. Staging a draft leaves both intact. The event log records approvals and runs for the session. Starting a simulation from **View source**, confirming a reset or reloading the file starts a fresh series.

[Handoff and first issue](HANDOFF.md) · [Product requirements](docs/PRD.md) · [Printable design](docs/ProofStack-PRD.pdf) · [Desktop](docs/desktop.png) · [Mobile](docs/mobile.png)

## Development

Use Node.js 22.12+ or 24. The demo has no npm dependencies. From this folder run

```sh
npm test
npm run build
```

Reopen prototype/ProofStack.html after rebuilding. The build script assembles the template, local data and scripts. Change source files, then rebuild. The reference design images and printable brief record v0.1.

The Node tests cover the evaluator, all nine decision transitions, counts, isolated snapshots and matching by ID. A missing, duplicate or changed ID makes comparison unavailable.

The browser suite checks the rebuilt offline file at 320, 390, 820 and 1360 pixels. It exercises approval, comparison, keyboard focus, layout, pending drafts, repeated runs, simulation and reset. It uses Python 3, Playwright and Chromium. In a Python virtual environment with package downloads available, run

```sh
python -m pip install playwright
python -m playwright install chromium
python qa/browser.py
```

For an existing Chromium installation, set CHROMIUM_PATH to the browser executable instead of downloading a browser. CAPTURE_DIR may point to an existing folder for screenshots of the dashboard and expanded comparison. Run with Python assertions enabled.

## GitHub Pages

The landing page lives in `prototype/index.html` and uses `landing.css` and `proofstack.svg` alongside the generated demo. Run `python qa/landing.py` with the browser setup above. It serves the folder temporarily on localhost and verifies both the download and the interactive demo. Set `PAGES_URL=https://holitza.github.io/ProofStack/` to check the deployed version.

GitHub Pages serves the root of `gh-pages`. Updating `main` alone does not deploy. After rebuilding, testing and committing an approved release to main, review the contents of `prototype/` before publishing. The following commands publish only that committed directory and preserve the previous Pages commit.

```sh
git fetch origin gh-pages
git ls-tree -r --name-only main:prototype
# After reviewing the file list
release=$(git commit-tree main:prototype -p origin/gh-pages -m "Publish ProofStack $(git rev-parse --short main)")
git push origin "$release:refs/heads/gh-pages"
```

## Scope

All five excerpts are fictional. No real company data, access tokens, external services, telemetry or durable storage are involved. This is a focused rule for a curated set of rate limits. It does not support general fact checking. A green result covers only the named plan and rate. No draft is published. Reload or reset to discard edits.
