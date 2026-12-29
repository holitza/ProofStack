# Working on ProofStack

The goal is a portfolio demonstration of how a release can invalidate marketing claims. Preserve the no-signup, offline workflow. Keep the visible demo honest about fictional examples and what a rule can verify.

- Read docs/PRD.md and HANDOFF.md. The former describes the baseline. The latter specifies the next increment.
- Run npm test before editing. Keep decision logic pure and testable outside the browser. Derive counts from findings. Keep the evaluator separate from UI and state.
- Edit src, fixtures and tests. Run npm run build to refresh prototype/ProofStack.html. Preserve the template marker used by build.mjs. Never hand-edit the bundle.
- Use curated fictional samples. Escape any dynamic strings before insertion into HTML. Never approve ambiguous claims or send data outside the local session.
- Retain keyboard focus, textual statuses, narrow screens and an explicit reset confirmation. Prefer native controls.
- Recheck npm test and the build. Run qa/browser.py if available. Report any unverified paths with the reason.
- Keep changes scoped to the requested increment. A user request is needed to publish or connect accounts. Do not put secrets into client code.
