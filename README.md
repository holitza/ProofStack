# ProofStack

Marketing regression testing, designed by Matt Holitza. Working portfolio prototype v0.1.

**Try it now.** Open [ProofStack.html](prototype/ProofStack.html) in a modern browser. The file works offline. Select **Product homepage**, approve the proposed local draft and run checks. Compare the customer presentation with the Enterprise overview. Open **View source** and try 10,000. Reset the demo to start over.

## Continue in VS Code

Open the extracted ProofStack folder containing this README and AGENTS.md. Open a Codex chat in that workspace and send this prompt.

> Read AGENTS.md and HANDOFF.md. Implement PS-01, the run comparison in Activity. Start by running the baseline tests. Preserve the offline demo, add the specified tests, rebuild the HTML, verify the flow and report what changed.

[Handoff and first issue](HANDOFF.md) · [Product requirements](docs/PRD.md) · [Printable design](docs/ProofStack-PRD.pdf) · [Desktop](docs/desktop.png) · [Mobile](docs/mobile.png)

## Development

Use Node.js 22.12+ or 24. The baseline has no npm dependencies. From this folder run

```sh
npm test
npm run build
```

Reopen prototype/ProofStack.html after rebuilding. The build script assembles the template, local data and scripts. Change source files, then rebuild. The reference design images and printable brief record v0.1.

Optional browser coverage uses Python 3, Playwright and Chromium. In a Python virtual environment with package downloads available, run

```sh
python -m pip install playwright
python -m playwright install chromium
python qa/browser.py
```

For an existing Chromium installation, set CHROMIUM_PATH to the browser executable instead of downloading a browser. CAPTURE_DIR may point to an existing folder for screenshots. Run with Python assertions enabled.

## Scope

All five excerpts are fictional. No real company data, access tokens, external services, telemetry or durable storage are involved. This is a focused rule for a curated set of rate limits. It does not support general fact checking. A green result covers only the named plan and rate. No draft is published. Reload or reset to discard edits.
