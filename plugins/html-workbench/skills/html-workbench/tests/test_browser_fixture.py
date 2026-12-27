"""Test the tiny core integration fixture, not generated artifacts."""
from pathlib import Path
import argparse,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--executable');args=ap.parse_args()
with sync_playwright() as pw:
    b=pw.chromium.launch(**({'executable_path':args.executable} if args.executable else {}))
    c=b.new_context(accept_downloads=True);page=c.new_page()
    page.goto(Path(__file__).with_name('smoke-fixture.html').resolve().as_uri())
    page.locator('#record').click();page.reload()
    assert '"score":0' in page.locator('#status').inner_text()
    with page.expect_download() as d:page.locator('#export').click()
    assert json.loads(Path(d.value.path()).read_text())['items'][0]['score']==0
    b.close()
print('PASS: file:// fixture save, reload, download (not generated artifact acceptance)')
