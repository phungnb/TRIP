"""Xem dat-cau.sh. Gọi thẳng API Gemini, 4 kiểu song song, khoảng 5-10 phút.
Khóa API: môi trường có Network secret cho generativelanguage.googleapis.com; proxy tự thay khóa giả dưới đây. Không ghi khóa thật vào đây.
Mỗi lần: xoay đủ 6 chủ đề (chu-de.txt), 14 tên nơi và 10 câu thật từ diễn đàn làm mẫu giọng, đều lấy ngẫu nhiên."""
import concurrent.futures as cf, json, os, random, subprocess, sys, time

D = os.path.dirname(os.path.abspath(__file__))
RA = sys.argv[1]
SO = sys.argv[2] if len(sys.argv) > 2 else "35"
MODELS = os.environ.get("BT_GEMINI_MODELS", "gemini-pro-latest gemini-4-hydrogen gemini-3.5-flash-lite").split()
os.makedirs(RA, exist_ok=True)


def dong(f):
    return [l.strip() for l in open(os.path.join(D, f), encoding="utf8") if l.strip()]


that = json.load(open(os.path.join(D, "../../../tests/hypotheses/cau-hoi-that.json"), encoding="utf8"))
that = [x["q"] for x in (that if isinstance(that, list) else next(v for v in that.values() if isinstance(v, list)))]
gon = lambda s: " ".join(s.lower().split())
DA_CO = {gon(q) for q in that}
noi = [x.strip() for x in ",".join(dong("noi.txt")).split(",") if x.strip()]
de = open(os.path.join(D, "de.txt"), encoding="utf8").read()
moi, kho = [[l.split("|", 1) for l in dong(f)] for f in ("kieu.txt", "kieu-kho.txt")]
if os.environ.get("BT_KIEU"):
    kieu = [k for k in moi + kho if k[0] in os.environ["BT_KIEU"].split(",")]
else:  # chạy lại thì giữ đúng 2 kiểu khó đã lấy
    co = [k for k in kho if os.path.exists(f"{RA}/{k[0]}.json")]
    kieu = moi + (co + random.sample([k for k in kho if k not in co], 2))[:2]
chude = dong("chu-de.txt")
random.shuffle(chude)


def goi(model, p):
    r = subprocess.run(["curl", "-s", "--max-time", "280", "-H", "content-type: application/json", "-H", "x-goog-api-key: khoa-gia-proxy-thay",
                        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", "-d", "@-"],
                       input=json.dumps({"contents": [{"parts": [{"text": p}]}]}), capture_output=True, text=True).stdout
    j = json.loads(r)
    if "error" in j:
        raise RuntimeError(f"lỗi {j['error'].get('code')}")
    return "".join(x.get("text", "") for x in j["candidates"][0]["content"]["parts"])


def lam(i):
    ma, k = kieu[i]
    cd = chude[i % len(chude)]
    ra = f"{RA}/{ma}.json"
    if os.path.exists(ra):
        return f"{ma} đã có"
    p = de
    for a, b in {"{MAU}": "\n".join("- " + " ".join(q.split())[:220] for q in random.sample(that, 10)), "{NOI}": ", ".join(random.sample(noi, min(14, len(noi)))),
                 "{SO}": SO, "{KIEU}": k, "{MA}": ma, "{CHUDE}": cd}.items():
        p = p.replace(a, b)
    for m in MODELS:
        for lan in range(2):
            try:
                s = goi(m, p)
                d = json.loads(s[s.find("["):s.rfind("]") + 1])
                d = [x for x in d if gon(x["q"]) not in DA_CO]
                assert len(d) >= int(SO) * 0.6, f"chỉ được {len(d)} câu"
                for x in d:
                    x.update(kieu=ma, nguon=m, chu_de=cd.split(":")[0])
                json.dump(d, open(ra, "w", encoding="utf8"), ensure_ascii=False, indent=1)
                return f"{ma} {m} {len(d)} ({cd.split(':')[0]})"
            except Exception as e:
                print(f"{ma} {m}: {str(e)[:90]}", file=sys.stderr, flush=True)
                if "429" in str(e) and m == "gemini-pro-latest":
                    break
                time.sleep(5)
    return f"{ma}: KHÔNG lấy được (hết hạn mức hoặc lỗi máy chủ)"


with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(lam, range(len(kieu))):
        print(r, flush=True)
L = []
for ma, _ in moi + kho:
    if os.path.exists(f"{RA}/{ma}.json"):
        L += json.load(open(f"{RA}/{ma}.json", encoding="utf8"))
json.dump(L, open(f"{RA}/tat-ca.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("tat-ca.json", len(L))
