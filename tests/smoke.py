"""Prueba la carpeta dist de revisión sin enviar información a Internet."""
import os
import shutil
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

def check(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
    page.set_default_timeout(4000)
    page.add_init_script("""
        window.lcp=0; window.shift=0;
        new PerformanceObserver(e=>window.lcp=e.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})
        new PerformanceObserver(e=>e.getEntries().forEach(x=>{if(!x.hadRecentInput)window.shift+=x.value})).observe({type:'layout-shift',buffered:true})
    """)
    errors=[]
    page.on('pageerror', lambda e:errors.append(str(e)))
    page.on('response', lambda r:errors.append(r.url) if r.status>=400 else None)
    page.on('request', lambda r:errors.append(r.method) if r.method!='GET' else None)
    page.goto('http://127.0.0.1:4189/',wait_until='networkidle')
    page.evaluate("document.fonts.ready")
    print(width, page.evaluate("""()=>({lcp_ms:lcp,shift,KB:Math.round(performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0)/1024)})"""),flush=True)
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    assert page.evaluate("document.getAnimations().length===0")
    assert page.evaluate("""[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.hash.slice(1)))""")
    if width not in (390,1440):
        page.close()
        return
    page.add_script_tag(path="node_modules/axe-core/axe.min.js")
    issues=page.evaluate("async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])")
    assert not issues, issues
    click=page.click
    if width<961:
        click('#menu')
    click('.drop button')
    click('#options a[href="#google"]')
    assert page.is_visible('#panel-google')
    assert not page.is_visible('#options')
    for selector in ['.caption [data-move="1"]','.caption [data-move="-1"]']:
        click(selector)
    click('.spot[href="#web"]')
    assert page.is_visible('#panel-web')
    for key in ['whatsapp','resenas','google','web','placas','integral']:
        root='#'+key
        if key not in ('placas','integral'):
            click(root+' h3 button')
            assert page.is_visible('#panel-'+key)
        click(root+' [data-sheet]')
        page.eval_on_selector('dialog img','el=>el.decode()')
        assert page.eval_on_selector('dialog img','el=>el.naturalWidth===2560')
        page.keyboard.press('Escape')
        click(root+' [data-select]')
        assert page.is_checked('#pick-'+key)
    click('.gallerybar [data-move="1"]')
    assert page.eval_on_selector('.rail','el=>el.scrollLeft>0')
    click('#faq summary')
    assert page.is_visible('details[open] p')
    assert not page.eval_on_selector('form','el=>el.checkValidity()')
    for auto,value in zip(['name','organization','address-level2','email','tel'],['Prueba','Negocio ficticio','Santiago','test@example.org','+56 9 0000 0000']):
        page.fill('[autocomplete="'+auto+'"]',value)
    assert page.eval_on_selector('form','el=>el.checkValidity()')
    with page.expect_download() as info:
        click('form button')
    contents=info.value.path().read_text()
    assert "Negocio ficticio" in contents and "Pack Digital + Señalética" in contents
    assert "No se envió" in page.inner_text('[role=status]')
    assert not errors,errors
    page.close()

server=subprocess.Popen(['node','src/serve.js'],env={**os.environ,'PORT':'4189'})
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
        for size in [(320,640),(375,812),(390,844),(768,1024),(1024,768),(1280,800),(1440,900),(1920,1080)]:
            check(browser,*size)
        page=browser.new_page()
        page.goto('http://127.0.0.1:4189/')
        page.click('.intro .btn')
        page.wait_for_function("document.querySelector('#soluciones').getBoundingClientRect().top<30")
        assert page.is_visible('.seen')
        print("OK")
finally:
    server.terminate()
    server.wait()
