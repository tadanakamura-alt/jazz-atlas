"""ジャケットの代表色だけを抽出（画像は保存しない）。文字色はコントラスト比で選ぶ。並列4。"""
import json,io,glob,os,colorsys,time,urllib.request,concurrent.futures as cf
from PIL import Image
P="data/colors.json"; out=json.load(open(P)) if os.path.exists(P) else {}
def lum(c):
    f=lambda v:v/12.92 if v<=.03928 else ((v+.055)/1.055)**2.4
    r,g,b=[f(x/255) for x in c]; return .2126*r+.7152*g+.0722*b
def cr(a,b): a,b=sorted((lum(a),lum(b)),reverse=True); return (a+.05)/(b+.05)
def one(f):
    i=os.path.basename(f)[:-5]
    if i in out: return i,out[i]
    g=json.load(open(f,encoding="utf-8"))["rg"]["id"]
    for a in range(3):
        try: d=urllib.request.urlopen(urllib.request.Request(f"https://coverartarchive.org/release-group/{g}/front-250",headers={"User-Agent":"JazzAtlasPrototype/0.1"}),timeout=20).read(); break
        except Exception as e:
            if "404" in str(e): return i,None
            err=e; time.sleep(1+a)
    else: print(i,err); return i,None
    im=Image.open(io.BytesIO(d)).convert("RGB").resize((90,90)).quantize(10,kmeans=2); pal=im.getpalette(); best=None
    for n,k in im.getcolors():
        c=pal[3*k:3*k+3]; h,l,s=colorsys.rgb_to_hls(*[x/255 for x in c]); chroma=(max(c)-min(c))/255
        score=(n/8100)**.5*(.12+chroma)
        if best is None or score>best[0]: best=(score,c)
    c=best[1]; dark,light=(20,19,15),(255,255,255)
    ink=max((dark,light),key=lambda x:cr(x,c))
    while cr(ink,c)<5.5: c=[int(v+(255-v)*.06) if ink==dark else int(v*.94) for v in c]
    hx=lambda c:"#%02x%02x%02x"%tuple(c); return i,{"bg":hx(c),"ink":hx(ink),"cr":round(cr(ink,c),1)}
with cf.ThreadPoolExecutor(4) as ex:
    for i,v in ex.map(one,sorted(glob.glob("data/raw/*.json"))):
        if v: out[i]=v
        else: print("no cover",i)
json.dump(out,open(P,"w"),indent=1); print(len(out),"colors")
