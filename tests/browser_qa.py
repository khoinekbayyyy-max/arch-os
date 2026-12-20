"""Real Chromium interaction and layout QA using repository data, no external calls."""
from pathlib import Path
import json, subprocess, time, os, hashlib
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'qa-artifacts'
out.mkdir(exist_ok=True)
qr=(ROOT/'assets'/'donate-qr.webp').read_bytes()
assert hashlib.sha1(b'blob '+str(len(qr)).encode()+b'\0'+qr).hexdigest()=='f5518c21a033134d8d09e36dacaee3c1ece7b7ca', 'QR bytes changed'
server=subprocess.Popen(['python3','-m','http.server','8765','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(1)
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome',headless=True,args=['--no-sandbox'])
        for width,height in [(1440,900),(390,844),(375,812)]:
            page=browser.new_page(viewport={'width':width,'height':height},locale='vi-VN')
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto('http://127.0.0.1:8765/',wait_until='networkidle')
            page.locator('.contest').first.wait_for()
            for cid,label in [('buildner-museum-emotions-9','Có lệ phí'),('if-student-2027','Miễn phí'),('archdaily-2027','Có điều kiện trả phí'),('asda','Chưa xác minh lệ phí')]:
                fee=page.locator(f'.contest:has(.contest-name[data-detail="{cid}"]) .contest-fee')
                assert fee.is_visible(), f'Fee not visible: {cid} {width}'
                assert f'Lệ phí: {label}' in fee.inner_text(), fee.inner_text()
            assert '€120' in page.locator('.contest:has(.contest-name[data-detail="buildner-museum-emotions-9"]) .contest-fee').inner_text()

            assert page.locator('.brand-name').inner_text()=='ARCH Competition'
            assert page.locator('.brand-logo').evaluate("async img=>{await img.decode();return img.naturalWidth===585&&img.naturalHeight===460}")
            assert page.locator('.brand').evaluate("(e)=>e.getBoundingClientRect().right<=innerWidth")

            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), f'Radar overflow {width}'
            assert page.locator('.competition-panel').is_visible()
            assert page.locator('.filter-panel').is_visible()
            assert page.evaluate("getComputedStyle(document.body,'::before').backgroundImage.includes('landscape-full-1672.webp')")
            assert page.evaluate("async()=>{const img=new Image();img.src='assets/landscape-full-1672.webp';await img.decode();return img.naturalWidth===1672&&img.naturalHeight===941}")
            page.screenshot(path=out/f'{width}-radar.png')
            assert not page.locator('#donateDialog').is_visible(), 'donate must not auto-open'
            page.locator('#donateToggle').click()
            page.locator('#donateDialog[open]').wait_for()
            assert page.locator('#donateQR').evaluate("async img=>{await img.decode();return img.naturalWidth===896&&img.naturalHeight===949}")
            assert page.locator('#donateDialog').evaluate("(e)=>e.getBoundingClientRect().width<=innerWidth && e.getBoundingClientRect().height<=innerHeight")
            assert page.locator('.donate-download').get_attribute('download')=='ARCH-Competition-QR.webp'
            page.screenshot(path=out/f'{width}-donate.png')
            page.keyboard.press('Escape')
            assert not page.locator('#donateDialog').is_visible()
            assert page.locator('#donateToggle').evaluate("(e)=>document.activeElement===e")
            page.locator('[data-donate-open]').click()
            page.locator('#donateDialog[open]').wait_for()
            page.locator('.donate-close button').click()
            assert not page.locator('#donateDialog').is_visible()
            page.evaluate('window.scrollTo(0,0)')
            search=page.locator('#search')
            search.evaluate("(e)=>{window.qaSearch=e;e.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));e.value='kiến';e.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));e.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'kiến'}));}")
            assert page.evaluate("document.querySelector('#search')===window.qaSearch"), 'search was replaced'
            search.fill('cao bang')
            assert page.locator('.contest').count()>=1
            if width<=780:
                page.locator('#mobileFilters > summary').click()
            search.fill('')
            fee_filter=page.get_by_label('Lệ phí',exact=True)
            for mode,allowed in [('free',('Miễn phí',)),('paid',('Có lệ phí','Có điều kiện trả phí')),('unknown',('Chưa xác minh lệ phí',))]:
                fee_filter.select_option(mode)
                rows=page.locator('#contestResults .contest-fee').all_inner_texts()
                assert rows and all(any(label in row for label in allowed) for row in rows), (mode,rows)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), f'Fee filter overflow {width}'
            fee_filter.select_option('all')
            search.fill('cao bang')
            page.locator('#regionFilter').select_option('vn')
            page.locator('#audienceFilter').select_option('year3_eligible')
            assert page.locator('.contest').count()>=1
            target=page.locator('.contest-name[data-detail="cao-bang-public-toilet-2026"]')
            assert target.count()==1, page.locator('.contest-name').all_inner_texts()
            assert page.locator('.contest-name').first.get_attribute('data-detail')=='cao-bang-public-toilet-2026',page.locator('.contest-name').all_inner_texts()
            target.click()
            page.locator('#contestDialog[open]').wait_for()
            assert 'Cao Bằng' in page.locator('#detailTitle').inner_text() or 'Cao Bang' in page.locator('#detailTitle').inner_text()
            assert 'CHỜ BTC' in page.locator('#detailContent').inner_text()
            page.screenshot(path=out/f'{width}-detail.png')
            page.locator('#detailContent .bookmark').click()
            assert page.locator('#detailContent .bookmark').get_attribute('aria-pressed')=='true'
            page.keyboard.press('Escape')
            assert not page.locator('#contestDialog').is_visible()
            page.locator('#showSaved').click()
            assert page.locator('.contest').count()==1
            page.reload(wait_until='networkidle')
            page.locator('#showSaved').click()
            assert page.locator('.contest').count()==1
            page.locator('#backgroundToggle').click()
            assert page.locator('body').evaluate("(e)=>e.classList.contains('focus-mode')")
            page.locator('#backgroundToggle').click()
            page.locator('[data-view=calendar]').click()
            page.locator('#jumpYear').select_option('2027')
            page.locator('#jumpMonth').select_option('02')
            assert 'Tháng 02 / 2027' in page.locator('.monthtitle').inner_text()
            assert page.locator('.cal-chip').count()>0
            fees=page.locator('#calendarAgenda .deadline-item .contest-fee')
            assert fees.count()==page.locator('#calendarAgenda .deadline-item').count()
            assert fees.first.is_visible()
            assert 'Lệ phí: Miễn phí' in page.locator('#calendarAgenda').inner_text()
            assert 'Lệ phí: Có lệ phí' in page.locator('#calendarAgenda').inner_text()

            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), f'Calendar overflow {width}'
            assert page.locator('.cal-grid').bounding_box()['y']<height*0.65, 'calendar grid below useful fold'
            page.screenshot(path=out/f'{width}-calendar.png')
            page.locator('.cal-day.has').first.click()
            assert 'Ngày ' in page.locator('#calendarAgenda .section-heading').inner_text()
            page.locator('#monthAgenda').click()
            assert 'Mốc trong tháng' in page.locator('#calendarAgenda .section-heading').inner_text()
            page.locator('[data-view=sources]').click()
            assert page.locator('#source-queue').is_visible()
            assert page.get_by_text('FACEBOOK SOURCE RADAR',exact=False).count()>0
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), f'Sources overflow {width}'
            page.screenshot(path=out/f'{width}-sources.png')
            assert not errors,errors
            print(f'PASS {width}x{height}: background, IME, search, filters, detail, save/reload, focus, calendar, sources, no overflow/errors')
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait()
