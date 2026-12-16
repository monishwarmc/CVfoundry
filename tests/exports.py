from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from tempfile import TemporaryDirectory
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import zipfile,subprocess
assert Path("out/index.html").exists(), "Build the static export first"
with TemporaryDirectory() as temp, ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory="out")) as server:
 folder=Path(temp)
 Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--enable-unsafe-swiftshader'])
  p=b.new_page(viewport={'width':1440,'height':940})
  p.set_default_timeout(60000)
  errors=[]
  p.on('pageerror',lambda e: print('ERROR',e))
  p.on('console',lambda e:print(e.text[:160]) if e.type=='error' else None)
  p.goto('http://127.0.0.1:%d/' % server.server_port + '',wait_until='networkidle')
  p.screenshot(path=folder/'home.jpg')
  def click(label):p.get_by_role("button",name=label,exact=True).first.click()
  def download(label,path):
   with p.expect_download(timeout=60000) as d:click(label)
   d.value.save_as(folder/path)
  click('Start my profile');click('Load example')
  p.locator('input[accept*="image/png"]').set_input_files('public/demo.png' if Path('public/demo.png').exists() else 'public/shots/6.jpg')
  p.locator('.avatar img').wait_for()
  p.get_by_label('Show on resume').check()
  p.wait_for_timeout(500);p.reload(wait_until='networkidle')
  click('Resumes');p.wait_for_timeout(400);p.screenshot(path=folder/'resview.jpg')
  for photo in (True,False):
   p.get_by_label('Show on resume').set_checked(photo)
   for i in range(24):
    btn=p.locator('.cards button').nth(i);btn.click()
    name=btn.inner_text().strip().split('\n')[-1].strip()+'-'+str(photo)
    download('Download PDF',name+'.pdf')
    download('DOCX',name+'.docx')
    doc=zipfile.ZipFile(folder/(name+'.docx'))
    assert ('AARAV SHAH' in doc.read('word/document.xml').decode().upper())
    assert any(t.startswith('word/media/') and not t.endswith('/') for t in doc.namelist())==photo
    assert 'AARAV SHAH' in subprocess.check_output(['pdftotext',folder/(name+'.pdf'),'-']).decode().upper()
    assert (len(subprocess.check_output(['pdfimages','-list',folder/(name+'.pdf')]).splitlines())>2)==photo
    print('PASS DOC',name)
 with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--no-sandbox','--enable-unsafe-swiftshader'])
  p=b.new_page(viewport={'width':1330,'height':850},reduced_motion='reduce')
  p.set_default_timeout(60000)
  p.on('pageerror',lambda e: print('ERROR',e))
  p.goto('http://127.0.0.1:%d/' % server.server_port + '',wait_until='networkidle')
  def click(label):p.get_by_role("button",name=label,exact=True).first.click()
  click('Start my profile');click('Load example')
  assert p.locator("input[type=file]:visible").count()==0
  assert 'ATS check' not in p.locator('body').inner_text()
  p.locator('input[accept*="image/png"]').set_input_files('public/demo.png')
  p.locator('.avatar img').wait_for()
  click('Dark mode');p.screenshot(path=folder/'dark.jpg'); click('Portfolios')
  for dim in ['2D · 20','3D · 12']:
   click(dim)
   for i in range(20 if dim.startswith('2') else 12):
    btn=p.locator('.tiles button').nth(i);btn.click()
    name=btn.inner_text().strip().replace(' ','')
    frame=p.frame_locator('iframe').first
    frame.locator('header').wait_for(state='attached')
    if dim.startswith('3'):
     frame.locator('html.immersed').wait_for(state='attached')
     if frame.locator('#sectionPicker').is_visible():frame.locator('#sectionPicker').select_option('1')
     elif i<4:frame.locator('#chapters button').nth(1).click()
     else:frame.locator('#next').click();frame.locator('.project-focus').last.click();assert frame.locator('.project-focus').last.get_attribute('aria-pressed')=='true'
     assert 'Projects' in frame.locator('#live').text_content()
    click('Download website')
    with p.expect_download(timeout=60000) as d:click('Download ZIP')
    d.value.save_as(folder/(name+'.zip'));click('Close')
    site=zipfile.ZipFile(folder/(name+'.zip'))
    assert site.testzip()==None
    assert 'data:image/jpeg' in site.read('index.html').decode()
    site.extractall(folder/name)
    print('PASS SITE',name)
  p.close()
  b.close()
 server.shutdown()
