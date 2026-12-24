# Thử SetFit (huggingface/setfit) so với cách app đang dạy. Cần: pip install setfit scikit-learn. Chạy: node xuat-du-lieu.mjs && python thu-setfit.py 48
import json, random, time, collections, sys
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.linear_model import LogisticRegression
from setfit import SetFitModel, Trainer, TrainingArguments
from datasets import Dataset
random.seed(0)
d = json.load(open("ra/data.json")); Y = d["nhan"]
P = "query: "
def uq(L):
    s=set(); o=[]
    for x in L:
        if x["m"] not in s: s.add(x["m"]); o.append(x)
    return o
day = uq(d["day"]); that = uq(d["that"]); kiem = d["kiem"]; thu = d["thu"]
print("day uniq", len(day), "that", len(that))
def acc(pred, L): return sum(p==x["y"] for p,x in zip(pred,L))/len(L)
# A: frozen e5 + logistic (đúng cách app đang làm, nhưng fp32)
base = SentenceTransformer("intfloat/multilingual-e5-small", device="cpu")
t=time.time()
E = lambda L: base.encode([P+x["m"] for x in L], normalize_embeddings=True, batch_size=64)
Xd = E(day); lr = LogisticRegression(max_iter=2000, C=10).fit(Xd, [x["y"] for x in day])
r = {"A_dong_bang": {"kiem": acc(lr.predict(E(kiem)), kiem), "thu": acc(lr.predict(E(thu)), thu)}}
print(r, round(time.time()-t), "s", flush=True)
# B: SetFit: tinh chỉnh cả thân mô hình bằng cặp câu, ít mẫu mỗi nhãn
n = int(sys.argv[1]) if len(sys.argv)>1 else 48
by = collections.defaultdict(list)
for x in day: by[x["y"]].append(x)
tr = []
for y in Y: L = by[y]; random.shuffle(L); tr += L[:n]
tr += that
tr = uq(tr); print("setfit train", len(tr), flush=True)
m = SetFitModel.from_pretrained("intfloat/multilingual-e5-small", labels=Y)
ds = Dataset.from_dict({"text":[P+x["m"] for x in tr], "label":[Y.index(x["y"]) for x in tr]})
args = TrainingArguments(batch_size=32, num_epochs=1, num_iterations=10, seed=0)
t=time.time(); Trainer(model=m, args=args, train_dataset=ds).train(); print("train", round(time.time()-t), "s", flush=True)
# đầu phân loại lại trên toàn bộ day bằng thân đã tinh chỉnh
body = m.model_body
E2 = lambda L: body.encode([P+x["m"] for x in L], normalize_embeddings=True, batch_size=64)
lr2 = LogisticRegression(max_iter=2000, C=10).fit(E2(day), [x["y"] for x in day])
r["B_setfit"] = {"kiem": acc(lr2.predict(E2(kiem)), kiem), "thu": acc(lr2.predict(E2(thu)), thu)}
print(json.dumps(r)); json.dump(r, open("ra/setfit-ket-qua.json","w"))
body.save("ra/setfit-than")
