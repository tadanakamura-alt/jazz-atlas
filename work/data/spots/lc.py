import re,urllib.request,urllib.error,json,time
from concurrent.futures import ThreadPoolExecutor as T
import collections,threading
sem=collections.defaultdict(lambda:threading.Semaphore(3))
U=sorted({u for f in('films.js','spots.js') for u in re.findall(r'"(https?://[^"]+)"',open('../../../'+f,encoding='utf8').read())})
def f(u):
    if re.search(r'//(x|www\.facebook|www\.instagram|instagram)\.com',u):return u,'SNS'
    h=u.split('/')[2]
    with sem[h]:
        if 'wikipedia' in h:time.sleep(.3)
        try:
            return u,urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) link check'}),timeout=14).status
        except Exception as e:return u,str(e)[:60]
with T(30) as p:R=list(p.map(f,U))
print(len(U),collections.Counter(str(r[1]) for r in R));[print(*r) for r in R if r[1] not in(200,'SNS')]
