"""Recorridos del sitio de prueba en Chromium, sin enviar datos de contacto."""
import os
import shutil
import subprocess
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:4189/"
SIZES = [(320, 640), (375, 812), (390, 844), (768, 1024),
         (1024, 768), (1280, 800), (1440, 900), (1920, 1080)]
PRICES = {"whatsapp": "$24.990", "resenas": "$16.990",
          "google": "$24.990", "web": "$85.000"}


def check_width(page):
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")


def audit(page):
    issues = page.evaluate("""async () => (await axe.run()).violations.map(
        v => [v.id, v.nodes.map(n => n.target)])""")
    assert not issues, issues


def follow(page, link):
    target = link.get_attribute("href")
    link.click()
    assert page.evaluate("location.hash") == target
    if target[1:] in PRICES:
        expect(page.locator("#panel-" + target[1:])).to_be_visible()


def navigation(page):
    for link in page.locator("#nav a").all():
        if page.is_visible("#menu"):
            page.click("#menu")
        if not link.is_visible():
            page.click(".drop button")
        follow(page, link)
        assert not page.is_visible("#options")
        assert not page.is_visible("#menu") or not page.is_visible("#nav")

    for link in page.locator(".logo, .strip a, .bar .btn[href^='#'], .intro a, footer a[href^='#']").all():
        follow(page, link)

    for target in ("#integral", "#placas", "#web"):
        caption = page.locator(".caption a:visible")
        assert caption.get_attribute("href") == target
        follow(page, caption)
        for link in page.locator(".slide:visible .spot").all():
            follow(page, link)
        page.click('.caption [data-move="1"]')
    page.click('.caption [data-move="-1"]')
    assert page.locator(".caption a:visible").get_attribute("href") == "#web"
    for summary in page.locator("#faq summary").all():
        summary.click()
        expect(page.locator("#faq details[open] p")).to_be_visible()
        summary.click()


def catalog(page):
    for key in [*PRICES, "placas", "integral"]:
        root = page.locator("#" + key)
        if key in PRICES:
            toggle = root.locator("h3 button")
            if toggle.get_attribute("aria-expanded") == "true":
                toggle.click()
            assert not page.is_visible("#panel-" + key)
            expect(toggle).to_contain_text(PRICES[key])
            toggle.click()
            assert page.is_visible("#panel-" + key)
        root.locator("[data-sheet]").click()
        modal = page.locator("dialog")
        modal.locator("img").evaluate("img=>img.decode()")
        assert modal.evaluate("""el=>el.querySelector('img').naturalWidth===2560 &&
            el.querySelector('img').src===el.querySelector('a').href""")
        if key == "whatsapp":
            with page.expect_popup() as popup:
                modal.locator("a").click()
            assert popup.value.url.endswith(".webp")
            popup.value.close()
            modal.locator("button").click()
        else:
            page.keyboard.press("Escape")
        expect(modal).to_be_hidden()
        follow(page, root.locator("[data-select]"))
        assert page.is_checked("#pick-" + key)
        check_width(page)
    assert page.locator(".selected button").count() == 6


def gallery(page):
    rail = page.locator(".rail")
    back = page.locator('.gallery-controls [data-move="-1"]')
    next_item = page.locator('.gallery-controls [data-move="1"]')
    next_item.click()
    assert rail.evaluate("el=>el.scrollLeft>0")
    back.click()
    assert rail.evaluate("el=>el.scrollLeft<2")
    back.click()
    assert rail.evaluate("el=>el.scrollLeft>=el.scrollWidth-el.clientWidth-2")
    next_item.click()
    assert rail.evaluate("el=>el.scrollLeft<2")
    rail.press("ArrowRight")
    assert rail.evaluate("el=>el.scrollLeft>0")
    rail.press("ArrowLeft")
    assert rail.evaluate("el=>el.scrollLeft<2")

    for link in page.locator(".rail a, #extras a, #proceso a").all():
        key = link.get_attribute("data-select")
        follow(page, link)
        assert page.is_checked("#pick-" + key)
        check_width(page)
    assert page.locator(".selected button").count() == 13


def download(page):
    with page.expect_download() as info:
        page.click("form [type=submit]")
    contents = info.value.path().read_text()
    assert "No se envió" in page.inner_text("[role=status]")
    assert "Nombre de contacto: Prueba" in contents
    return contents


def inquiry(page):
    page.reload()
    page.click(".intro .btn")
    assert page.locator("form").get_attribute("data-endpoint") == ""
    assert not page.locator(".selected button").count()
    page.click("form [type=submit]")
    expect(page.locator("[role=alert]")).to_contain_text("orientación")
    page.click(".picker summary")
    page.check("#pick-orientacion")
    page.check("#pick-extra-1")
    page.check("#pick-placas")
    check_width(page)
    audit(page)
    page.click(".done")
    page.click('.selected button[aria-label="Quitar Pack de dos placas"]')
    assert not page.is_checked("#pick-placas")
    page.click('.selected button[aria-label^="Quitar Optimización"]')
    assert page.locator(".selected button").count() == 1
    page.fill('[autocomplete="name"]', "   ")
    page.fill("#contact", "test@example.org")
    assert not page.eval_on_selector("form", "el=>el.checkValidity()")
    page.fill('[autocomplete="name"]', "Prueba")
    for value in ("", "123", "test@", "a@b", "solo texto"):
        page.fill("#contact", value)
        assert not page.eval_on_selector("form", "el=>el.checkValidity()")
    page.fill("#contact", "test@example.org")
    text = download(page)
    assert "test@example.org" in text and "Necesito orientación" in text
    assert "Pack de dos placas" not in text and "Nombre del negocio" not in text
    page.click("#integral [data-select]")
    page.click("#placas [data-select]")
    page.fill("#contact", "+56 9 0000 0000")
    page.fill('[autocomplete="organization"]', "Pyme de prueba")
    page.fill("textarea", "Información de prueba")
    msg = page.eval_on_selector(".whatsapp", "a=>new URL(a.href).searchParams.get('text')")
    assert "Pack de dos placas" in msg and "Pyme de prueba" not in msg and "0000" not in msg
    text = download(page)
    for value in ("+56 9 0000 0000", "Información de prueba", "Pyme de prueba",
                  "Pack de dos placas", "Pack Digital + Señalética"):
        assert value in text


def check(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            reduced_motion="reduce")
    page.set_default_timeout(5000)
    page.add_init_script("""
        window.lcp=0; window.shift=0;
        new PerformanceObserver(e=>window.lcp=e.getEntries().at(-1).startTime)
          .observe({type:'largest-contentful-paint',buffered:true})
        new PerformanceObserver(e=>e.getEntries().forEach(x=>{if(!x.hadRecentInput)window.shift+=x.value}))
          .observe({type:'layout-shift',buffered:true})
    """)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("request", lambda r: errors.append(r.method) if r.method != "GET" else None)
    page.goto(BASE, wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    print(width, page.evaluate("""()=>({lcp_ms:lcp,shift,
        KB:Math.round(performance.getEntriesByType('resource').reduce(
        (n,e)=>n+e.transferSize,0)/1024)})"""), flush=True)
    check_width(page)
    assert page.evaluate("document.getAnimations().length===0")
    assert page.locator('meta[name=robots]').get_attribute("content") == "noindex"
    assert page.evaluate("""[...document.links].every(a=>a.hostname === "wa.me" ? /^[0-9]+$/.test(a.pathname.slice(1)) : a.protocol === "mailto:" ? a.href === "mailto:contacto@puntovisible.cl" : a.hash ?
        document.getElementById(a.hash.slice(1)) : a.pathname.endsWith("/") && a.origin === location.origin)""")
    assert page.locator(".starting strong").inner_text() == "$16.990 CLP"
    assert page.locator("#proceso li").count() == 3
    assert page.locator(".fields input[required]").count() == 2
    for key, amount in PRICES.items():
        price = page.locator(f"#{key} .row-price")
        expect(price).to_be_visible()
        expect(price).to_contain_text(amount)
    expect(page.locator("#web .row-price")).to_contain_text("Desde")
    expect(page.locator("#placas .price")).to_contain_text("$36.990 CLP")
    expect(page.locator("#integral .price")).to_contain_text("Desde $139.990 CLP")
    if width <= 760:
        assert not page.locator(".product.active").count()
    if width in (390, 768, 1440):
        page.add_script_tag(path="node_modules/axe-core/axe.min.js")
        audit(page)
        navigation(page)
        catalog(page)
        gallery(page)
        page.add_init_script(path="node_modules/axe-core/axe.min.js")
        inquiry(page)
    assert not errors, errors
    page.close()


def motion_and_touch(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            is_mobile=True, has_touch=True, device_scale_factor=2)
    page.set_default_timeout(5000)
    page.goto(BASE)
    session = page.context.new_cdp_session(page)

    def swipe(selector):
        box = page.locator(selector).bounding_box()
        y = int(box["y"] + box["height"] / 2)
        for i in range(11):
            session.send("Input.dispatchTouchEvent", {
                "type": "touchStart" if i == 0 else "touchMove",
                "touchPoints": [{"x": 315 - i * 22, "y": y}]})
        session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    swipe(".showcase")
    expect(page.locator(".caption a:visible")).to_have_attribute("href", "#placas")
    # El segundo gesto empieza una vez terminada la inercia táctil de Chromium.
    page.wait_for_timeout(600)
    page.tap(".intro .link")
    page.wait_for_function("document.querySelector('#soluciones').getBoundingClientRect().top<30")
    expect(page.locator("#soluciones .seen")).to_be_visible()
    page.eval_on_selector(".rail", "el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    swipe(".rail")
    page.wait_for_function("document.querySelector('.rail').scrollLeft>40")
    check_width(page)
    page.close()


assert "Disallow: /" in Path("dist/robots.txt").read_text()
assert Path("dist/sitemap.xml").read_text().count("<loc>") == 5
server = subprocess.Popen(["node", "src/serve.js"], env={**os.environ, "PORT": "4189"})
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for size in SIZES:
            check(browser, *size)
        motion_and_touch(browser)
        print("OK")
finally:
    server.terminate()
    server.wait()
