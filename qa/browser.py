"""Optional browser smoke tests. Run from the project root after npm run build."""

import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def exercise(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(4000)
    page.goto(Path("prototype/ProofStack.html").resolve().as_uri())

    def click(selector):
        page.locator(selector).first.click()

    def count(selector, expected):
        assert page.locator(selector).count() == expected, selector

    if os.getenv("CAPTURE_DIR"):
        path = Path(os.environ["CAPTURE_DIR"]) / f"screen{width}.png"
        page.screenshot(path=str(path), full_page=True)

    assert not errors, errors
    assert page.evaluate("document.body.scrollWidth") <= width
    count(".row .fail", 3)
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
    click("#detail [data-action=run]")
    count(".row .pass", 2)
    assert "5,000" in page.locator(".quote").inner_text()
    click("[data-action=history]")
    count("dialog li", 3)
    page.keyboard.press("Escape")
    count("dialog[open]", 0)
    click("#run")
    count(".row .pass", 2)

    click(".source")
    for invalid in ("", "0", "2.5", "1000000"):
        page.fill("#limit", invalid)
        click("form button")
        count("dialog[open]", 1)
        count("#limit:invalid", 1)
    page.fill("#limit", "10000")
    click("form button")
    count(".row .pass", 4)
    click("[data-key=fail]")
    count(".empty", 1)
    click("[data-key=all]")
    click("[data-action=reset]")
    click("dialog [data-action=close]:text('Cancel')")
    count(".row .pass", 4)
    click("[data-action=reset]")
    click("[data-action=confirm]")
    count(".row .fail", 3)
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
