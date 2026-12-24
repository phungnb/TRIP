/* Kiểm lớp ý định học máy (app/ai/y-dinh-ml.js + app/ai/ml/). Không chạy mô hình (CI không có): dùng ý định đã đoán trước
   trong hypotheses/goi-y-ml.json (tools/y-dinh-ml/dua-len.mjs sinh ra). Đạt khi:
   - đủ tệp mô hình, dau.json đúng dạng; goi-y-ml.json được đoán bằng đúng dau.json hiện tại (dạy lại mà quên chạy dua-len thì trượt);
   - che tên nơi đúng; câu ví dụ trong y-dinh-ml.json được mô hình đoán đúng ý định và trả lời đúng mục;
   - không có gợi ý mô hình thì trợ lý trả lời y như cũ (gợi ý chỉ áp cho đúng câu đã đoán). */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { APP } from "./nap-du-lieu.mjs";
import { napAI, napTimKiem, chu } from "./nap-ai.mjs";
let loi = 0; const sai = m => { loi++; console.log("  SAI " + m); };
const ML = path.join(APP, "ai/ml");
for (const f of ["dau.json", "v1/transformers.min.js", "v1/ort-wasm-simd-threaded.jsep.mjs", "v1/ort-wasm-simd-threaded.jsep.wasm", "v1/y-dinh-2/tokenizer.json", "v1/y-dinh-2/config.json", "v1/y-dinh-2/onnx/model_quantized.onnx"])
  if (!fs.existsSync(path.join(ML, f))) sai("thiếu ai/ml/" + f);
const dau = JSON.parse(fs.readFileSync(path.join(ML, "dau.json"), "utf8"));
if (!Array.isArray(dau.nhan) || dau.W.length !== dau.nhan.length || dau.W[0].length !== 385) sai("dau.json sai dạng");
const G = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "hypotheses/goi-y-ml.json"), "utf8"));
const bam = crypto.createHash("sha256").update(fs.readFileSync(path.join(ML, "dau.json"))).digest("hex").slice(0, 16);
if (G.dau !== bam) sai("goi-y-ml.json đoán bằng dau.json cũ: chạy lại tools/y-dinh-ml/dua-len.mjs");
const W = napTimKiem(napAI()), A = W.BTAI;
[["Đà Lạt đi hướng nào nhanh?", "X đi hướng nào nhanh"], ["ăn gì ở hội an", "ăn gì ở X"], ["phu quoc can mang gi", "X can mang gi"], ["đi từ Hà Nội lên Sa Pa", "đi từ X lên X"]]
  .forEach(([q, m]) => { if (A.anTen(q) !== m) sai("che tên: " + q + " -> " + A.anTen(q) + " (cần " + m + ")"); });
const V = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "y-dinh-ml.json"), "utf8"));
V.forEach(c => {
  const g = G.cau[c.q]; if (!g) return sai("chưa đoán trước: " + c.q);
  if (g.y !== c.y) sai(c.q + ": mô hình đoán " + g.y + ", cần " + c.y);
  A.yDinhGoiY = Object.assign({ q: c.q, nguong: dau.nguong, nguong_de: dau.nguong_de }, g);
  const r = W.askBuiTrip(c.q, { noCtx: true }); A.yDinhGoiY = null;
  if (!r || chu(r.html).indexOf(c.phai_co) < 0) sai(c.q + ": câu trả lời thiếu \"" + c.phai_co + "\"");
  const k = W.askBuiTrip(c.q, { noCtx: true }); if (k && k.ml) sai(c.q + ": gợi ý mô hình còn dính sang lần hỏi sau");
  A.yDinhGoiY = Object.assign({ q: "câu khác hẳn", nguong: 0.5, nguong_de: 0.9 }, g);
  const x = W.askBuiTrip(c.q, { noCtx: true }); A.yDinhGoiY = null; if (x && x.ml) sai(c.q + ": áp gợi ý của câu khác");
});
/* người dùng sửa ý qua "Chưa đúng": nhớ theo cách hỏi, có hiệu lực ngay (không cần mô hình), đè quy tắc, gỡ được */
{
  const kho = {}; W.localStorage = { getItem: k => kho[k] ?? null, setItem: (k, v) => { kho[k] = String(v); }, removeItem: k => { delete kho[k]; } };
  const q1 = "Huế đi hướng nào nhanh", q2 = "Nha Trang đi hướng nào nhanh";
  const truoc = W.askBuiTrip(q2, { noCtx: true });
  A.yDinhGhiNho(q1, "diden");
  const sau = W.askBuiTrip(q2, { noCtx: true });
  if (!sau || sau.ml !== "diden" || chu(sau.html).indexOf("Đi đến") < 0) sai("nhớ ý trên máy: \"" + q2 + "\" chưa theo ý đã sửa ở \"" + q1 + "\"");
  A.yDinhGhiNho("Huế ăn gì", "mua");
  const de = W.askBuiTrip("Đà Nẵng ăn gì", { noCtx: true }); if (!de || de.ml !== "mua") sai("ý người dùng sửa phải đè quy tắc");
  A.yDinhGhiNho("Huế ăn gì", "");
  const go = W.askBuiTrip("Đà Nẵng ăn gì", { noCtx: true }); if (go && go.ml) sai("gỡ ý đã nhớ chưa có hiệu lực");
  if (chu(truoc && truoc.html) === chu(sau.html)) sai("nhớ ý trên máy không đổi câu trả lời");
  delete W.localStorage;
}
/* toàn bộ bộ thử trợ lý khi có gợi ý mô hình */
const env = { ...process.env, BT_YDINH: path.join(path.dirname(new URL(import.meta.url).pathname), "hypotheses/goi-y-ml.json"), BT_YDINH_NGUONG: String(dau.nguong), BT_YDINH_DE: String(dau.nguong_de) };
for (const f of ["hypotheses/run.mjs", "hypotheses/goi-y.mjs"]) {
  try { const o = execFileSync("node", [f], { cwd: path.dirname(new URL(import.meta.url).pathname), env, encoding: "utf8", maxBuffer: 1 << 28 }); console.log("  có mô hình, " + f + ": " + o.trim().split("\n").filter(l => /^ĐÚNG|^== .*ĐÚNG|đạt$/.test(l)).join(" | ").slice(0, 300)); }
  catch (e) { sai("có mô hình, " + f + " trượt"); }
}
console.log(loi ? "y-dinh-ml: " + loi + " lỗi" : "y-dinh-ml: đạt");
process.exit(loi ? 1 : 0);
