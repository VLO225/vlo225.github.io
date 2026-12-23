"""Show @VLO225 in every view of a ship page, not only when the controls are hidden.

Safe to run twice. Run it last, after any other tool for that page.
Usage: python3 -I tools/add_handle.py interactives/<name>/index.html
"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf8',newline='').read()
if 'id="mark"' in s: sys.exit('already there: '+p)
css='''<style>#mark{position:fixed;right:370px;top:calc(17px + env(safe-area-inset-top));font-size:13px;line-height:1.3;color:rgba(255,255,255,.72);text-shadow:0 1px 5px rgba(0,0,0,.75);pointer-events:none;white-space:nowrap}
.bare #mark{display:none}
@media(max-width:1000px){#mark{font-size:12px}#mark i{display:none}}
@media(max-width:820px){#mark{right:10px;top:calc(14px + env(safe-area-inset-top))}}
@media(max-height:520px){#mark{top:10px}}
</style>'''
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
i=s.index('</style>')+8; s=s[:i]+css+s[i:]
r('<header id="top">','<div id="mark" aria-hidden="true">@VLO225<i style="font-style:normal"> · vlo225.github.io</i></div><header id="top">')
open(p,'w',encoding='utf8',newline='').write(s)
