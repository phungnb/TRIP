"""Cắt từ vựng multilingual-e5-small: chỉ giữ token xuất hiện khi tách câu tiếng Việt của BuiTrip (dữ liệu app + bộ câu hỏi + câu dạy).
Chạy: python cat-tu-vung.py [mô hình nguồn] [thư mục ra]. Mặc định ra thư mục mo-hinh-gon/ (tokenizer.json + onnx/model_quantized.onnx) chạy được bằng transformers.js."""
import sys, os as _o
ROOT = _o.path.abspath(_o.path.join(_o.path.dirname(__file__), "..", ".."))
import json, glob, re, os, copy, torch
from transformers import AutoTokenizer, AutoModel
SRC = sys.argv[1] if len(sys.argv) > 1 else "intfloat/multilingual-e5-small"  # vd ra/setfit-than (thân đã tinh chỉnh bằng SetFit)
tok = AutoTokenizer.from_pretrained(SRC); mdl = AutoModel.from_pretrained(SRC).eval()
texts = []
for f in glob.glob(ROOT + "/app/data/*.js") + glob.glob(ROOT + "/app/ai/*.js") + glob.glob(ROOT + "/tests/hypotheses/*.json") + glob.glob(ROOT + "/tests/*.json"):
    s = open(f, encoding="utf-8").read(); texts += re.findall(r"[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f][^\"<>{}\[\]]{1,200}", s)
import subprocess
for x in json.loads(subprocess.check_output(["node", "-e", "import('./du-lieu.mjs').then(m=>{const b=m.boCau();console.log(JSON.stringify(b.day.concat(b.thu).map(x=>[x.q,x.m])))})"], cwd=_o.path.dirname(_o.path.abspath(__file__)))): texts += x
def fold(s):
    import unicodedata
    s = s.lower().replace("đ", "d"); return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
texts += [fold(t) for t in texts]; texts += ["query: " + t for t in texts[:2000]]
keep = set(tok.all_special_ids)
for i in range(0, len(texts), 2000):
    for ids in tok(texts[i:i+2000], add_special_tokens=False)["input_ids"]: keep.update(ids)
# giữ thêm mọi token 1 ký tự (chữ cái, số, dấu) để từ lạ vẫn tách được thay vì thành <unk>
vocab = tok.get_vocab()
for p, i in vocab.items():
    if len(p.replace("▁", "")) <= 1: keep.add(i)
keep = sorted(keep); print("giữ", len(keep), "/", len(vocab), "token")
old2new = {o: n for n, o in enumerate(keep)}
# tokenizer.json mới
tj = json.loads(tok.backend_tokenizer.to_str())
tj["model"]["vocab"] = [tj["model"]["vocab"][o] for o in keep]
tj["model"]["unk_id"] = old2new[tj["model"]["unk_id"]]
for a in tj.get("added_tokens", []): a["id"] = old2new[a["id"]]
pp = tj.get("post_processor") or {}
def fix(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == "ids" and isinstance(v, list): o[k] = [old2new[i] for i in v]
            else: fix(v)
    elif isinstance(o, list):
        for v in o: fix(v)
fix(pp)
OUT = _o.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "mo-hinh-gon")
os.makedirs(OUT + "/onnx", exist_ok=True)
json.dump(tj, open(OUT + "/tokenizer.json", "w"), ensure_ascii=False)
for f in ["tokenizer_config.json", "special_tokens_map.json", "config.json"]:
    src = os.path.join(os.path.dirname(tok.name_or_path) if os.path.isdir(tok.name_or_path) else "", f)
tok.save_pretrained(OUT + "/../.tmp_tok"); 
for f in ["tokenizer_config.json", "special_tokens_map.json"]:
    if os.path.exists(OUT + "/../.tmp_tok/" + f): os.replace(OUT + "/../.tmp_tok/" + f, OUT + "/" + f)
# mô hình: cắt ma trận nhúng từ
E = mdl.embeddings.word_embeddings.weight.data[keep].clone()
mdl.embeddings.word_embeddings = torch.nn.Embedding.from_pretrained(E, freeze=True, padding_idx=old2new[tok.pad_token_id])
mdl.config.vocab_size = len(keep); mdl.config.pad_token_id = old2new[tok.pad_token_id]
mdl.config.save_pretrained(OUT + "")
class Wrap(torch.nn.Module):
    def __init__(s, m): super().__init__(); s.m = m
    def forward(s, input_ids, attention_mask, token_type_ids): return s.m(input_ids=input_ids, attention_mask=attention_mask, token_type_ids=token_type_ids).last_hidden_state
x = tok(["query: thử"], return_tensors="pt"); ids = torch.tensor([[old2new[i] for i in x["input_ids"][0].tolist()]])
torch.onnx.export(Wrap(mdl), (ids, x["attention_mask"], torch.zeros_like(ids)), OUT + "/onnx/model.onnx",
    input_names=["input_ids", "attention_mask", "token_type_ids"], output_names=["last_hidden_state"],
    dynamic_axes={"input_ids": {0: "b", 1: "s"}, "attention_mask": {0: "b", 1: "s"}, "token_type_ids": {0: "b", 1: "s"}, "last_hidden_state": {0: "b", 1: "s"}}, opset_version=14, dynamo=False)
from onnxruntime.quantization import quantize_dynamic, QuantType
quantize_dynamic(OUT + "/onnx/model.onnx", OUT + "/onnx/model_quantized.onnx", weight_type=QuantType.QInt8)
os.remove(OUT + "/onnx/model.onnx")
print("xong", os.path.getsize(OUT + "/onnx/model_quantized.onnx") // 1024 // 1024, "MB onnx,", os.path.getsize(OUT + "/tokenizer.json") // 1024, "KB tokenizer")
