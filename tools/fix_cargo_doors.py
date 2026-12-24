"""Make the upper cargo door of the six aircraft open up into the tail (air-defence-up-close).

As exported, the open door hangs down across the ramp and vehicles drive through it.
Safe to run twice. Usage: python3 -I tools/fix_cargo_doors.py interactives/air-defence-up-close/index.html
"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf8',newline='').read()
if 'cargoUp' in s: sys.exit('already fixed: '+p)
# Degrees the door swings above its closed position.
a='u.makeRotationAxis(Ui(c.ax),c.a*(1-v)*Math.PI/180)'
b='u.makeRotationAxis(Ui(c.ax),(c.a*(1-v)+(c.id==="turn2"&&cargoUp[r.name]?(c.a+cargoUp[r.name])*v:0))*Math.PI/180)'
i=s.find(a); assert i>0,'door code not found'
j=s.rfind('<script>',0,i)+8
s=s[:j]+'var cargoUp={c130:12,a400:12,c17:12,y9:12,y20:12,il76:12};'+s[j:i]+b+s[i+len(a):]
open(p,'w',encoding='utf8',newline='').write(s); print('cargo doors fixed')
