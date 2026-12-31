/* The Italian Navy in 3D: copy link, detailed comparison, sailing range map, hull outlines. By @VLO225
   Works on top of app.js through window.fr. inside.js adds the views inside the ships. */
(() => {
  const X = (window.FRX = { on: 0, parts: [], cam: () => false, step() {}, pre() {}, stop() {}, free() {}, tags: () => false, hash: () => "", panel: () => null, cmp: () => null });
  const $ = (s) => document.querySelector(s), START = window.HASH0 ?? location.hash; // app.js shortens the address before this file loads

  // ---------------------------------------------------------------- facts for the detailed comparison
  const ROWS = [["aa", "Against aircraft"], ["st", "Against ships and land"], ["gu", "Guns"], ["as", "Against submarines"], ["ra", "Radar"], ["so", "Sonar"], ["ai", "Aircraft"], ["bo", "Boats and cargo"], ["ti", "Time at sea"]];
  const F = "https://www.seaforces.org/marint/Italian-Navy/", MM = "https://www.marina.difesa.it/noi-siamo-la-marina/";
  const S = {
    cav: ["Italian Navy, Cavour", MM + "pilastro-operativo/mezzi/forze-navali/Pagine/Cavour.aspx"], tri: ["Naval News, Trieste", "https://www.navalnews.com/naval-news/2024/12/italys-new-trieste-lhd-technical-overview"], trr: ["EDR Magazine, Trieste", "https://www.edrmagazine.eu/fincantieri-delivers-its-trieste-landing-helicopter-dock-to-the-italian-navy"],
    frm: ["Italian Navy, FREMM", MM + "pilastro-logistico/log_amm/marinalles/Pagine/FREMM.aspx"], frn: ["Naval News, the newest FREMMs", "https://www.navalnews.com/naval-news/2025/05/in-details-the-italian-navys-new-asw-enhanced-bergamini-class-fremm"], dor: ["Wikipedia, Andrea Doria", "https://en.wikipedia.org/wiki/Italian_destroyer_Andrea_Doria"],
    ppa: ["Seaforces, Thaon di Revel class", F + "Patrol-Vessel/Thaon-di-Revel-class.htm"], ddx: ["Naval News, DDX", "https://www.navalnews.com/features/2026/11/italy-next-generation-ddg-ddx-combat-system-details"], ddf: ["Fincantieri, DDX contract", "https://www.fincantieri.com/en/newsroom/press-releases/2026/orizzonte-sistemi-navali-signs-3-7-billion-contract-for-two-ddw-destroyers-for-the-italian-navy"],
    tod: ["Italian Navy, Todaro class", MM + "pilastro-operativo/mezzi/sottomarini/Pagine/ClasseTodaro.aspx"], vul: ["Fincantieri, Vulcano class", "https://www.fincantieri.com/en/business/products/naval-vessels/logistic-and-replenishment-ships/vulcano-class"],
  };
  const TS = "Teseo missiles", MUH = "MU90 torpedoes, helicopter";
  const FIT = {
    cavour: { aa: "32 Aster 15", gu: "Two 76 mm, three 25 mm", ra: "EMPAR to guide the Aster, RAN-40L for long range", ai: "About 20 aircraft on board: F-35B, AW101, SH-90", bo: "The hangar can take 24 heavy tanks or 100 light vehicles instead. Hospital with 32 beds", s: ["cav"] },
    trieste: { gu: "Three 76 mm, three 25 mm", ra: "Four fixed panels, and a turning Kronos Power Shield for long range", ai: "Up to about 20: F-35B and helicopters, nine places on deck", bo: "Dock for four landing craft, garage for heavy vehicles, full hospital", ti: "30 days", s: ["tri", "trr"] },
    san_giorgio: { ra: "SPS-702", ai: "Three helicopters", bo: "Dock at the stern, small landing craft on the side" },
    san_giusto: { gu: "One 76 mm", ai: "Three helicopters", bo: "Dock at the stern, small landing craft on the side" },
    lxd: { gu: "Four 30 mm in this design", ra: "Fixed panels in one mast", ai: "Two hangars and a long flight deck", bo: "Dock at the stern" },
    ddx: { aa: "Aster 15 and Aster 30, 80 launch cells in all", st: "Sixteen Teseo Mk2/E", gu: "Three 76 mm, 30 mm guns", as: MUH, ra: "New S-band radar with four fixed panels, X-band panels above", ai: "Two helicopters or drones", s: ["ddx", "ddf"] },
    doria: { aa: "48 cells for Aster 15 and Aster 30", st: "Eight " + TS, gu: "Three 76 mm", as: MUH, ra: "EMPAR, S1850M for long range", so: "UMS 4110 in the hull", ai: "One AW101 or SH-90", s: ["dor"] },
    fremm_gp: { aa: "16 cells for Aster 15 and Aster 30", st: "Eight " + TS + ", guided 127 mm shells", gu: "One 127 mm, one 76 mm, 25 mm guns", as: MUH, ra: "Kronos Grand Naval", so: "UMS 4110 in the hull", ai: "Two helicopters", ti: "45 days", s: ["frm", "frn"] },
    fremm_asw: { aa: "16 cells for Aster 15 and Aster 30", st: "Teseo missiles", gu: "Two 76 mm, 25 mm guns", as: "Milas missiles that carry a torpedo, MU90, helicopters", ra: "Kronos Grand Naval", so: "UMS 4110 in the hull, CAPTAS-4 on a long cable", ai: "Two helicopters", ti: "45 days", s: ["frm", "frn"] },
    bersagliere: { aa: "16 cells, Aster 30 Block 1NT planned", st: "Teseo Mk2/E", gu: "Two 76 mm, two 30 mm", as: MUH, ra: "Fixed panels in a new mast", ai: "Two helicopters or drones" },
    ppa_light: { aa: "Only the guns until the refit", gu: "One 127 mm, one 76 mm", ra: "Dual Band Radar, X-band only for now", ai: "One AW101 or two SH-90", ti: "30 days", s: ["ppa"] },
    ppa_full: { aa: "16 cells for Aster 15 and Aster 30", st: "Eight " + TS, gu: "One 127 mm, one 76 mm", as: MUH, ra: "Dual Band Radar, C-band and X-band panels", so: "ATAS on a long cable", ai: "One AW101 or two SH-90", ti: "30 days", s: ["ppa"] },
    mmpc: { aa: "Launch cells, number and missile not published", gu: "One 76 mm", ra: "One radar in a dome", ai: "One helicopter" },
    comandanti: { gu: "One 76 mm, two 25 mm", ra: "RAN-30X", ai: "One helicopter" }, sirio: { gu: "Two 25 mm", ra: "RAN-30X", ai: "One helicopter", bo: "Fast boats for boarding" }, cassiopea: { gu: "One 76 mm, two 25 mm", ai: "One helicopter", ti: "35 days" },
    ppx: { gu: "One 76 mm, two 30 mm", ai: "One SH-90 and a drone", bo: "Fast boats in closed bays", ti: "20 days" }, esploratore: { gu: "One 25 mm" }, cabrini: { gu: "12.7 mm gun, fired from inside", bo: "A boat over the stern, room for commandos" },
    todaro: { st: "Torpedoes from six tubes", as: "Black Shark and A184 torpedoes from six tubes", so: "DBQS-40: at the bow, along the sides and on a cable", s: ["tod"] }, nfs: { st: "Torpedoes from six tubes", as: "Black Shark Advanced torpedoes from six tubes" }, sauro: { st: "Torpedoes from six tubes", as: "A184 torpedoes from six tubes" },
    vulcano: { ra: "RAN-21S", ai: "Two helicopters", bo: "Up to 15,500 t of fuel, water, food and spares", ti: "30 days", s: ["vul"] }, etna: { ai: "One helicopter", bo: "Fuel, ammunition and spares, two supply stations on each side" },
    gaeta: { gu: "One 20 mm", bo: "Two underwater robots and divers" }, cngc: { gu: "Four 12.7 mm", ai: "Small drones", bo: "Drone boats and underwater robots" },
    anteo: { ai: "One helicopter", bo: "Rescue submarine SRV-300, for 12 people at a time" }, olterra: { ai: "Flight deck for a helicopter", bo: "Rescue craft, pool through the hull, 100 t crane" },
    horizon_fr: { aa: "32 Aster 30, 16 Aster 15", st: "Eight Exocet", gu: "Two 76 mm", as: MUH, ra: "EMPAR, S1850M for long range", so: "UMS 4110 in the hull", ai: "One NH90" },
    aquitaine: { aa: "16 Aster 15", st: "Eight Exocet, 16 MdCN cruise missiles", gu: "One 76 mm, two 20 mm", as: MUH, ra: "Herakles", so: "UMS 4110 in the hull, CAPTAS-4 on a long cable", ai: "One NH90" },
  };

  // ---------------------------------------------------------------- sailing range, sea miles at a published speed
  // taken from the range in each ship's facts; where the page gives two figures, the lower one
  const NM = {}, NUC = new Set();
  const facts = () => { for (const d of Object.values(fr.data)) if (d.rg && !/_sails$/.test(d.id)) NM[d.id] = [d.rg, +(/ at (\d+) kn/.exec(d.range)?.[1] || 0)]; };
  const Bi = { Taranto: ["Taranto", 17.1, 40.3], "La Spezia": ["La Spezia", 9.8, 44], Brindisi: ["Brindisi", 18.05, 40.7], Augusta: ["Augusta, Sicily", 15.35, 37.2], Messina: ["Messina, Sicily", 15.6, 38.1], Cagliari: ["Cagliari, Sardinia", 9.1, 39.1], "Sharm el-Sheikh": ["Sharm el-Sheikh, peacekeeping force", 34.3, 27.75], Djibouti: ["Djibouti, Italian support base", 43.2, 11.65] };
  // sea routes on a half-degree grid, the same code as on the page "After NFR-90"
  const vt = 720, ir = 360, ms = 1e9, ga = Math.PI / 180, R3=[[[-6.7,36],[-5.6,35.95],[-4.2,36.1]],[[25.5,39.7],[26.3,40.1],[27.2,40.6],[28.7,40.8],[29.1,41.2],[29.5,41.8]],[[32.3,31.8],[32.5,30.6],[32.6,29.9],[33.2,28.8],[34.2,27.4]],[[42.4,14.2],[43.3,12.6],[44.3,12]],[[55.2,26],[56.4,26.5],[57,25.3]],[[-79.9,9.8],[-79.7,9.1],[-79.4,8.4]],[[95.5,6],[98.5,4.5],[100.5,2.9],[102.3,1.9],[103.8,1.1],[104.8,1.3]],[[104.8,1.3],[106.5,-2],[106,-4.6],[105.7,-6],[104.8,-6.8]],[[115.7,-7.6],[115.8,-8.8],[115.6,-9.6]],[[10.8,58],[11.2,56.6],[11,55.6],[11.4,54.5],[13,54.6]],[[12.6,56.3],[12.8,55.4],[13,54.9]],[[1,50.6],[1.6,51.1],[2.4,51.7]],[[128.9,34],[129.6,34.9],[130.6,35.9]],[[140,41.3],[140.7,41.5],[141.6,41.5]],[[-60.4,45.6],[-59.8,47.4],[-61,48.4]],[[142,-10.6],[143.4,-10.4]],[[121,20],[121.6,21.4]],[[139.8,34.8],[139.6,34.2]],[[15.4,38],[15.8,38.4]],[[-5.4,54],[-5.4,55.4],[-7,55.8]]],Kn=[1.340264,-.081106,893e-6,.003796],zf=Math.sqrt(3)/2,Lv=(i,e)=>{let t=Math.asin(zf*Math.sin(e)),n=t*t,s=n**3;return[i*Math.cos(t)/(zf*(Kn[0]+3*Kn[1]*n+s*(7*Kn[2]+9*Kn[3]*n))),t*(Kn[0]+Kn[1]*n+s*(Kn[2]+Kn[3]*n))]},kv=i=>{let e=i;for(let r=0;r<9;r++){let a=e*e,o=a**3;e-=(e*(Kn[0]+Kn[1]*a+o*(Kn[2]+Kn[3]*a))-i)/(Kn[0]+3*Kn[1]*a+o*(7*Kn[2]+9*Kn[3]*a))}let t=e*e,n=t**3,s=Math.sin(e)/zf;return Math.abs(s)>1?null:[Math.asin(s)/ga,zf*(Kn[0]+3*Kn[1]*t+n*(7*Kn[2]+9*Kn[3]*t))/Math.cos(e)/ga]},vg=i=>((i+540)%360+360)%360-180,
    Nf=class{constructor(e){let t=(r,a)=>{let o=document.createElement("canvas");o.width=r,o.height=a;let l=o.getContext("2d",{willReadFrequently:!0}),c=r/360;l.beginPath();for(let d of e){let f=d[0],g=d[1];l.moveTo((f/20+180)*c,(90-g/20)*c);for(let v=2;v<d.length;v+=2)f+=d[v],g+=d[v+1],l.lineTo((f/20+180)*c,(90-g/20)*c);l.closePath()}l.fill("evenodd");let h=l.getImageData(0,0,r,a).data,u=new Uint8Array(r*a);for(let d=0;d<u.length;d++)u[d]=h[d*4+3];return u};this.fine=t(4320,2160);let n=t(vt*2,ir*2),s=this.shut=new Uint8Array(vt*ir);for(let r=0;r<ir;r++)for(let a=0;a<vt;a++){let o=r*2*vt*2+a*2,l=n[o]+n[o+1]+n[o+vt*2]+n[o+vt*2+1],c=90-(r+.5)/2,h=(a+.5)/2-180;s[r*vt+a]=l>470||c>74||c<-68||c>66.5&&(h>55||h<-60)?1:0}for(let r of R3)for(let a=1;a<r.length;a++)for(let o=0;o<=24;o++){let l=r[a-1],c=r[a],h=o/24;s[this.cell(l[0]+(c[0]-l[0])*h,l[1]+(c[1]-l[1])*h)]=0}this.k={}}cell(e,t){return Math.min(ir-1,Math.max(0,Math.floor((90-t)*2)))*vt+(Math.floor((vg(e)+180)*2)%vt+vt)%vt}near(e,t){let n=this.cell(e,t),s=n/vt|0,r=n%vt,a=null,o=1e9;for(let l=-6;l<=6;l++)for(let c=-6;c<=6;c++){let h=s+l;if(h<0||h>=ir)continue;let u=h*vt+(r+c+vt)%vt;!this.shut[u]&&c*c+l*l<o&&(o=c*c+l*l,a=u)}return a}from(e,t){let n=this.near(e,t);if(n==null)return!1;let s=this.shut,r=new Float32Array(vt*ir).fill(ms),a=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1],[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]],o=Array.from({length:ir},(d,f)=>a.map(([g,v])=>{let b=(90-(f+.5)/2)*ga,p=(90-(f+v+.5)/2)*ga,y=Math.sin((p-b)/2)**2+Math.cos(b)*Math.cos(p)*Math.sin(g*.25*ga)**2;return 2*Math.asin(Math.sqrt(Math.max(y,0)))/ga*60})),l=[],c=12,h=(d,f)=>(l[f/c|0]??=[]).push(d);r[n]=0,h(n,0);let u=new Uint8Array(vt*ir);for(let d=0;d<l.length;d++){let f=l[d];if(f){for(let g=0;g<f.length;g++){let v=f[g];if(u[v]||r[v]>=(d+1)*c)continue;let b=v/vt|0,p=v%vt,y=r[v];for(let m=0;m<16;m++){let[x,S]=a[m],w=b+S;if(w<0||w>=ir)continue;let E=w*vt+(p+x+vt)%vt;if(s[E])continue;if(m>7){let _=(b+Math.trunc(S/2))*vt+(p+Math.trunc(x/2)+vt)%vt,A=(b+Math.sign(S))*vt+(p+Math.sign(x)+vt)%vt;if(s[_]||s[A])continue}else if(m>3&&s[b*vt+(p+x+vt)%vt]&&s[w*vt+p])continue;let I=y+o[b][m];I<r[E]-.001&&(r[E]=I,h(E,I))}}l[d]=null}}for(let d=0;d<3;d++){let f=r.slice();for(let g=1;g<ir-1;g++)for(let v=0;v<vt;v++){let b=g*vt+v;if(r[b]<ms)continue;let p=ms;for(let[y,m]of a.slice(0,8)){let x=r[(g+m)*vt+(v+y+vt)%vt];x<p&&(p=x)}p<ms&&(f[b]=p+32)}r.set(f)}return this.D=r,this.port=[e,t],!0}draw(e,t,n,s,r){let a=Math.round(n.w*s),o=Math.round(n.h*s);e.width=a,e.height=o,Object.assign(e.style,{left:n.x+"px",top:n.y+"px",width:n.w+"px",height:n.h+"px"});let l=e.getContext("2d"),c=l.createImageData(a,o),h=c.data,u=this.port[0],d=Math.max(a/5.45,Math.min(o/2.7,a/2.9)),f=Lv(0,8*ga)[1],g=this.D,v=new Float32Array(a*o).fill(ms*2),b=new Uint8Array(a*o);Object.assign(this,{sc:d,yc:f,w:a,h:o,dpr:s});for(let N=0;N<o;N++){let Y=kv(f-(N-o/2)/d);if(!Y)continue;let[k,H]=Y;if(Math.abs(k)>89.7)continue;let W=Math.min(ir-1.001,Math.max(0,(90-k)*2-.5)),Z=W|0,re=W-Z,$=Math.min(2158.9,Math.max(0,(90-k)*12-.5)),pe=$|0,ye=$-pe;for(let de=0;de<a;de++){let ke=(de-a/2)/d*H;if(ke<-180||ke>180)continue;let Xe=(u+ke+900)%360,_e=Xe*2-.5+vt,le=_e|0,Pe=_e-le,Re=le%vt,Ie=(le+1)%vt,et=N*a+de,fe=g[Z*vt+Re],Ae=g[Z*vt+Ie],X=g[(Z+1)*vt+Re],B=g[(Z+1)*vt+Ie];v[et]=fe<ms&&Ae<ms&&X<ms&&B<ms?(fe*(1-Pe)+Ae*Pe)*(1-re)+(X*(1-Pe)+B*Pe)*re:Math.min(fe,Ae,X,B);let L=Xe*12-.5+4320,C=L|0,R=L-C,G=C%4320,q=(C+1)%4320,ae=this.fine;b[et]=(ae[pe*4320+G]*(1-R)+ae[pe*4320+q]*R)*(1-ye)+(ae[(pe+1)*4320+G]*(1-R)+ae[(pe+1)*4320+q]*R)*ye}}let p=t.map(N=>({...N,c:N.tone.match(/\w\w/g).map(Y=>parseInt(Y,16)),at:[]})).sort((N,Y)=>Y.nm-N.nm),y=1.1*s;for(let N=0;N<o;N++)for(let Y=0;Y<a;Y++){let k=N*a+Y,H=v[k],W=k*4;if(H>ms*1.5){h[W+3]=0;continue}let Z=16,re=42,$=58;if(H<ms){let de=v[k+1]??H,ke=v[k+a]??H,Xe=Math.max(.5,Math.hypot(de<ms?de-H:0,ke<ms?ke-H:0));for(let _e=0;_e<p.length;_e++){let le=p[_e];H<le.nm&&(Z+=(le.c[0]-Z)*.085,re+=(le.c[1]-re)*.085,$+=(le.c[2]-$)*.085)}for(let _e=0;_e<p.length;_e++){let le=p[_e],Pe=Math.abs(H-le.nm)/Xe;if(Pe<y+1&&Xe<60/s*3){let Re=Math.min(1,y+1-Pe);Z+=(le.c[0]-Z)*Re,re+=(le.c[1]-re)*Re,$+=(le.c[2]-$)*Re,Pe<1&&b[k]<20&&(Y+N*7)%5===0&&le.at.push(Y,N)}}}let pe=b[k]/255;pe>0&&(Z+=(74-Z)*pe,re+=(88-re)*pe,$+=(92-$)*pe);let ye=Math.abs((b[k+1]??b[k])-b[k])+Math.abs((b[k+a]??b[k])-b[k]);if(ye>30){let de=Math.min(.55,ye/420);Z+=(168-Z)*de,re+=(186-re)*de,$+=(190-$)*de}h[W]=Z,h[W+1]=re,h[W+2]=$,h[W+3]=255}l.putImageData(c,0,0),l.lineWidth=s*.6,l.strokeStyle="rgba(190,215,225,.13)";let m=(N,Y)=>{let k=vg(N-u),H=Lv(k*ga,Y*ga);return[a/2+H[0]*d,o/2-(H[1]-f)*d]};this.P=m;for(let N=-180;N<=180;N+=30){l.beginPath();for(let Y=-85;Y<=85;Y+=5)l.lineTo(...m(u+Math.max(-179.9,Math.min(179.9,N)),Y));l.stroke()}for(let N=-60;N<=60;N+=30){l.beginPath();for(let Y=-179.9;Y<=180;Y+=9.99)l.lineTo(...m(u+Y,N));l.stroke()}let x=(N,Y)=>`${N} ${Y*s}px Barlow,system-ui,sans-serif`,S=[],w=(N,Y,k,H)=>S.some(W=>N<W[2]&&N+k>W[0]&&Y<W[3]&&Y+H>W[1]),E=n.w<600;l.textBaseline="middle";let I=(N,Y,k,H,W)=>{l.font=x(600,W?14:13);let Z=l.measureText(N).width+12*s,re=(W?22:20)*s;l.fillStyle="rgba(13,26,34,.88)",l.fillRect(Y,k,Z,re),l.fillStyle=H,l.fillRect(Y,k+re-2*s,Z,2*s),l.fillStyle="#f0f4f6",l.fillText(N,Y+6*s,k+re/2-.5*s),S.push([Y-4*s,k-3*s,Y+Z+4*s,k+re+3*s])},_=m(...this.port);l.font=x(600,14);let A=l.measureText(r).width+12*s;I(r,Math.min(a-A-4,Math.max(4,_[0]-A/2)),Math.max(4,_[1]-32*s),"#ffd27a",1),S.push([_[0]-9*s,_[1]-9*s,_[0]+9*s,_[1]+9*s]);for(let N in Bi){let[Y,k]=m(Bi[N][1],Bi[N][2]);S.push([Y-5*s,k-5*s,Y+5*s,k+5*s])}p.forEach((N,Y)=>{let k=N.label;l.font=x(600,13);let H=l.measureText(k).width+12*s,W=20*s,Z=null,re=-1,$=Math.max(2,2*Math.floor(N.at.length/2/160));for(let pe=0;pe<N.at.length;pe+=$){let ye=N.at[pe],de=N.at[pe+1],ke=ye-H/2,Xe=de-W/2;if(ke<4||Xe<4||ke+H>a-4||Xe+W>o-4||w(ke,Xe,H,W))continue;let _e=b[(de|0)*a+Math.max(0,ye-H/2|0)]+b[(de|0)*a+Math.min(a-1,ye+H/2|0)],le=Math.min(...S.map(Pe=>Math.hypot((Pe[0]+Pe[2])/2-ye,(Pe[1]+Pe[3])/2-de)),260*s)-_e*.12*s;le>re&&(re=le,Z=[ke,Xe])}Z&&I(k,...Z,N.tone)}),l.font=x(500,12);for(let N in Bi){let[Y,k,H]=Bi[N],[W,Z]=m(k,H);if(W<0||Z<0||W>a||Z>o||Y===r)continue;l.fillStyle="rgba(240,244,246,.8)",l.beginPath(),l.arc(W,Z,2.4*s,0,7),l.fill();let re=l.measureText(Y).width;!E&&!w(W+6*s,Z-7*s,re,14*s)&&W+re+8*s<a&&(l.fillText(Y,W+6*s,Z),S.push([W,Z-7*s,W+re+8*s,Z+7*s]))}l.fillStyle="#ffd27a",l.beginPath(),l.arc(_[0],_[1],5*s,0,7),l.fill(),l.strokeStyle="#12212a",l.lineWidth=1.5*s,l.stroke()}pick(e,t){let n=e*this.dpr,s=t*this.dpr;for(let o in Bi){let l=this.P(Bi[o][1],Bi[o][2]);if(Math.hypot(l[0]-n,l[1]-s)<13*this.dpr)return o}let r=kv(this.yc-(s-this.h/2)/this.sc);if(!r)return null;let a=(n-this.w/2)/this.sc*r[1];return Math.abs(a)>180?null:[vg(this.port[0]+a),r[0]]}};

  const TONE = ["#f2b134", "#58b4f0", "#ef7d63", "#7fd08a"];
  const map = { on: 0, port: "Taranto", at: null, two: 0, pick: [], R: null, slot: {} };
  const num = (n) => n.toLocaleString("en-GB");
  const wait = (t) => { const w = $("#wait"); w.hidden = !t; if (t) $("#wait b").textContent = t; };
  function el(...a) { return window.fr.me(...a); }
  const label = (id) => { const d = fr.data[id], [n, v] = NM[id]; return `${d.n}, ${num(map.two ? Math.round(n / 2) : n)} nmi${v ? ` at ${v} kn` : ""}`; };
  function toggle(id) {
    const i = map.pick.indexOf(id);
    if (i >= 0) { map.pick.splice(i, 1); delete map.slot[id]; }
    else { if (map.pick.length >= 4) { fr.toast("Four ships at most. Take one off first."); return; } map.pick.push(id); map.slot[id] = [0, 1, 2, 3].find((s) => !Object.values(map.slot).includes(s)); }
    drawMap();
  }
  function shell() {
    let m = $("#rmap"); if (m) return m;
    const st = document.createElement("style"); st.textContent = `#rmap{position:fixed;inset:0;z-index:12;background:#0c1c26;display:grid;grid-template-rows:auto 1fr auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}#rmap .bar{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:10px 14px;background:#122536;border-bottom:1px solid var(--line)}#rmap h2{font-size:20px;margin:0 8px 0 0;font-weight:600}#rmap select,.fx select{font:inherit;color:var(--ink);background:#1d3247;border:1px solid var(--line);border-radius:6px;min-height:38px;padding:4px 8px;max-width:100%}#rmap .bar button{border:1px solid var(--line)}#rmap .sp{flex:1}#rmap .box{position:relative;overflow:hidden}#rmap canvas{position:absolute;cursor:crosshair;touch-action:manipulation}#rmap .foot{padding:8px 14px 10px;background:#122536;border-top:1px solid var(--line);max-height:38vh;overflow:auto}#rmap .foot p{margin:6px 0 0;color:var(--dim);font-size:13.5px;max-width:110ch}#rmap .chs{display:flex;flex-wrap:wrap;gap:4px}#rmap .chs button{border:1px solid var(--line);min-height:34px;padding:3px 9px;font-size:14px}#rmap .chs button[aria-pressed=true]{background:var(--c);color:#101c28;border-color:var(--c)}
.fx{border-top:1px solid var(--line);padding-top:2px;margin:0 0 14px}.fx .acts{margin:0 0 8px}.fx .acts>button{border-color:var(--line);color:var(--ink);font-weight:500}.fx .acts>button[aria-pressed=true]{color:#1a2230;font-weight:600}.fx p{margin:0 0 8px!important}.fx label{display:grid;gap:4px;color:var(--dim);font-size:13.5px;margin-bottom:8px}.fx label select{color:var(--ink);font-size:15px}.fx .gh{color:#8fdcff}
.det p{margin:0 0 5px!important}.det b{display:block;font-weight:600}.det h3{margin-top:14px!important}.det .src{color:var(--dim);font-size:13.5px;margin-top:12px!important}
@media(max-width:820px){#top button{padding-left:8px;padding-right:8px;font-size:14px}#png .wd{display:none}#rmap .bar{padding:8px 10px}#rmap h2{font-size:17px}#rmap .foot{padding:8px 10px}#rmap .chs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#rmap .chs button{white-space:nowrap;flex:none}#rmap .foot p{font-size:12.5px}}`;
    document.head.append(st); m = el("div", { id: "rmap", hidden: true }); m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Sailing range map"); document.body.append(m); return m;
  }
  let job = 0;
  async function openMap(ids, port) {
    facts(); const m = shell(); map.on = 1; if (port && Bi[port]) { map.port = port; map.at = null; }
    const want = (ids || fr.st.sel).filter((i) => NM[i]).slice(0, 4);
    if (want.length || !map.pick.length) { map.pick = []; map.slot = {}; (want.length ? want : ["vulcano", "doria", "comandanti"]).forEach((i, k) => { map.pick.push(i); map.slot[i] = k; }); }
    if (!map.R) {
      wait("Working out the sea routes"); await new Promise((r) => setTimeout(r, 40));
      try { map.R = new Nf(JSON.parse(new TextDecoder().decode(await fr.bytes("geo/land.json")))); } catch (e) { console.error(e); wait(); map.on = 0; fr.toast("The map could not be loaded. Check the connection and try again."); return; }
      wait();
    }
    if (!map.on) return; m.hidden = false; drawMap(1); m.querySelector("button")?.focus({ preventScroll: true });
  }
  function closeMap() { map.on = 0; const m = $("#rmap"); if (m) m.hidden = true; fr.hash(); }
  function drawMap(re) {
    const m = shell(), D = fr.st, nuc = D.sel.filter((i) => NUC.has(i)), none = D.sel.filter((i) => !NM[i] && !NUC.has(i));
    const sel = el("select", { ariaLabel: "Start from" }, Object.keys(Bi).map((k) => el("option", { value: k, textContent: Bi[k][0], selected: !map.at && k === map.port })), map.at ? el("option", { value: "", textContent: "The point you picked", selected: true }) : null);
    sel.onchange = () => { if (sel.value) { map.port = sel.value; map.at = null; drawMap(1); } };
    const box = m.querySelector(".box") || el("div", { className: "box" }), y = m.querySelector(".chs")?.scrollLeft || 0;
    const names = (a) => a.map((i) => fr.data[i].n).join(" and ");
    m.replaceChildren(
      el("div", { className: "bar" }, el("h2", { textContent: "How far they sail" }), sel, fr.dt("There and back", () => { map.two = !map.two; drawMap(); }, { pressed: !!map.two }), el("span", { className: "sp" }), fr.dt("Copy link", copy), fr.dt("Close map", closeMap)), box,
      el("div", { className: "foot" }, el("div", { className: "chs" }, Object.keys(NM).map((i) => { const b = fr.dt(fr.data[i].n, () => toggle(i), { pressed: map.pick.includes(i) }); if (map.pick.includes(i)) b.style.setProperty("--c", TONE[map.slot[i]]); return b; })),
        el("p", { textContent: "How far each ship gets on one load of fuel, at the speed in its label. Shortest way by sea around land, with the Suez and Panama canals open and Arctic ice left out. Good to a few percent. Click the map to start anywhere." }),
        nuc.length || none.length ? el("p", { textContent: [nuc.length ? `${names(nuc)}: nuclear power, so food sets the limit and there is no line.` : "", none.length ? `${names(none)}: no published range.` : ""].filter(Boolean).join(" ") }) : null));
    m.querySelector(".chs").scrollLeft = y;
    const r = box.getBoundingClientRect(), cv = box.querySelector("canvas") || el("canvas"); if (!cv.parentNode) box.append(cv);
    const go = ++job, at = map.at || [Bi[map.port][1], Bi[map.port][2]];
    if (re || !map.R.D) { if (!map.R.from(...at)) { map.at = null; fr.toast("Pick a point at sea."); if (map.R.from(Bi[map.port][1], Bi[map.port][2])); } }
    if (go !== job) return;
    const items = map.pick.map((i) => ({ nm: NM[i][0] / (map.two ? 2 : 1), tone: TONE[map.slot[i]], label: label(i) }));
    map.R.draw(cv, items, { x: 0, y: 0, w: Math.round(r.width), h: Math.round(r.height) }, Math.min(devicePixelRatio || 1, r.width < 700 ? 2 : 1.5), map.at ? "Start here" : Bi[map.port][0]);
    cv.onclick = (e) => { const b = cv.getBoundingClientRect(), p = map.R.pick(e.clientX - b.x, e.clientY - b.y); if (!p) return; if (typeof p === "string") { map.port = p; map.at = null; } else map.at = p; drawMap(1); };
    cv.setAttribute("role", "img"); cv.setAttribute("aria-label", items.map((i) => i.label).join("; ")); fr.hash();
  }
  addEventListener("resize", () => { if (map.on) { clearTimeout(map.t); map.t = setTimeout(() => drawMap(), 150); } });
  addEventListener("keydown", (e) => { if (map.on && e.key === "Escape") { e.stopImmediatePropagation(); closeMap(); } }, true);

  // ---------------------------------------------------------------- one hull as a glowing outline over another
  const PAIR = { cavour: ["trieste"], trieste: ["cavour", "san_giorgio"], san_giorgio: ["trieste", "lxd"], san_giusto: ["lxd"], lxd: ["san_giorgio"], ddx: ["doria", "fremm_gp"], doria: ["ddx", "horizon_fr"], fremm_gp: ["doria", "aquitaine"], fremm_asw: ["fremm_gp", "aquitaine"], bersagliere: ["fremm_gp"], ppa_light: ["fremm_gp", "ppx"], ppa_full: ["fremm_gp"], mmpc: ["comandanti"], comandanti: ["ppx"], sirio: ["ppx"], cassiopea: ["ppx"], ppx: ["comandanti", "cassiopea"], esploratore: ["cabrini"], cabrini: ["esploratore"], todaro: ["nfs", "sauro"], nfs: ["todaro"], sauro: ["todaro"], vulcano: ["etna", "cavour"], etna: ["vulcano"], gaeta: ["cngc"], cngc: ["gaeta"], elettra: ["ags"], ags: ["elettra"], tritone: ["anteo"], anteo: ["olterra"], olterra: ["anteo"], magnaghi: ["quirinale"], quirinale: ["magnaghi"], vespucci: ["doria"], horizon_fr: ["doria"], aquitaine: ["fremm_gp"] };
  const gh = { id: null, g: null, s: null, k: 0, t: 0, al: 0, cache: new Map(), no: 0 };
  function ghostOf(id, gl) {
    const T = fr.T, mk = (pass) => new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, depthFunc: pass ? T.GreaterDepth : T.LessEqualDepth, uniforms: { c: { value: new T.Color("#6fd0ff") }, k: { value: 0 }, f: { value: pass }, uClip: fr.U.uClip },
      vertexShader: "out vec3 n,p;out float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;vec4 q=viewMatrix*w;p=-q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}",
      fragmentShader: "precision highp float;in vec3 n,p;in float y;out vec4 o;uniform vec3 c;uniform float k,f,uClip;void main(){if(y<uClip)discard;float e=1.-abs(dot(normalize(n),normalize(p)));e=pow(e,1.6);float s=.5+.5*smoothstep(.35,.5,abs(fract(y*1.25)-.5)*2.);float a=f>.5?.06+.62*e:(.20+.75*e)*s;o=vec4(c*(.75+.9*e),a*k);}" });
    const front = mk(0), back = mk(1), depth = new T.MeshBasicMaterial({ colorWrite: false, transparent: true }), g = new T.Group();
    gl.scene.updateMatrixWorld(true);
    gl.scene.traverse((u) => { if (!u.isMesh || /Rail|Net|Whip|Mark|Lid|Rig/.test(u.name)) return; [[back, 40], [depth, 41], [front, 42]].forEach(([f, o]) => { const v = new T.Mesh(u.geometry, f); v.matrixAutoUpdate = false; v.matrix.copy(u.matrixWorld); v.renderOrder = o; v.frustumCulled = false; v.raycast = () => {}; g.add(v); }); });
    g.userData = { front, back }; return g;
  }
  function offGhost(quiet) { gh.no++; gh.g?.removeFromParent(); gh.g = gh.s = gh.id = null; gh.k = 0; if (!quiet) { fr.ui(); fr.hash(); } }
  async function ghost(id) {
    if (!id) { offGhost(); return; }
    const n = ++gh.no, s = fr.by[fr.st.id]; X.stop(1); wait("Loading " + fr.data[id].n);
    try {
      let g = gh.cache.get(id); if (!g) { g = ghostOf(id, await fr.glb(`ships/${id}.glb`)); gh.cache.set(id, g); }
      wait(); if (n !== gh.no || fr.by[fr.st.id] !== s || fr.st.view !== "ship") return;
      gh.g?.removeFromParent(); Object.assign(gh, { id, g, s, k: 0 }); place(); s.root.add(g);
      for (const [k, v] of gh.cache) if (gh.cache.size > 2 && k !== id) { gh.cache.delete(k); v.children.forEach((c) => c.geometry.dispose()); }
      fr.goTo(fr.goal()); fr.ui(); fr.hash();
    } catch (e) { console.error(e); wait(); if (n === gh.no) fr.toast("That outline could not be loaded. Check the connection and try again."); }
  }
  const place = () => { const a = gh.s.L - fr.data[gh.id].L; gh.g.position.x = gh.al < 0 ? 0 : gh.al > 0 ? a : a / 2; };
  function ghostText(a, b) {
    const dl = Math.round((b.L - a.L) * 10) / 10, dt = b.t && a.t ? b.t / a.t : 0;
    const len = Math.abs(dl) < 0.5 ? "They are about equally long." : `${b.n} is ${Math.abs(dl)} m ${dl > 0 ? "longer" : "shorter"}.`;
    const w = !dt ? "" : dt > 1.95 ? ` It weighs ${dt.toFixed(1)} times as much.` : dt < 0.52 ? ` It weighs ${Math.round(dt * 100)}% as much.` : Math.abs(dt - 1) < 0.02 ? " Both weigh about the same." : ` It is ${num(Math.round(Math.abs(b.t - a.t) / 10) * 10)} t ${dt > 1 ? "heavier" : "lighter"}.`;
    return len + w;
  }
  X.parts.push({
    order: 2,
    panel(s, d) {
      const o = el("select", {}, el("option", { value: "", textContent: "No outline" }), Object.values(fr.data).filter((e) => e.id !== d.id && !/_sails$/.test(e.id)).map((e) => el("option", { value: e.id, textContent: `${e.n}, ${e.L} m`, selected: gh.id === e.id }))); o.onchange = () => ghost(o.value);
      return el("div", { className: "fx" }, el("h3", { textContent: "Hull over hull" }),
        gh.id ? el("p", {}, el("span", { className: "gh", textContent: "The glowing shape is " + fr.data[gh.id].n }), ` at the same scale and waterline. ${ghostText(d, fr.data[gh.id])}`) : null,
        el("div", { className: "acts" }, (PAIR[d.id] || []).map((i) => fr.dt(fr.data[i].n, () => ghost(gh.id === i ? null : i), { pressed: gh.id === i }))), el("label", {}, "Or pick any ship", o),
        gh.id ? el("div", { className: "acts" }, [["Middle", 0], ["Stern", -1], ["Bow", 1]].map(([n, v]) => fr.dt("Line up " + n.toLowerCase(), () => { gh.al = v; place(); fr.ui(); }, { pressed: gh.al === v })), fr.dt("Remove outline", () => ghost(null))) : null,
        el("h3", { textContent: "How far it sails" }), el("div", { className: "acts" }, fr.dt("Open the range map", () => openMap())));
    },
    step(dt) { if (!gh.g) return; if (fr.st.view !== "ship" || fr.by[fr.st.id] !== gh.s) { offGhost(1); return; } gh.k += (1 - gh.k) * (1 - Math.exp(-dt * 2.5)); gh.t += dt; const u = gh.k * (0.92 + 0.08 * Math.sin(gh.t * 2.2)); gh.g.userData.front.uniforms.k.value = gh.g.userData.back.uniforms.k.value = u; },
    hash: () => (gh.id && fr.st.view === "ship" && fr.by[fr.st.id] === gh.s ? "&over=" + gh.id : ""),
    drop: () => { if (gh.id) offGhost(1); },
  });

  // ---------------------------------------------------------------- the shared hooks that app.js calls
  const all = (k) => X.parts.filter((p) => p[k]).sort((a, b) => (a.order || 0) - (b.order || 0));
  X.cam = (dt) => all("cam").some((p) => p.cam(dt)); X.step = (dt) => all("step").forEach((p) => p.step(dt)); X.pre = () => all("pre").forEach((p) => p.pre());
  X.stop = (q) => all("stop").forEach((p) => p.stop(q)); X.free = () => all("free").forEach((p) => p.free()); X.tags = (s) => all("tags").some((p) => p.tags(s));
  X.panel = (s, d) => window.fr && el("div", {}, all("panel").map((p) => p.panel(s, d)).filter(Boolean));
  X.hash = () => (map.on ? `&map=${map.at ? map.at.map((v) => v.toFixed(1)).join(",") : map.port}&range=${map.pick.join(",")}${map.two ? "&back=1" : ""}` : "") + all("hash").map((p) => p.hash()).join("");
  X.cmp = (sel) => {
    if (!window.fr) return null;
    const ds = sel.map((i) => fr.data[i]), src = new Map();
    const rows = ROWS.map(([k, n]) => { const l = ds.map((d) => [d, FIT[d.id]?.[k]]); return l.some((x) => x[1]) ? [el("h3", { textContent: n }), ...l.map(([d, t]) => el("p", {}, el("b", { textContent: d.n }), t || "Not published, or not on this ship"))] : null; }).filter(Boolean).flat();
    sel.forEach((i) => (FIT[i]?.s || []).forEach((k) => src.set(S[k][1], S[k][0])));
    return [el("div", { className: "fx" }, el("h3", { textContent: "How far they sail" }), el("div", { className: "acts" }, fr.dt("Open the range map", () => openMap())),
      sel.length === 2 ? [el("h3", { textContent: "Hull over hull" }), el("div", { className: "acts" }, [[0, 1], [1, 0]].map(([a, b]) => fr.dt(`${ds[b].n} over ${ds[a].n}`, async () => { await fr.visit(ds[a].id); ghost(ds[b].id); })))] : null),
      el("div", { className: "fx det" }, el("h3", { textContent: "In detail" }), rows, el("p", { className: "src" }, "Sources: each ship’s own page here", [...src].flatMap(([u, n]) => [", ", el("a", { href: u, target: "_blank", rel: "noopener", textContent: n })]), "."))];
  };

  // ---------------------------------------------------------------- links to exactly this view
  async function copy() {
    const D = fr.st; let h = location.hash.replace(/&(time|sea|at)=[^&]*/g, "");
    if (D.view !== "fleet") { if (D.time !== "day") h += "&time=" + D.time; if (D.sea !== "moderate") h += "&sea=" + D.sea; if (!X.on && !map.on && !D.mode) h += "&at=" + [...fr.cam.position.toArray(), ...fr.ctl.target.toArray()].map((v) => v.toFixed(1)).join(","); }
    const url = location.origin + location.pathname + location.search + h;
    try { await navigator.clipboard.writeText(url); fr.toast("Link to this view copied"); } catch { try { history.replaceState(null, "", h || "#"); } catch {} fr.toast("Copying was blocked. The address bar has the link."); }
  }
  X.copy = copy; X.map = openMap; X.ghost = ghost; X.fit = FIT;
  async function follow(hash) {
    const q = new URLSearchParams(hash.slice(1)), id = q.get("ship"), t0 = performance.now(); if (!["over", "inside", "map", "at"].some((k) => q.has(k))) return;
    const ok = () => window.fr?.ready && $("#wait").hidden && (id && fr.data[id] ? fr.st.id === id && fr.st.view === "ship" : 1);
    while (!ok()) { if (performance.now() - t0 > 90000) return; await new Promise((r) => setTimeout(r, 120)); }
    facts(); const at = (q.get("at") || "").split(",").map(Number); if (at.length === 6 && at.every((v) => Number.isFinite(v) && Math.abs(v) < 3000) && fr.st.view !== "fleet") fr.goTo({ p: new fr.T.Vector3(...at.slice(0, 3)), t: new fr.T.Vector3(...at.slice(3)), fov: fr.cam.fov }, true);
    if (fr.data[q.get("over")] && q.get("over") !== id && id) await ghost(q.get("over"));
    if (q.get("inside") && id) await X.inside?.(q.get("inside"));
    if (q.has("map")) { map.two = q.has("back"); const m = q.get("map"), p = m.split(",").map(Number); if (p.length === 2 && p.every(Number.isFinite)) map.at = p; await openMap((q.get("range") || "").split(",").filter((i) => NM[i]), m); }
  }
  { let t = setInterval(() => { if (window.fr) { clearInterval(t); facts(); shell(); } }, 40); }
  addEventListener("hashchange", () => follow(location.hash));
  $("#lnk").onclick = copy; $("#rmb").onclick = () => openMap();

  // app.js draws the first panel before window.fr exists
  (function late() { if (!window.fr?.ready) return void setTimeout(late, 60); if (fr.st.view !== "fleet") fr.ui(); follow(START); })();
})();
