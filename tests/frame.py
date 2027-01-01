"""The frame of inner pages: every link once, nothing beside the point. Run against the test site."""
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8899'; bad=0
def ok(n,c,i=''):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',n,'' if c else i)
with sync_playwright() as p:
    b=p.chromium.launch()
    def who(u=None,w=1440,h=900):
        c=b.new_context(viewport={'width':w,'height':h}); c.add_init_script("localStorage.setItem('astravita-look-demo','1');localStorage.setItem('avs-intro','1')"); g=c.new_page()
        if u: g.goto(U+'/wp-login.php'); g.fill('#user_login',u); g.fill('#user_pass',u); g.click('#wp-submit'); g.wait_for_load_state('load')
        return g
    SEEN="""()=>{const m={};document.querySelectorAll('a[href]').forEach(a=>{const r=a.getBoundingClientRect();if(!a.checkVisibility({opacityProperty:true,visibilityProperty:true})||!r.width)return;const u=a.href.split('#')[0];(m[u]??=[]).push(a.textContent.trim().slice(0,20))});return Object.entries(m).filter(([u,t])=>t.length>1&&!u.includes('/members/')&&!u.includes('wp-admin')&&u!==location.href.split('#')[0]).map(([u,t])=>u.replace(location.origin,'')+' '+t.join('|'))}"""
    for u in (None,'anna'):
        g=who(u)
        for path in ('/theatre/','/voice/','/needs/','/activity/','/check/','/later/','/resolutions/','/hello-world/','/?s=anna'):
            g.goto(U+path); g.wait_for_timeout(700)
            ok(f'{u} {path} one frame, one h1, no big footer', g.evaluate("document.querySelectorAll('.frame').length===1&&document.querySelectorAll('main h1').length===1&&!document.querySelector('.site-footer')"))
            ok(f'{u} {path} no path of one step', g.locator('.trail li').count()!=1)
            ok(f'{u} {path} 1-3 places, not itself', 1<=g.locator('.frame-box').first.locator('a').count()<=3 and not any(path.strip('/') and a.endswith(path) for a in g.evaluate("[...document.querySelectorAll('.frame-side a')].map(a=>a.href)")))
            d=g.evaluate(SEEN); print('     twice:',d) if d else None
            ok(f'{u} {path} no overflow', g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    g=who(); g.goto(U+'/needs/'); ok('visitors: no grey WordPress bar', g.locator('#wpadminbar').count()==0); ok('visitors: places, no Today', g.locator('.avtp-rail--left').is_visible() and g.locator('#avtp-today').count()==0)
    g.locator('.avtp-rail--left .avtp-pin').click(); g.mouse.move(700,500); g.wait_for_timeout(400); ok('the side closes', g.locator('.avtp-rail--left').bounding_box()['width']<70); g.reload(); ok('and stays closed', g.locator('.avtp-rail--left').bounding_box()['width']<70)
    g.keyboard.press('Alt+m'); g.wait_for_timeout(400); ok('hidden menus: none of it', not g.locator('.avtp-rail--left').is_visible())
    g=who(); g.goto(U+'/'); ok('front page: no side, big footer stays', not g.locator('.avtp-rail--left').count() and g.locator('.site-footer').count()==1)
    g.goto(U+'/wp-login.php'); ok('login page keeps its footer, no side', g.locator('.site-footer').count()==1 and g.locator('.avtp-rail').count()==0)
    g.goto(U+'/nothing-here/'); ok('404 works', g.locator('main h1').count()==1)
    g=who(w=390,h=800); g.goto(U+'/needs/'); g.wait_for_timeout(500); ok('phone: column under the page', g.locator('.frame-side').bounding_box()['y']>g.locator('.frame-main').bounding_box()['y']+100)
print('bad',bad)
