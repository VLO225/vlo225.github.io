"""Puts the one line for video mode (?video=1) at the top of each 3D page. Safe to run again. Without ?video=1 the line only adds the "Make a video" button.
   python3 tools/add_video_mode.py <folder> [...]"""
import sys,re,hashlib,os
here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','interactives','video')
v=hashlib.sha256(b''.join(open(os.path.join(here,f),'rb').read() for f in('agent.js','video.js','button.js','mp4-muxer.js'))).hexdigest()[:8]
line='<script id="vmode">if(/[?&]video=1/.test(location.search))document.write(/[?&]vframe=1/.test(location.search)?\'<script src="../video/agent.js?v=%s"><\\/script>\':\'<script src="../video/video.js?v=%s"><\\/script><plaintext style="display:none">\');else document.write(\'<script src="../video/button.js?v=%s" defer><\\/script>\')</script>'%(v,v,v)
for d in sys.argv[1:]:
    p=os.path.join(d,'index.html'); s=open(p,encoding='utf-8',newline='').read()
    s=re.sub(r'<script id="vmode">.*?</script>(?=\n|<|)','',s,flags=re.S) if 'id="vmode"' not in s else re.sub(r'<script id="vmode">if.*?</script>(?=<(?!\\\\)|\n|$)','',s,count=1,flags=re.S)
    m=re.search(r'<head[^>]*>',s) or re.search(r'<title>',s) or re.search(r'<!doctype[^>]*>',s,re.I); i=m.end() if m.group().startswith('<head') or m.group()[1]=='!' else m.start()
    t=re.search(r'<title>.*?</title>',s,re.S); i=t.end() if t and s.find('<script')>t.end() else i
    s=s[:i]+line+s[i:]; open(p,'w',encoding='utf-8',newline='').write(s); print(d,'video',v,'at',i)
