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
    g.mouse.move(700,500); g.wait_for_timeout(3800); ok('the side slides in', g.locator('.avtp-rail--left').bounding_box()['width']<70); g.reload(); ok('and stays in', g.locator('.avtp-rail--left').bounding_box()['width']<70)
    g.keyboard.press('Alt+m'); g.wait_for_timeout(400); ok('hidden menus: none of it', not g.locator('.avtp-rail--left').is_visible())
    g=who(); g.goto(U+'/'); ok('front page: no side, big footer stays', not g.locator('.avtp-rail--left').count() and g.locator('.site-footer').count()==1)
    g.goto(U+'/wp-login.php'); ok('login page keeps its footer, no side', g.locator('.site-footer').count()==1 and g.locator('.avtp-rail').count()==0)
    g.goto(U+'/nothing-here/'); ok('404 works', g.locator('main h1').count()==1)
    g=who(w=390,h=800); g.goto(U+'/needs/'); g.wait_for_timeout(500); ok('phone: column under the page', g.locator('.frame-side').bounding_box()['y']>g.locator('.frame-main').bounding_box()['y']+100)
    g=who('anna'); g.goto(U+'/'); ok('members begin at the feed', g.url.endswith('/activity/'), g.url); g.goto(U+'/?welcome'); ok('the landing page is still there', g.locator('.hero').count()==1)
    H=lambda s: g.locator(s).bounding_box()
    sizes=[]
    for path in ('/peter/','/anna/','/groups/guitar-evenings/'):
        g.goto(U+path); g.wait_for_timeout(300); c=H('#header-cover-image'); sizes.append((round(c['width']),round(c['height']))); ok(path+' name is under the cover', H('.who-name h1')['y']>=c['y']+c['height']-1); ok(path+' one h1', g.locator('main h1').count()==1)
    ok('the same cover everywhere', len(set(sizes))==1, sizes)
    for path in ('/activity/','/members/','/needs/'):
        g.goto(U+path); m,r=H('.frame-main'),H('.avtp-rail--left'); ok(path+' no empty band at the menu', m['x']-64<=24, m)
    g.goto(U+'/members/'); g.wait_for_selector('.members-list>li'); f,l=H('.members-list>li >> nth=0'),H('.members-list'); ok('first person in the first place', abs(f['x']-l['x'])<3, (f,l))
    ok('faces are round', all(g.evaluate("[...document.querySelectorAll('.members-list img.avatar')].map(i=>Math.abs(i.offsetWidth-i.offsetHeight)<2)")))
    g.goto(U+'/activity/'); g.wait_for_selector('#whats-new'); g.wait_for_selector('.activity-item'); g.wait_for_timeout(1500); y=[H(x)['y'] for x in ('#whats-new','.feed-now','#activity-all','.activity-item >> nth=0')]; ok('feed: write, now, tabs, posts', y==sorted(y), y); ok('the filter is in the row of the tabs', abs(H('#activity-filter-by')['y']-H('#activity-all')['y'])<16, (H('#activity-filter-by'),H('#activity-all'))); g.click('#whats-new'); g.wait_for_timeout(500); a,c=H('#whats-new'),H('#whats-new-post-in'); ok('post field: a border, room around the words, the row begins under it', g.evaluate("(e=>parseFloat(e.borderLeftWidth)>=1&&parseFloat(e.paddingLeft)>=16)(getComputedStyle(document.querySelector('#whats-new')))") and abs(a['x']-c['x'])<2, (a,c))
    for w,h in ((1440,900),(390,844)):
        g=who('anna',w,h); g.goto(U+'/activity/'); g.wait_for_selector('#whats-new'); a=H('#whats-new'); g.evaluate("(f=>{f.insertAdjacentHTML('afterbegin','<div class=x></div><span>x</span><input type=hidden>');f.insertAdjacentHTML('beforeend','<p>y</p>');document.head.insertAdjacentHTML('beforeend','<style>#whats-new-form::before{content:\" \";display:table}</style>')})(document.querySelector('#whats-new-form'))"); b2=H('#whats-new'); ok(f'{w}: strangers in the post field do not move it', a['x']==b2['x'] and a['y']==b2['y'] and abs(a['width']-b2['width'])<1, (a,b2))
        g.click('#whats-new'); g.wait_for_timeout(500); o,c=H('#whats-new-options'),H('#whats-new'); ok(f'{w}: the buttons stay under it', o['y']>=c['y']+c['height'] and o['width']>250, (o,c))
    g=who('anna')
    v=who(); r=v.goto(U+'/activity/'); ok('visitors see where to write', 'Log in to write' in v.inner_text('.feed-login') and 'no-store' in r.headers.get('cache-control','') ); v.click('.feed-login'); v.wait_for_load_state('load'); v.fill('#user_login','anna'); v.fill('#user_pass','anna'); v.click('#wp-submit'); v.wait_for_load_state('load'); ok('after the login they are at the feed, with the field', v.url.endswith('/activity/') and v.locator('#whats-new').count()==1 and v.locator('.feed-login').count()==0, v.url)
    FAST="let v;Object.defineProperty(window,'astravitaWall',{get(){return v},set(x){if(x.idle)x.idle=2;v=x}})"
    for w,h,most in ((1440,900,3),(390,844,1)):
        g=who('anna',w,h); g.add_init_script(FAST); g.goto(U+'/members/'); g.wait_for_timeout(700); ok(f'{w}: no bubbles at first', g.locator('.wall-float').count()==0 and not g.locator('.wall-hide').is_visible())
        g.wait_for_timeout(8500); n=g.locator('.wall-float').count(); ok(f'{w}: bubbles when nobody moves', 1<=n<=most, n)
        for c in g.locator('.wall-float').all(): bb=c.bounding_box(); ok(f'{w}: a bubble is on the screen', bb['y']>50 and bb['y']+bb['height']<=h and bb['x']>=0 and bb['x']+bb['width']<=w, bb)
        g.mouse.move(w/2,200); g.mouse.move(w/2-60,160); g.keyboard.press('Shift'); g.wait_for_timeout(300)
        g.locator('.wall-hide').click(); g.wait_for_timeout(300); ok(f'{w}: Hide the cards', g.locator('.wall-float.is-in').count()==0); g.reload(); g.wait_for_timeout(5000); ok(f'{w}: stays hidden', g.locator('.wall-float').count()==0)
    g=who('anna'); g.add_init_script(FAST); g.goto(U+'/anna/messages/'); ok('no bubbles while writing messages', g.evaluate('!window.astravitaWall'))
print('bad',bad)
