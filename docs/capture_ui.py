"""Captures mobile SPA sans recharger (conserve le mode demo)."""
from pathlib import Path
import time
import re

from playwright.sync_api import sync_playwright

OUT = Path(__file__).parent / "figures"
OUT.mkdir(exist_ok=True)


def shot(page, name: str):
    time.sleep(0.7)
    page.screenshot(path=str(OUT / name), full_page=False, type="png")
    print("shot", name)


def click_button(page, pattern: str):
    loc = page.get_by_role("button", name=re.compile(pattern, re.I))
    loc.first.scroll_into_view_if_needed()
    time.sleep(0.3)
    loc.first.click()


def main():
    url = "http://127.0.0.1:5173"
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        context = browser.new_context(
            viewport={"width": 390, "height": 844},
            device_scale_factor=3,
            is_mobile=True,
            has_touch=True,
        )
        page = context.new_page()
        page.goto(url + "/auth", wait_until="domcontentloaded", timeout=60000)
        page.wait_for_selector("text=TontinePro", timeout=45000)
        shot(page, "ui-auth.png")

        page.evaluate(
            """() => {
              const buttons = [...document.querySelectorAll('button')];
              const b = buttons.find(el => /d[eé]mo/i.test(el.textContent || '') || /d[eé]mo/i.test(el.title || ''));
              if (b) b.click();
            }"""
        )
        page.wait_for_url("**/dashboard", timeout=20000)
        shot(page, "ui-dashboard.png")

        page.get_by_text("Tout voir").first.click()
        page.wait_for_url("**/tontines", timeout=15000)
        shot(page, "ui-tontines.png")

        page.get_by_text("Tontine Famille Diallo").first.click()
        page.wait_for_url("**/tontine/t1", timeout=15000)
        shot(page, "ui-tontine-detail.png")

        click_button(page, r"Membres")
        page.wait_for_url("**/membres", timeout=15000)
        shot(page, "ui-membres.png")

        page.get_by_text("Retour").first.click()
        time.sleep(0.5)
        click_button(page, r"Cotiser")
        page.wait_for_url("**/cotiser", timeout=15000)
        shot(page, "ui-cotiser.png")

        page.get_by_text("Retour").first.click()
        time.sleep(0.5)
        click_button(page, r"Calendrier")
        page.wait_for_url("**/tours", timeout=15000)
        shot(page, "ui-tours.png")

        page.get_by_text("Retour").first.click()
        time.sleep(0.5)
        click_button(page, r"Rapports")
        page.wait_for_url("**/rapports", timeout=15000)
        shot(page, "ui-rapports.png")

        page.get_by_text("Alertes").first.click()
        page.wait_for_url("**/notifications", timeout=15000)
        shot(page, "ui-notifications.png")

        page.get_by_text("Profil").first.click()
        page.wait_for_url("**/profil", timeout=15000)
        shot(page, "ui-profil.png")

        browser.close()
    print("screenshots ok")


if __name__ == "__main__":
    main()
