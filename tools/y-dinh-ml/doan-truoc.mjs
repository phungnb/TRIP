/* Đoán trước ý định (mô hình + đầu phân loại) cho mọi câu trong bộ thử của trợ lý, để chạy bộ thử có lớp học máy mà không cần mô hình trong CI.
   node doan-truoc.mjs [danh sách câu, mỗi dòng 1 chuỗi JSON]  -> tests/hypotheses/goi-y-ml.json
   Danh sách câu: cd tests && BT_GHI_CAU=/tmp/cau.txt node hypotheses/run.mjs (kiem-app.mjs làm sẵn bước này). */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pipeline, env } from "@huggingface/transformers";
import { moi } from "../../tests/hypotheses/cham.mjs";
import { DIR } from "./du-lieu.mjs";
const ROOT = path.join(DIR, "../.."), DAU = path.join(ROOT, "app/ai/ml/dau.json"), MH = path.join(ROOT, "app/ai/ml/v1");
const vao = process.argv[2] || "/tmp/cau.txt", ra = path.join(ROOT, "tests/hypotheses/goi-y-ml.json");
const A = moi().W.BTAI, dau = JSON.parse(fs.readFileSync(DAU, "utf8"));
env.localModelPath = MH + "/"; env.allowRemoteModels = false;
const f = await pipeline("feature-extraction", "y-dinh-3", { dtype: "q8" });
const vd = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/y-dinh-ml.json"), "utf8")).map(c => c.q);
const Q = [...new Set(fs.readFileSync(vao, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)).concat(vd))];
const out = {};
for (let i = 0; i < Q.length; i += 1) { /* từng câu một như trên trình duyệt */
  const B = Q.slice(i, i + 1), o = await f(B.map(q => dau.pre + A.anTen(q)), { pooling: "mean", normalize: true }), d = o.dims[1];
  B.forEach((q, j) => { const r = A.yDinhTuVecto(dau, o.data.slice(j * d, (j + 1) * d)); out[q] = { y: r.y, p: +r.p.toFixed(3) }; });
}
const bam = crypto.createHash("sha256").update(fs.readFileSync(DAU)).digest("hex").slice(0, 16);
fs.writeFileSync(ra, JSON.stringify({ dau: bam, nguong: dau.nguong, nguong_de: dau.nguong_de, cau: out }) + "\n");
console.log("đã đoán", Q.length, "câu ->", path.relative(ROOT, ra), "· đầu phân loại", bam);
