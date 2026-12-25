"""Family-tree pages: stop the ship buttons jumping when you point at or tap one.

Pointing at a ship swaps the panel's heading and text, and a different length used to push the
buttons away from the pointer, so clicks missed. This keeps that text block at one height.
Safe to run twice. Usage: python3 -I tools/fix_tree_jump.py interactives/<name>/index.html
"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf8',newline='').read()
if 'steadyTree' in s: sys.exit('already there: '+p)
js='''<script>(function steadyTree(){const P=document.getElementById("panel"),h=P.querySelector("h2"),p=document.getElementById("p");let T=0;const f=()=>{p.style.minHeight="";if(!P.querySelector(".fk"))return;const L=e=>parseFloat(getComputedStyle(e).lineHeight);T=Math.max(T,h.offsetHeight+p.offsetHeight,Math.ceil(L(h)+4*L(p)));p.style.minHeight=T-h.offsetHeight+"px"};new MutationObserver(f).observe(P,{childList:true,characterData:true,subtree:true});addEventListener("resize",()=>{T=0;f()})})()</script>
'''
a='<script src="app.js'; assert s.count(a)==1 and 'id="p"' in s
open(p,'w',encoding='utf8',newline='').write(s.replace(a,js+a))
