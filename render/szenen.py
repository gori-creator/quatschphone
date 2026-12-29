"""Hintergründe. 36 Leinwand-Pixel = 1 Einheit; Höhe v = z*cos(e) + y*sin(e)."""
from bau import *
def V(name, h=20, e=12, **k): return S(name, -5, 0, 5, h, 720, e, **{**dict(samples=28, opaque=True), **k})
def wand(y, c, z0=-2, **k): box(0, y+.25, z0+15, 60, .5, 30, c, 0, **{**dict(rough=.85, coat=0, sss=0), **k})
def boden(c, y1, y0=-12, **k): box(0, (y0+y1)/2, -.25, 60, y1-y0, .5, c, 0, **{**dict(rough=.6), **k})
def dielen(cols, y1, z=0, w=1.4, y0=-4):
    R = random.Random(3); n = int(12/w)+2
    for i in range(n): box(-6+i*w, (y0+y1)/2, z-.15, w-.04, y1-y0, .3, R.choice(cols), .04, bump=.35, bs=3, rough=.45)
def bild(x, y, z, w, h, c, r='#d9a441'): box(x, y, z, w, .16, h, r, .06); box(x, y-.08, z, w-.3, .1, h-.3, c, .02)
def fenster(x, y, z, w, h, sky='#6db9ea', r='#ffffff'):
    box(x, y, z, w, .2, h, r, .06); box(x, y-.1, z, w-.35, .06, h-.35, sky, .02, emis=.12, coat=0); wolke(x-.1*w, y-.12, z+.12*h, .22*w/2, '#ffffff'); ball(x+.1*w, y-.02, z-.42*h, .32*w, '#86c66b', s=(1.2, .12, .5), coat=0); box(x, y-.16, z, .1, .1, h-.3, r, .02); box(x, y-.16, z+.05*h, w-.3, .1, .1, r, .02); box(x, y-.3, z-h/2-.08, w+.4, .6, .16, r, .05)
def topf(x, y, z, s=1, c='#d9663c', b='#3f9a4d'):
    cyl(x, y, z+.35*s, .3*s, .7*s, c, .42*s); R = random.Random(int(x*9))
    for i in range(9): a = i*.7; tube([(x, y, z+.6*s), (x+cos(a)*.3*s, y+sin(a)*.2*s, z+1.2*s), (x+cos(a)*.75*s, y+sin(a)*.4*s, z+(1.3+R.uniform(-.3, .4))*s)], .07*s, b, .03*s)
def kacheln(y, z0, n, m, cs, fuge, w=1.25, h=.9):
    wand(y, fuge); R = random.Random(5)
    for j in range(m):
        for i in range(n): box(-6.2+i*w+(j % 2)*w/2, y, z0+j*h, w-.08, .16, h-.08, R.choice(cs), .05, coat=1, rough=.15)
@V('sz_kueche', 20, 20)
def _():
    dielen(['#c8894f', '#bd7d45', '#d29860'], 9.75, w=1.5); kacheln(9.75, .5, 11, 24, ['#fff3dc', '#ffeccd', '#fff7e8'], '#d9b98f'); box(0, 9.5, .15, 12, .5, .5, '#8f4a35', .08)
    fenster(-2.7, 9.6, 5.6, 2.9, 3.2); box(2.5, 9.2, 4.6, 4.2, .9, .16, '#8a5230', .04, bump=.4)
    for x, c in ((1.0, '#d5402f'), (2.0, '#7fa84a'), (3.0, '#ffc93d')): cyl(x, 9.1, 5.15, .34, .85, c, coat=1); cyl(x, 9.1, 5.65, .36, .16, '#8a5230')
    topf(4.0, 9.1, 4.7, .8); tube([(.4, 9.3, 8.6), (4.6, 9.3, 8.6)], .06, '#6e7685', metal=.8, bez=False)
    for x, r in ((1.2, .55), (2.6, .7), (4.0, .5)): tube([(x, 9.2, 8.6), (x, 9.2, 7.6)], .05, '#24212e', bez=False); cyl(x, 9.1, 7.4-r, r, .18, '#c96f3a', rot=(90, 0, 0), metal=.85, rough=.25)
@V('sz_laden', 20, 12)
def _():
    dielen(['#a9673a', '#b97645', '#9c5c33'], 8, w=1.3); wand(8, '#f2b99b'); [box(x, 7.95, 10, .55, .1, 24, '#eeab8a', 0, rough=.9, coat=0) for x in range(-6, 7)]; box(0, 7.8, .5, 14, .3, 1, '#fff0dc', .06)
    bild(-2.9, 7.8, 6.5, 2.4, 2.8, '#6fc0b0'); ball(-2.9, 7.7, 6.2, .6, '#ffd97a', s=(1.2, .1, .8)); bild(2.8, 7.8, 7.3, 2.6, 1.9, '#c8402f'); topf(-4.2, 6.5, 0, 1.6); 
    for i in range(9): x = -5+i*1.25; poly([(-.45, 0), (.45, 0), (0, -.85)], .05, ['#e4432f', '#ffcf2e', '#4aa59a'][i % 3], x, 7.6, 10.6+abs(i-4)*.12, b=.01, coat=0)
@V('sz_strasse', 20, 11, skycol='#a6dcfb')
def _():
    verlauf(70, [(0, '#e4f6ff'), (1, '#6fc0f2')], b=22, a=6); boden('#6a7280', 9, bump=.4, bs=20); box(0, 9.6, .12, 60, 1.2, .3, '#d9d3cc', .06)
    for i in range(6): box(-5+i*2.1, 5.2, .02, 1.2, .3, .05, '#ffffff', .01)
    huegel(-20, 20, 10.2, 60, lambda x, y: .1+(y-10)*.1*(1+.5*sin(x*.35+y*.08)), '#7cc05f'); gras(-6, 6, 10.3, 14, 7000, .4, ['#8bd06b', '#65ad50', '#79bf5e'], lambda x, y: .1+(y-10)*.1*(1+.5*sin(x*.35+y*.08)))
    for x, y, s in ((-4.3, 12.5, 1.5), (-2.2, 22, 1.7), (1.2, 27, 1.9), (-5, 30, 2.4), (4.5, 24, 2)): baum(x, y, .1+(y-10)*.1, s, '#4aa355' if y < 20 else '#6bb96a')
    [blume(x, 10.6, .2, c, 1.5) for x, c in ((-3, '#ff8fc7'), (-1.4, '#ffffff'), (.4, '#ffcf2e'), (1.6, '#ff8fc7'))]
@S('sz_teich', -5, 0, 5, 13.4, 720, 10, samples=28, opaque=True, skycol='#7fd0ee', sun=2.2)
def _():
    verlauf(30, [(0, '#0d5b8c'), (.55, '#1b86ba'), (1, '#4fc0e0')], b=13, a=0); huegel(-8, 8, -4, 28, lambda x, y: .25*sin(x*1.3+y*.4)+.12*sin(y*2)+max(0, y-8)*.06, '#e6c98f', bs=9); R = random.Random(9)
    for i in range(16): x = R.choice([-1, 1])*R.uniform(2.2, 5.2); y = R.uniform(2, 14); ball(x, y, .2, R.uniform(.35, 1), R.choice(['#6f8796', '#5b7383', '#88a0ab']), s=(1.2, 1, .7), bump=1, bs=2, rough=.9, coat=0)
    for x, y, h, c in ((-4.4, 5, 5, '#1f9a68'), (-3.8, 6, 3.6, '#2bb57c'), (-4.8, 7, 6.4, '#17845a'), (4.4, 5, 4.6, '#2bb57c'), (4.9, 7, 6, '#1f9a68'), (3.8, 7, 3, '#17845a')): tube([(x, y, 0), (x+.4, y, h*.35), (x-.3, y, h*.7), (x+.2, y, h)], .17, c, .04, coat=.6)
    for x, y, c in ((-2.6, 4, '#ff5f8f'), (2.8, 5, '#ff9a3d'), (3.4, 3.4, '#b06fe0')): [tube([(x, y, 0), (x+a*.5, y, b*.5), (x+a, y, b)], .14, c, .09) for a, b in ((-.6, .9), (-.2, 1.3), (.25, 1.1), (.65, 1))]
    ball(.6, 3.2, .3, .5, '#ffcf9a', s=(1.3, .8, .6)); [cyl(cos(a)*.35-1.0, 2.6+sin(a)*.3, .25, .2, .12, '#ff6b4a') for a in [i*1.257 for i in range(5)]]
@S('sz_ufer', -5, 0, 5, 3.12, 720, 8, samples=28, opaque=True, skycol='#bfe8fb')
def _():
    verlauf(60, [(0, '#fdf3d2'), (1, '#8fd2f3')], b=10, a=5); huegel(-20, 20, 1, 50, lambda x, y: -.2+(y)*.035*(1.6+sin(x*.5)+.5*sin(x*1.1+2)), '#7cc05f'); gras(-6, 6, 1, 9, 6000, .35, ['#8bd06b', '#65ad50'], lambda x, y: -.2+(y)*.035*(1.6+sin(x*.5)+.5*sin(x*1.1+2)))
    [baum(x, y, 0, s, c) for x, y, s, c in ((-4.2, 8, .75, '#3f9a4d'), (3.2, 12, .7, '#58ad5e'), (4.4, 9, .9, '#3f9a4d'))]
    for i in range(14): x = 3.4+i*.12; tube([(x, .6, -.2), (x+.05, .6, .9+(i % 4)*.2)], .025, '#4b8a3e'); ball(x+.05, .6, .95+(i % 4)*.2, .06, '#7a4a2c', s=(1, 1, 2.4))
def stadt(n):
    k = '#ffd257'; huegel(-9, 9, -6, 16, lambda x, y: .06*sin(x*2+y)+(-.4 if y > 14 else 0), '#66b152', bs=6); gras(-6, 6, -1, 15.4, 9000, .3, ['#7cc863', '#55a34a', '#6bb95a'])
    for x, h, c, w in ((-3.05, 1.35, '#ffe3b5', 1.2), (-1.53, 1.85, '#ffc2a8', 1.2), (.14, 1.45, '#cfe6ff', 1.2), (1.44, 2.0, '#ffe3b5', 1.2)):
        y = 15; box(x, y, h/2, w, 1.4, h, c, .05, bump=.2); poly([(-.8, 0), (.8, 0), (0, .85)], 1.7, '#c5432e', x, y, h-.02, b=.05); box(x+.4, y, h+.7, .2, .25, .6, '#8f4a35', .03); box(x, y-.73, .3, .32, .06, .62, '#6b3f22', .03)
        for q in (-.35, .35): box(x+q, y-.73, h-.42, .32, .06, .36, k if n else '#8fc4e6', .02, emis=5 if n else 0, coat=1, rough=.1); box(x+q, y-.74, h-.63, .4, .1, .05, '#ffffff', .01)
    for x, y, s, c in ((-4.4, 15, 1.0, '#3f9a4d'), (3.1, 15, 1.15, '#3f9a4d'), (4.35, 14.6, .85, '#58ad5e')): baum(x, y, 0, s, c)
    [box(-4.6+i*.36, 13.9, .2, .1, .06, .42, '#ffffff', .02) for i in range(5)]
S('sz_stadt', -5, 0, 5, 7, 720, 13.4, samples=32)(lambda: stadt(0)); S('sz_stadtn', -5, 0, 5, 7, 720, 13.4, samples=32, sun=.35, sky=.35, skycol='#6f7fd0')(lambda: stadt(1))
@V('sz_bank', 20, 8)
def _():
    wand(6, '#3f7a5e'); boden('#6b4028', 6); box(0, 5.8, 1.6, 14, .25, 3.6, '#7a4a2c', .05, bump=.3); [box(x, 5.62, 1.7, 1.7, .1, 2.6, '#8a5735', .06, bump=.3) for x in (-4, -2, 0, 2, 4)]; box(0, 5.7, 3.45, 14, .4, .2, '#94603b', .05)
    bild(-3.1, 5.8, 6.2, 2.2, 2.7, '#e8d7b0'); mensch((-3.1, 5.72, 6.5), (-3.1, 5.8, 6), (-3.1, 5.8, 5.4), [], [], '#3b2f55', haar='#cccccc', r=.42, m='neutral')
    cyl(3.0, 5.7, 5.9, 1.45, .4, '#9aa6b5', rot=(90, 0, 0), metal=.85, rough=.3); cyl(3.0, 5.5, 5.9, 1.15, .3, '#b9c3cf', rot=(90, 0, 0), metal=.85, rough=.3); [cyl(3+cos(a)*1.28, 5.42, 5.9+sin(a)*1.28, .08, .1, '#e3b94a', rot=(90, 0, 0), metal=.8) for a in [i*pi/6 for i in range(12)]]; [tube([(3-cos(a)*.7, 5.25, 5.9-sin(a)*.7), (3+cos(a)*.7, 5.25, 5.9+sin(a)*.7)], .06, '#e3b94a', metal=.8, bez=False) for a in (0, pi/3, 2*pi/3)]; topf(4.4, 4.5, 0, 1.5)
@V('sz_schlucht', 20, 8, skycol='#bfe6fb')
def _():
    verlauf(90, [(0, '#fdeccb'), (.5, '#bfe6fb'), (1, '#6fbdf0')], b=26, a=8)
    for y, h, c, sd in ((70, 15, '#a9c4e0', 1), (52, 12, '#8fb3c9', 5), (36, 8.6, '#79b58f', 9), (24, 5.6, '#66ad62', 13)): huegel(-24, 24, y-6, y+6, lambda x, yy, h=h, y=y, sd=sd: h*(.62+.2*sin(x*.32+sd)+.13*sin(x*.8+sd*2)+.05*sin(x*2.1+sd))*max(0, 1-((yy-y)/6)**2)**.5-1, c, bs=1.5, bump=.6)
    R = random.Random(4); [baum(x, 19+R.uniform(-1, 1), 2.2+R.uniform(0, .8), R.uniform(.7, 1.1), R.choice(['#3f9a4d', '#58ad5e', '#4a9f52'])) for x in (-5, -3.8, -2.6, -1.2, .3, 1.5, 2.9, 4.1, 5.2)]
@V('sz_weide', 20, 38, sun=2.3)
def _():
    f = lambda x, y: .16*sin(x*.9+y*.3)+.12*sin(y*.7); huegel(-8, 8, -4, 36, f, '#5fa84c', bs=5); gras(-6, 6, -2, 34, 42000, .5, ['#7cc863', '#5fae4e', '#8fd373', '#6cba59'], f, .045); R = random.Random(8)
    for _ in range(46): x, y = R.uniform(-5, 5), R.uniform(0, 32); blume(x, y, f(x, y)+.25, R.choice(['#ffffff', '#ffd6ea', '#ffe066', '#ffffff']), 1.4)
    for _ in range(7): x, y = R.uniform(-5, 5), R.uniform(2, 31); ball(x, y, f(x, y)+.1, R.uniform(.18, .34), '#a7adb3', s=(1.3, 1, .7), bump=1, rough=.9, coat=0)
@V('sz_theke', 20, 18)
def _():
    box(0, 1.8, -.2, 60, 11.6, .4, '#fff2ec', .1, coat=1, rough=.2); kacheln(7.5, .4, 11, 22, ['#ffc4d6', '#ffb6cd', '#ffd3e0'], '#f3f0f2'); box(-2.9, 7.1, 6.3, 3.4, .9, .16, '#ffffff', .05)
    for x, c in ((-4, '#7fd3c8'), (-3, '#ffcf57'), (-2, '#ff7a9e')): lathe([(0, 0), (.3, 0), (.4, .7), (.34, .7), (.28, .1), (0, .1)], c, x, 7, 6.4, coat=1)
    fenster(3, 7.3, 7, 2.7, 3.2, '#ffc98a'); topf(4.2, 5.5, 0, 1.1, '#7fd3c8')
@S('sz_rasen', 0, 0, 10, 20, 720, 90, samples=24, opaque=True)
def _():
    q = 2/3
    for j in range(30):
        for i in range(15): box((i+.5)*q, 20-(j+.5)*q, -.1, q, q, .2, '#a9d468' if (i+j) % 2 else '#97c758', .035, rough=.9, coat=0, bump=.7, bs=14)
    R = random.Random(3); [ball(R.uniform(0, 10), R.uniform(0, 20), .02, .035, R.choice(['#ffffff', '#ffe066']), coat=0) for _ in range(70)]
@V('sz_kinder', 20, 8)
def _():
    wand(6, '#5a3d8c'); boden('#8a5cb8', 6); R = random.Random(2); [ball(R.uniform(-5, 5), 5.9, R.uniform(2, 20), R.uniform(.05, .13), '#ffe9a8', emis=2) for _ in range(60)]; tube([(-5.5, 5.6, 16), (-2.5, 5.6, 14.6), (0, 5.6, 15.4), (2.5, 5.6, 14.6), (5.5, 5.6, 16)], .04, '#ffffff')
@S('brettsz', 0, 0, 8, 8, 800, 90, samples=32, opaque=True)
def _(): [box(i+.5, j+.5, -.1, 1, 1, .2, '#a9683c' if (i+j) % 2 == 0 else '#f1d6a4', .045, coat=1, rough=.25, bump=.25, bs=4) for i in range(8) for j in range(8)]
@V('sz_schach', 20, 30)
def _(): dielen(['#5e3a2a', '#6b4431', '#543324'], 40, w=1.9)
@V('sz_buero', 20, 14)
def _():
    dielen(['#cfa579', '#c69a6c', '#d8b188'], 17.2, w=1.6); wand(17.2, '#5fb8b0'); box(0, 17, .3, 60, .3, .6, '#eaf7f4', .05); fenster(3.0, 17, 12.6, 3, 2.6); box(-4.3, 15.8, 1.6, 1.9, 1.8, 3.2, '#8a98a8', .08, metal=.4); [box(-4.3, 14.85, z, 1.6, .1, .8, '#a3b0be', .04, metal=.4) for z in (.6, 1.6, 2.6)]; topf(4.3, 15.5, 0, 1.7); bild(-3.3, 17, 12.6, 2.4, 1.8, '#ffffff', '#33454f'); tube([(-4.2, 16.8, 12.1), (-3.6, 16.8, 12.6), (-3.2, 16.8, 12.3), (-2.5, 16.8, 13.1)], .05, '#e4432f', bez=False)
@S('sz_meer', -5, 0, 5, 10, 720, 9, samples=28, opaque=True, skycol='#7fc8f0', sun=2.2)
def _():
    verlauf(30, [(0, '#134f94'), (.6, '#2a86c8'), (1, '#62c3ea')], b=11, a=0); huegel(-8, 8, -4, 28, lambda x, y: .2*sin(x*1.1+y*.5)+.1*sin(y*2.2)+max(0, y-8)*.05, '#ecd29c', bs=9)
    [ball(x, y, .3, r, c, s=(1.3, 1, .75), bump=1, bs=2, rough=.9, coat=0) for x, y, r, c in ((-4.3, 9, 1.3, '#5b7d99'), (4.4, 8, 1.5, '#5b7d99'), (3, 11, 1, '#6f93ad'), (-2.6, 12, .9, '#6f93ad'))]
    box(3.2, 6, .4, 1.5, 1, .7, '#8a5230', .05, bump=.4); cyl(3.2, 6, .75, .5, 1.5, '#9c6038', rot=(0, 90, 0), bump=.4); box(3.2, 5.45, .7, .3, .1, .35, '#e3b94a', .03, metal=.8)
@V('sz_fenster', 20, 14)
def _(): dielen(['#c08552', '#b57a48', '#cb925f'], 6.5, w=1.7); wand(6.5, '#ffdfae'); fenster(0, 6.3, 8.3, 8.4, 11, '#74bfee', '#fff8ea'); [box(q*4.9, 5.9, 9, 1.2, .5, 14, '#e8836b', .25, bump=.5, bs=1, rough=.9, coat=0) for q in (-1, 1)]; topf(-3.9, 4.6, 0, 1.2)
@V('sz_wohn', 20, 11)
def _():
    dielen(['#a9673a', '#b97645', '#9c5c33'], 7.9, w=1.3); wand(7.9, '#ffc2da'); box(0, 7.75, .35, 14, .25, .7, '#fff0f5', .05); ball(0, 3.2, .02, 4.4, '#ffe3a8', s=(1, .5, .02), coat=0, rough=.95)
    cyl(4.2, 6.5, .1, .5, .15, '#d9a441', metal=.8); tube([(4.2, 6.5, 0), (4.2, 6.5, 4.6)], .06, '#d9a441', metal=.8, bez=False); lathe([(.9, 0), (.55, 1.1), (.5, 1.1), (.86, 0)], '#fff0c4', 4.2, 6.5, 4.4, emis=.9); bild(-4.0, 7.7, 5.6, 1.5, 1.9, '#6fc0b0'); topf(-4.4, 6.3, 0, 1.4)
@S('heim', -16, 0, 16, 20, 1920, 13, samples=36, opaque=True, skycol='#ffd9d2')
def _():
    verlauf(110, [(0, '#ffe9ae'), (.5, '#ffb9a6'), (1, '#f58bb0')], b=34, a=14, x0=-90, x1=90); f = lambda x, y: 1.1*sin(x*.17+y*.05)+.7*sin(x*.33+1+y*.09)+y*.07+(max(0, y-30)*.045)
    huegel(-30, 30, -6, 70, f, '#5fae4e', 160, 110, bs=2); gras(-19, 19, -3, 26, 60000, .55, ['#7cc863', '#57a448', '#8fd373', '#6cba59'], f, .05); R = random.Random(6)
    for x, y, s, c in ((-13, 17, 3, '#3f9a4d'), (-9.5, 30, 2.6, '#58ad5e'), (12.5, 24, 3, '#4aa355'), (15, 15, 3.2, '#3f9a4d'), (8, 42, 2.6, '#7cc06f'), (-4, 48, 2.8, '#7cc06f'), (3, 52, 2.6, '#86c878'), (-15, 44, 3, '#6bb96a')): baum(x, y, f(x, y)-.2, s, c)
    for i in range(16): x = 5.5+i*.75; y = 9-i*.12; box(x, y, f(x, y)+.55, .2, .14, 1.4, '#fff3dc', .05)
    for h in (.45, .95): tube([(5.2+i*1.5, 8.9-i*.24, f(5.2+i*1.5, 8.9-i*.24)+h) for i in range(8)], .07, '#fff3dc')
    for _ in range(150): x, y = R.uniform(-16, 16), R.uniform(-1, 20); blume(x, y, f(x, y)+.2, R.choice(['#ffffff', '#ff8fc7', '#ffe066', '#ffffff', '#ff7d6b']), R.uniform(1.4, 2.2))
    x, y = -6.5, 36; z = f(x, y); box(x, y, z+1.1, 3, 2, 2.4, '#fff0d2', .08); poly([(-2, 0), (2, 0), (0, 1.8)], 2.6, '#c5432e', x, y, z+2.2, b=.08); box(x, y-1.05, z+.7, .7, .1, 1.4, '#7a4a2c', .03); [box(x+q, y-1.05, z+1.4, .6, .1, .6, '#ffe28a', .02, emis=1.2) for q in (-.95, .95)]
@S('wand', -5, 0, 5, 21.6, 780, 10, samples=28, opaque=True, sun=1.1, sky=.5, skycol='#8fd6d6')
def _():
    verlauf(90, [(0, '#3fa39a'), (.5, '#17706f'), (1, '#0b4247')], b=30, a=6); ball(3.0, 60, 27, 1.7, '#fff3cf', emis=.9); R = random.Random(3); [ball(R.uniform(-5, 5), 80, R.uniform(18, 38), R.uniform(.04, .09), '#ffffff', emis=2) for _ in range(50)]
    for y, h, c, sd in ((60, 9, '#2c8a83', 1), (42, 6.4, '#1f7772', 5), (26, 4.4, '#176560', 9), (13, 2.6, '#0f524e', 13)): huegel(-14, 14, y-7, y+7, lambda x, yy, h=h, y=y, sd=sd: h*(.6+.25*sin(x*.4+sd)+.12*sin(x*.9+sd*2))*max(0, 1-((yy-y)/7)**2)**.5-.5, c, bs=2)
    [baum(x, y, z, s, '#0f5a52') for x, y, z, s in ((-3.9, 9, .6, 1.2), (4.2, 10, .8, 1.4), (-2.6, 22, 2.4, 1), (2.4, 23, 2.6, 1))]
