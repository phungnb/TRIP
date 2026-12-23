/* Nguồn dạy thêm cho mô hình ý định, ngoài mẫu câu (mau-cau.json). Chỉ dùng để DẠY, không vào câu thử.
   1. Từ khóa của bộ quy tắc (app/ai/y-dinh.js, INTENTS): mỗi từ khóa thành vài câu "X <từ khóa>", "<từ khóa> ở X".
   2. Câu hỏi thật đã có trong bộ thử (live 120, diễn đàn, ngân hàng giả thiết, gợi ý): chỉ lấy câu bộ quy tắc gán được
      1 trong 13 nhãn (câu quy tắc không hiểu thì không đoán nhãn hộ: chờ người duyệt qua "Chưa đúng").
   Trả [{q, y, n, nguon}] (n: số lần lặp, để cân với mẫu câu sinh 67 câu). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(DIR, "../..");
const DOI = { hub: "diden", mua_mua: "mua" }, BO = new Set(["so_sanh", "ngoai_mien"]);
export function nhanQuyTac(A, q) {
  let y = A.intentOf(q); const w = A.wantOf(q);
  y = DOI[y] || y;
  if ((!y || y === "didau") && w.includes("price")) y = "gia";
  if (!y && w.includes("season")) y = "mua";
  return y || "";
}
export function tuKhoa() {
  const src = fs.readFileSync(path.join(ROOT, "app/ai/y-dinh.js"), "utf8"), out = [];
  for (const l of src.split("\n")) {
    const m = l.match(/^\s*\["(\w+)", \/(.*)\/\],?\s*$/); if (!m || BO.has(m[1])) continue;
    const y = DOI[m[1]] || m[1];
    for (const g of m[2].matchAll(/\\b\(([^()]*)\)\\b/g))
      for (const k of g[1].split("|")) if (/^[a-z ]{3,}$/.test(k) && !/^\s|\s$/.test(k)) out.push({ y, k });
  }
  return out;
}
export function cauThatTrongBoThu() {
  const H = path.join(ROOT, "tests/hypotheses"), L = [];
  const lay = f => { const j = JSON.parse(fs.readFileSync(path.join(H, f), "utf8")); return (Array.isArray(j) ? j : j.cau || []).map(x => x.q).filter(Boolean); };
  L.push(...lay("live-120.json").map(q => [q, "live"]), ...lay("cau-hoi-that.json").map(q => [q, "dien-dan"]), ...lay("goi-y.json").map(q => [q, "goi-y"]));
  for (const m of fs.readFileSync(path.join(H, "bank.csv"), "utf8").matchAll(/Hỏi trợ lý: ""(.*?)""/g)) L.push([m[1], "ngan-hang"]);
  return L.filter(([q]) => q.split(/\s+/).length <= 20);
}
export function nguonThem(W, NHAN) {
  const A = W.BTAI, ok = new Set(NHAN), out = [], da = new Set();
  for (const { y, k } of tuKhoa()) {
    if (!ok.has(y)) continue;
    for (const q of ["Đà Lạt " + k, "cho hỏi Sa Pa " + k]) if (!da.has(q)) { da.add(q); out.push({ q, y, n: 3, nguon: "tu-khoa" }); }
  }
  for (const [q, nguon] of cauThatTrongBoThu()) {
    const y = nhanQuyTac(A, q); if (!ok.has(y) || da.has(q)) continue;
    da.add(q); out.push({ q, y, n: 5, nguon });
  }
  return out;
}
if (import.meta.url === "file://" + process.argv[1]) {
  const { moi } = await import("../../tests/hypotheses/cham.mjs");
  const L = nguonThem(moi().W, Object.keys(JSON.parse(fs.readFileSync(path.join(DIR, "mau-cau.json"), "utf8"))));
  const dem = {}; L.forEach(x => { dem[x.nguon] = (dem[x.nguon] || 0) + 1; });
  console.log(L.length, "câu", dem); const theoNhan = {}; L.forEach(x => { theoNhan[x.y] = (theoNhan[x.y] || 0) + 1; }); console.log(theoNhan);
  console.log(L.filter(x => x.nguon === "tu-khoa").slice(0, 6).map(x => x.q + " → " + x.y).join(" | "));
}
