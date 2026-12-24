"""Put a display missile beside launchers whose models have none (air-defence-up-close).

Static models on stands, outside shapes only. HQ-11, HQ-19 and HQ-29 are plain grey because no
clear pictures of the real missiles were found, only estimated sizes.
The shapes are in tools/display_missiles.js. Safe to run again after editing that file.
A launcher that gains its own `display_missile` part in Blender is left alone.
Usage: python3 -I tools/add_display_missiles.py interactives/air-defence-up-close/index.html
"""
import sys,re,os
p=sys.argv[1]; s=open(p,encoding='utf8',newline='').read()
js=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'display_missiles.js'),encoding='utf8').read()
assert '</script' not in js
a,b='/*display-missiles*/','/*end-display-missiles*/'
block=a+js+b
if a in s:
    s=s[:s.index(a)]+block+s[s.index(b)+len(b):]; print('updated')
else:
    m=re.search(r'let a=new (\w+);a\.setAttribute\("position",new (\w+)\(e,3\)\),a\.setIndex\(t\)',s); assert m,'geometry names not found'
    def r(x,y):
        global s
        assert x in s,x; s=s.replace(x,y,1)
    r('constructor(e){this.rig=e,this.root=','constructor(e){this.disp=dispMissiles(e,%s,%s),this.rig=e,this.root='%(m[1],m[2]))
    t='n[u.name]=h}});let o={root:new '; assert t in s
    s=s.replace(t,'n[u.name]=h}}),this.disp&&(n.display_missile={geometry:this.disp,matrixWorld:e.scene.matrixWorld.clone().identity()});let o={root:new ',1)
    i=s.rfind('<script>',0,s.index('dispMissiles(e,'))+8
    s=s[:i]+block+s[i:]; print('added')
# Page text, notes and sources (first run only).
def r(a,b,start=0,stop=None):
    global s
    i=s.find(a,start,stop); assert i>=0,a
    s=s[:i]+b+s[i+len(a):]
if 'laid out beside the launcher so its whole shape' not in s:
    r('laid out beside the launcher because the real ones stay sealed in their canisters. Outside shape only.','laid out beside the launcher so its whole shape can be seen. Outside shape only.')
    r('Launchers with sealed canisters have a missile on stands beside them.','Every missile launcher has a missile on stands beside it.')
    r('Markings and small fittings are approximate, and so are','We found no clear pictures of the HQ-11, HQ-19 and HQ-29 missiles outside their canisters, so theirs are plain grey shapes that show an estimated size only. Markings and small fittings are approximate, and so are')
    def note(i,old,new): a=s.index('{id:"%s"'%i); r(old,new,a,s.index('{id:"',a+5))
    i=s.index('{id:"hq11"'); j=s.index('{id:"',i+5); k=s.rindex('}',i,j)
    assert 'note:' not in s[i:j]
    s=s[:k]+',note:"No size is published for the missile, so the plain grey one beside the launcher borrows the size of the HQ-17 missile."'+s[k:]
    note('hq19','so the shape is our reading of parade photos."','so the shape is our reading of parade photos. The plain grey missile beside it shows only an estimated size, about 7 m by 0.5 m."')
    note('hq29','The shape is our reading of parade photos."','The shape is our reading of parade photos. The plain grey missile beside it shows only an estimated size, 10.5 m by 1.2 m, which SCMP quotes from a Chinese magazine. Other estimates are smaller."')
    i=s.index('{id:"hq29"'); a='"https://www.chinadaily.com.cn/a/202509/03/WS68b7a397a3108622abc9e9b5.html"]'
    r(a,a+',["SCMP","https://www.scmp.com/news/china/military/article/3332993/how-chinas-hq-29-mid-course-missile-interceptor-stacks-against-us-rivals"]',i)
    i=s.index('{id:"skyr"')
    r('src:[at("Skyranger_30")]}','src:[at("Skyranger_30"),["Rheinmetall","https://www.rheinmetall.com/en/media/news-watch/news/2024/02/2024-02-27-bundeswehr-ordered-skyranger-30-mobile-air-defence-system"]],note:"The missile beside it is a Stinger, which Germany first chose for it. A smaller anti-drone missile, DefendAir, is to follow."}',i)
open(p,'w',encoding='utf8',newline='').write(s)
