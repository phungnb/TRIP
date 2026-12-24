# Dạy lại thân SetFit. Từ tools/y-dinh-ml, sau node xuat-du-lieu.mjs: python sf-train.py <thư mục ra>  (7–14 phút trên CPU)
import json, random, collections, time, sys
random.seed(0)
from setfit import SetFitModel, Trainer, TrainingArguments
from datasets import Dataset
d = json.load(open("ra/data.json")); Y = d["nhan"]; P = "query: "
def uq(L):
    s=set(); o=[]
    for x in L:
        if x["m"] not in s: s.add(x["m"]); o.append(x)
    return o
day = uq(d["day"]); that = uq(d["that"])
by = collections.defaultdict(list)
for x in day: by[x["y"]].append(x)
tr = []
for y in Y: L = by[y]; random.shuffle(L); tr += L[:48]
tr = uq(tr + that); print("train", len(tr), flush=True)
m = SetFitModel.from_pretrained("intfloat/multilingual-e5-small", labels=Y)
ds = Dataset.from_dict({"text":[P+x["m"] for x in tr], "label":[Y.index(x["y"]) for x in tr]})
t=time.time(); Trainer(model=m, args=TrainingArguments(batch_size=32, num_epochs=1, num_iterations=10, seed=0), train_dataset=ds).train()
print("train s", round(time.time()-t), flush=True)
m.model_body.save(sys.argv[1] if len(sys.argv)>1 else "ra/setfit-than"); print("saved", flush=True)
