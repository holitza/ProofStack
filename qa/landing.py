"""Check the local landing page, or set PAGES_URL to test the deployed site."""
import os
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

root = Path("prototype").resolve()
repo = "https://github.com/holitza/ProofStack"


@contextmanager
def landing_url():
    if os.getenv("PAGES_URL"):
        yield os.environ["PAGES_URL"]
        return
    # Chrome only honors the download attribute for same-origin web links.
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def exercise(browser, site, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(6000)
    response = page.goto(site)
    assert response is None or response.ok
    assert page.get_by_role("heading", level=1).count() == 1
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    assert page.locator(f'a[href="{repo}"]').count()
    assert page.locator(f'a[href="{repo}/blob/main/docs/PRD.md"]').count()
    if os.getenv("CAPTURE_DIR"):
        page.screenshot(path=str(Path(os.environ["CAPTURE_DIR"]) / f"landing{width}.png"),
                        full_page=True)
    page.get_by_role("link", name="How it works").press("Enter")
    assert page.url.endswith("#how-it-works")
    with page.expect_download() as download:
        page.locator("a[download]").click()
    demo = (root / "ProofStack.html").read_bytes()
    assert download.value.path().read_bytes() == demo
    page.get_by_role("link", name="Launch demo").press("Enter")
    page.wait_for_url(urljoin(site, "ProofStack.html"))
    assert page.locator(".row .fail").count() == 3
    assert page.locator(".row .review").count() == 1
    assert page.locator(".row .pass").count() == 1
    page.locator("[data-action=approve]").click()
    page.locator("#run").click()
    page.locator("[data-action=history]").click()
    assert "1 fixed" in page.locator(".totals").inner_text()
    assert not errors, errors
    page.close()
    print(f"Landing page passed {width} x {height}")


if __name__ == "__main__":
    with landing_url() as site, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),
                                             chromium_sandbox=True)
        for size in [(1360, 970), (390, 844), (820, 1024), (320, 680)]:
            exercise(browser, site, *size)
        browser.close()
