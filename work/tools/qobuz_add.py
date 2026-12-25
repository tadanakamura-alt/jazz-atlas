# data/feat/qobuz.json のうち q2_in.json の分を サイト直下の qobuz.js に足す。複数あるアルバムは PICK で選ぶ
import json,re
D=json.load(open('data/feat/qobuz.json'));I=json.load(open('data/feat/q2_in.json',encoding='utf-8'));p='../qobuz.js';s=open(p,encoding='utf-8').read()
PICK={'6c04b929-672e-465d-99eb-791b5be15c8a':'0088807238250','2cdca11d-3e45-3152-93e5-4d2a4ddb1bc6':'w13y2b5td69eb','035a7881-3e2c-39d2-b110-fe26a4de94e5':'0074646512227','6b78c33a-64c4-3472-99e9-be45a392acb4':None}
a=b='';left=[]
for k,n in {**I['ar'],**I['al']}.items():
    if f"'{k}'" in s or not D.get(k,[0,[]])[1]:
        if k not in D:left.append(n)
        continue
    ids=sorted({x.rstrip('/').split('/')[-1] for x in D[k][1]})
    if D[k][0]=='artist':assert len(ids)==1;a+=f"'{k}':{ids[0]}, // {n}\n"
    else:
        v=PICK.get(k) or (ids[0] if len(ids)==1 else None)
        if not v or v not in ids:print('PICK?',k,n,D[k][1]);continue
        b+=f"'{k}':'{v}', // {n}\n"
i=s.index("};");s=s[:i]+a+s[i:];i=s.index("};",s.index("window.QALBUM"));s=s[:i]+b+s[i:]
open(p,'w',encoding='utf-8',newline='\n').write(s);print(a,b,'未確認:',left)
