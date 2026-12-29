#!/bin/bash
# Gemini CLI đặt câu hóc búa theo 10 kiểu (kieu.txt) để dạy và kiểm trợ lý.
# Dùng: tools/hoi-gemini/kho/dat-cau.sh <thư mục ra> [số câu mỗi kiểu, mặc định 35]
# Khóa API: môi trường phải có Network secret cho generativelanguage.googleapis.com (header x-goog-api-key);
# proxy tự thay khóa giả dưới đây bằng khóa thật. Không bao giờ ghi khóa thật vào đây.
# Mỗi kiểu lấy ngẫu nhiên 1 chủ đề ưu tiên (chu-de.txt) và 14 tên nơi để các lần chạy không lặp nhau. Chạy lại thì bỏ qua kiểu đã có tệp.
set -u
D=$(cd "$(dirname "$0")" && pwd); RA=${1:?thu muc ra}; SO=${2:-35}; mkdir -p "$RA"
MODELS=${BT_GEMINI_MODELS:-"gemini-pro-latest gemini-4-hydrogen gemini-3.5-flash-lite"}
while IFS='|' read -r MA KIEU; do
  [ -s "$RA/$MA.json" ] && continue
  NOI=$(tr ',' '\n' < "$D/noi.txt" | sed 's/^ *//' | grep . | shuf -n 14 | paste -sd, | sed 's/,/, /g')
  CHUDE=$(shuf -n 1 "$D/chu-de.txt")
  P=$(sed "s|{NOI}|$NOI|; s|{SO}|$SO|; s|{KIEU}|$KIEU|; s|{MA}|$MA|; s|{CHUDE}|$CHUDE|" "$D/de.txt")
  for M in $MODELS; do for t in 1 2; do
    NODE_USE_ENV_PROXY=1 GEMINI_CLI_TRUST_WORKSPACE=true GEMINI_API_KEY=AIzaSyDummyKeyForProxyReplace000000000 \
      timeout 400 npx -y https://github.com/google-gemini/gemini-cli -m "$M" -p "$P" </dev/null 2>/dev/null | grep -v "256-color" > "$RA/$MA.raw"
    python3 - "$RA" "$MA" "$M" "${CHUDE%%:*}" <<'PY' && break 2
import json,sys
r,m,mh,cd=sys.argv[1:];s=open(f"{r}/{m}.raw").read()
i=s.find("[");j=s.rfind("]")
d=json.loads(s[i:j+1]); assert len(d)>=20
for x in d: x["kieu"]=m; x["nguon"]=mh; x["chu_de"]=cd
json.dump(d,open(f"{r}/{m}.json","w"),ensure_ascii=False,indent=1);print(m,mh,len(d))
PY
  done; done
  [ -s "$RA/$MA.json" ] || echo "$MA: không lấy được (hết hạn mức hoặc lỗi máy chủ)" >&2
done < "$D/kieu.txt"
python3 - "$RA" <<'PY'
import json,glob,sys
L=[x for f in sorted(glob.glob(sys.argv[1]+"/K*.json")) for x in json.load(open(f))]
json.dump(L,open(sys.argv[1]+"/tat-ca.json","w"),ensure_ascii=False,indent=1);print("tat-ca.json",len(L))
PY
