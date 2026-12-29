# 本人から届いた「登録したアルバム」の一覧（演奏者『題名』 Qobuzの番号 盤の番号）を標準入力で受け取り、qobuz.js と data/qobuz_open.txt に入れる。work/ で実行し、そのあと qok.py
import re,sys
p='../qobuz.js';s=open(p,encoding='utf-8').read();o='data/qobuz_open.txt';t=open(o,encoding='utf-8').read().rstrip('\n')+'\n'
for l in sys.stdin:
    if not l.strip():continue
    by,n,q,m=re.fullmatch(r'(.*?)『(.*)』 ([a-z0-9]+) ([0-9a-f-]{36})',l.strip()).groups()
    i=s.index('window.QALBUM={');r=re.compile(r"'%s':'([a-z0-9]+)'"%m);x=r.search(s,i)
    if x:
        old=x[1];s=s[:x.start()]+"'%s':'%s'"%(m,q)+s[x.end():]
    else:
        old='なし';j=i+len('window.QALBUM={');s=s[:j]+"\n'%s':'%s', // %s"%(m,q,n)+s[j:]
    if q not in t.split():t+=q+' '+n+'\n'
    print(n,old,'→',q)
open(p,'w',encoding='utf-8',newline='\n').write(s);open(o,'w',encoding='utf-8',newline='\n').write(t)
