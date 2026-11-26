# 배포된 직원판 index.html → 로봇(n3.js)용 게임 코드. 쓰는 법: python3 make_bot_js.py index.html g.js
import sys, re
s = open(sys.argv[1], encoding='utf-8').read()
L = [m for m in re.finditer(r'<script>(.*?)</script>', s, re.S) if "document.getElementById('c')" in m.group(1)]
assert len(L) == 1, len(L)
js = re.sub(r"data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]{200,}", '', L[0].group(1))
assert js.count('const __dhP = {') == 1
js = js.replace('const __dhP = {', 'window.__dh = { numsX: () => nums, multX: () => mult(), upCostX: k => upCost(k),', 1)
open(sys.argv[2], 'w', encoding='utf-8').write(js); print(sys.argv[2], len(js))
