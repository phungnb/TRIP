/* Chấm 1 đợt câu có nhãn (vd dot/*-cho-duyet-ai.json) trên trợ lý hiện tại, có mô hình, đúng như app:
   đúng khi ý trợ lý dùng (res.intent, quy về 13 nhãn) bằng nhãn; nhãn "ngoai" đúng khi trợ lý từ chối (ý ngoai_mien).
   node cham-dot.mjs <tệp.json> [--sai]   (--sai: in các câu còn sai) */
import fs from "node:fs";
import path from "node:path";
import { pipeline, env } from "@huggingface/transformers";
import { moi } from "../../tests/hypotheses/cham.mjs";
import { DIR } from "./du-lieu.mjs";
const L = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), "utf8")), inSai = process.argv.includes("--sai");
const W = moi().W, A = W.BTAI, dau = JSON.parse(fs.readFileSync(path.join(DIR, "../../app/ai/ml/dau.json"), "utf8"));
env.localModelPath = path.join(DIR, "../../app/ai/ml/v1/"); env.allowRemoteModels = false;
const f = await pipeline("feature-extraction", process.env.BT_MH || "y-dinh-3", { dtype: "q8" });
const DOI = { hub: "diden", ngoai_mien: "ngoai" }; /* mua_mua (trú mưa) khác mua (mùa đẹp); thẻ đảo (kind isle) chỉ trả cách ra đảo = diden */
const tk = {}; let dung = 0; const sai = [];
for (const x of L) {
  const o = await f(dau.pre + A.anTen(x.q), { pooling: "mean", normalize: true }), r = A.yDinhTuVecto(dau, o.data);
  A.yDinhGoiY = { q: x.q, y: r.y, p: r.p, nguong: dau.nguong, nguong_de: dau.nguong_de };
  const a = W.askBuiTrip(x.q, { noCtx: true }); A.yDinhGoiY = null;
  let y = a && a.kind === "isle" ? "diden" : DOI[a && a.intent] || (a && a.intent) || "";
  if ((y === "didau" || !y) && A.wantOf(x.q).includes("price")) y = "gia"; /* hỏi giá 1 thứ: app không đặt ý, chỉ nhận trường giá */
  const ok = y === x.y; tk[x.y] = tk[x.y] || [0, 0]; tk[x.y][1]++; if (ok) { tk[x.y][0]++; dung++; } else sai.push([x.y, y || "(trống)", a && a.kind, x.q]);
}
console.log("Đúng ý " + dung + "/" + L.length + " (" + (100 * dung / L.length).toFixed(1) + "%)");
console.log(Object.entries(tk).map(([k, v]) => k + " " + v[0] + "/" + v[1]).join(" · "));
if (inSai) sai.forEach(s => console.log("  " + s[0] + " → " + s[1] + " [" + s[2] + "] " + s[3]));
