/* Chấm 1 đợt câu có nhãn (vd dot/*-cho-duyet-ai.json) trên trợ lý hiện tại, có mô hình, đúng như app:
   đúng khi ý trợ lý dùng (res.intent, quy về 13 nhãn) bằng nhãn; nhãn "ngoai" đúng khi trợ lý từ chối (ý ngoai_mien).
   Nhãn "gia" có 2 cách chấm, in cả hai:
   - mới (dòng "Đúng ý"): đúng khi ý là giá, hoặc khi câu trả lời có giá của ĐÚNG thứ được hỏi (cham-gia.mjs);
   - cũ (dòng "Cách chấm cũ"): chỉ xét ý. Chỉ so số này với các bảng trong QUY-TRINH.md trước 30/12/2026.
   node cham-dot.mjs <tệp.json> [--sai] [--gia]   (--sai: in các câu còn sai; --gia: in câu cách mới tính đúng mà cách cũ tính sai) */
import fs from "node:fs";
import path from "node:path";
import { pipeline, env } from "@huggingface/transformers";
import { moi } from "../../tests/hypotheses/cham.mjs";
import { DIR } from "./du-lieu.mjs";
import { coGiaDungThu, saiNoi } from "./cham-gia.mjs";
const L = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), "utf8")), inSai = process.argv.includes("--sai");
const C = moi(), W = C.W, A = W.BTAI, dau = JSON.parse(fs.readFileSync(path.join(DIR, "../../app/ai/ml/dau.json"), "utf8"));
env.localModelPath = path.join(DIR, "../../app/ai/ml/v1/"); env.allowRemoteModels = false;
const f = await pipeline("feature-extraction", process.env.BT_MH || "y-dinh-3", { dtype: "q8" });
const DOI = { hub: "diden", ngoai_mien: "ngoai" }; /* mua_mua (trú mưa) khác mua (mùa đẹp); thẻ đảo (kind isle) chỉ trả cách ra đảo = diden */
const tk = {}; let dung = 0, dungCu = 0; const sai = [], them = [], noi = [];
for (const x of L) {
  const o = await f(dau.pre + A.anTen(x.q), { pooling: "mean", normalize: true }), r = A.yDinhTuVecto(dau, o.data);
  A.yDinhGoiY = { q: x.q, y: r.y, p: r.p, nguong: dau.nguong, nguong_de: dau.nguong_de };
  const a = W.askBuiTrip(x.q, { noCtx: true });
  let y = a && a.kind === "isle" ? "diden" : DOI[a && a.intent] || (a && a.intent) || "";
  if ((y === "didau" || !y) && A.wantOf(x.q).includes("price")) y = "gia"; /* hỏi giá 1 thứ: app không đặt ý, chỉ nhận trường giá */
  let ok = y === x.y; if (ok) dungCu++;
  if (!ok && x.y === "gia") { const g = coGiaDungThu(C, x.q, a); if (g) { ok = true; them.push([y || "(trống)", x.q, g]); } }
  else if (ok && x.y === "gia" && saiNoi(C, x.q, a)) noi.push([a.kind, x.q, JSON.stringify(a.ent)]);
  A.yDinhGoiY = null;
  tk[x.y] = tk[x.y] || [0, 0]; tk[x.y][1]++; if (ok) { tk[x.y][0]++; dung++; } else sai.push([x.y, y || "(trống)", a && a.kind, x.q]);
}
console.log("Đúng ý " + dung + "/" + L.length + " (" + (100 * dung / L.length).toFixed(1) + "%)");
console.log("Cách chấm cũ " + dungCu + "/" + L.length + " (" + (100 * dungCu / L.length).toFixed(1) + "%)");
console.log(Object.entries(tk).map(([k, v]) => k + " " + v[0] + "/" + v[1]).join(" · "));
if (inSai) sai.forEach(s => console.log("  " + s[0] + " → " + s[1] + " [" + s[2] + "] " + s[3]));
if (process.argv.includes("--gia")) them.forEach(t => console.log("  + " + t[0] + " | " + t[1] + "\n      " + t[2].join("\n      ")));
if (noi.length) { console.log("Hỏi giá, đúng ý nhưng nghi trả sai nơi (đọc lại từng câu, không trừ điểm): " + noi.length); noi.forEach(t => console.log("  ? [" + t[0] + "] " + t[1] + " → " + t[2])); }
