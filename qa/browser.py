"""Optional browser smoke tests. Run from the project root after npm run build."""

import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def exercise(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(4000)
    page.goto(Path("prototype/ProofStack.html").resolve().as_uri())

    def click(selector):
        page.locator(selector).first.click()

    def count(selector, expected):
        assert page.locator(selector).count() == expected, selector

    def activity():
        page.locator("[data-action=history]").press("Enter")
        count("dialog[open] .comparison", 1)
        return page.locator(".comparison")

    def close_activity():
        page.keyboard.press("Escape")
        count("dialog[open]", 0)
        count("[data-action=history]:focus", 1)

    def first_run(pending=False):
        panel = activity()
        assert "Run checks again to compare results." in panel.inner_text()
        count(".comparison details", 0)
        count(".comparison .pending", int(pending))
        assert "Fixed" not in panel.inner_text()
        close_activity()

    if os.getenv("CAPTURE_DIR"):
        path = Path(os.environ["CAPTURE_DIR"]) / f"screen{width}.png"
        page.screenshot(path=str(path), full_page=True)

    assert not errors, errors
    assert page.evaluate("document.body.scrollWidth") <= width
    count(".row .fail", 3)
    first_run()
    page.locator("[data-key=deck]").press("Enter")
    count("#detail:focus", 1)
    count("#detail .review", 1)
    count("[data-action=approve]", 0)
    click("[data-key=overview]")
    count("#detail .pass", 1)
    click("[data-key=fail]")
    count(".row", 3)
    click("[data-action=approve]")
    count(".row .pending", 1)
    assert "10,000" in page.locator("del").inner_text()
    first_run(pending=True)
    click("#detail [data-action=run]")
    count(".row .pass", 2)
    assert "5,000" in page.locator(".quote").inner_text()
    panel = activity()
    count("dialog ol li", 3)
    count(".comparison .pending", 0)
    assert "Run #1 · v2.4 → Run #2 · v2.4" in panel.inner_text()
    assert panel.locator("summary .tag").all_text_contents() == [
        "Fixed", "Still failed", "Still failed", "Needs review", "Unchanged"
    ]
    totals = panel.locator(".totals")
    assert totals.inner_text() == "1 fixed · 2 still failed · 1 needs review · 1 unchanged"
    homepage = panel.locator("details").first
    homepage.locator("summary").press("Enter")
    assert "Failed → Passed" in homepage.inner_text()
    sides = homepage.locator(".excerpts > div")
    assert "10,000" in sides.first.locator("p").inner_text()
    assert "5,000" in sides.last.locator("p").inner_text()
    for side in sides.all():
        assert "Expected: 5,000 requests per minute" in side.inner_text()
    left, right = [side.bounding_box() for side in sides.all()]
    if width < 600:
        assert right["y"] >= left["y"] + left["height"]
    else:
        assert right["x"] >= left["x"] + left["width"]
    assert page.locator("dialog").evaluate("el => el.scrollWidth <= el.clientWidth")
    if os.getenv("CAPTURE_DIR"):
        page.screenshot(path=str(Path(os.environ["CAPTURE_DIR"]) / f"compare{width}.png"))
    deck = panel.locator("details").nth(3)
    deck.locator("summary").press("Space")
    assert deck.inner_text().count("Expected: Plan unknown") == 2
    close_activity()
    click("#run")
    count(".row .pass", 2)
    assert "Run #2 · v2.4 → Run #3 · v2.4" in activity().inner_text()
    assert totals.inner_text() == "0 fixed · 2 still failed · 1 needs review · 2 unchanged"
    close_activity()
    click("[data-key=sales]")
    click("[data-action=approve]")
    assert "Run #2 · v2.4 → Run #3 · v2.4" in activity().inner_text()
    count(".comparison .pending", 1)
    assert "0 fixed" in totals.inner_text()
    close_activity()

    click(".source")
    for invalid in ("", "0", "2.5", "1000000"):
        page.fill("#limit", invalid)
        click("form button")
        count("dialog[open]", 1)
        count("#limit:invalid", 1)
    page.fill("#limit", "10000")
    click("form button")
    count(".row .pass", 4)
    first_run()
    click("#run")
    assert "Run #1 · Simulation → Run #2 · Simulation" in activity().inner_text()
    close_activity()
    click("[data-key=fail]")
    count(".empty", 1)
    click("[data-key=all]")
    click("[data-action=reset]")
    click("dialog [data-action=close]:text('Cancel')")
    count(".row .pass", 4)
    assert "Run #2 · Simulation" in activity().inner_text()
    close_activity()
    click("[data-action=reset]")
    click("[data-action=confirm]")
    count(".row .fail", 3)
    first_run()
    for _ in range(3):
        click("[data-key=fail]")
        click("[data-action=approve]")
        click("#run")
    count(".row .pass", 4)
    count(".row .review", 1)
    assert not errors, errors
    print(f"Passed {width} x {height}")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for size in [(1360, 970), (390, 844), (820, 1024), (320, 680)]:
            exercise(browser, *size)
        browser.close()
