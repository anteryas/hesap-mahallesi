import base64,subprocess,time,sys
from playwright.sync_api import sync_playwright as P
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd='/home/claude/render',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
names=sys.argv[1:] or 'kedi manav bakkal firin pastane saat bank lamba saksi ucurtma kusevi simitci'.split()
try:
  with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':768,'height':768});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://localhost:8765/render.html');g.wait_for_function('window.ready',timeout=60000)
    import os;os.makedirs('out',exist_ok=True)
    for n in names:
      t=time.time();d=g.evaluate(f"go('{n}')")
      open(f'out/{n}.png','wb').write(base64.b64decode(d.split(',')[1]));print(n,round(time.time()-t,1))
finally: srv.kill()
