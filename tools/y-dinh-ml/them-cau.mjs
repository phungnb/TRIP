/* Dạy 1 câu thật đã duyệt: node them-cau.mjs "<câu hỏi>" <ý định>
   Câu thật lấy từ góp ý "Chưa đúng" (tools/hoc), người duyệt quyết ý định đúng. Tên nơi được che tự động (BTAI.anTen) lúc dạy.
   Thêm cách hỏi mới (có {p}) thì sửa thẳng mau-cau.json. */
import fs from "node:fs";
import path from "node:path";
import { DIR } from "./du-lieu.mjs";
const M = JSON.parse(fs.readFileSync(path.join(DIR, "mau-cau.json"), "utf8"));
const f = path.join(DIR, "cau-that.json"), L = JSON.parse(fs.readFileSync(f, "utf8")), ngay = new Date().toISOString().slice(0, 10);
const RIENG = /\d{6,}|@/;
/* node them-cau.mjs --tu ra/cho-duyet.json : thêm mọi mục "duyet": true */
if (process.argv[2] === "--tu") {
  const D = JSON.parse(fs.readFileSync(path.resolve(process.argv[3]), "utf8")); let n = 0;
  for (const x of D) {
    if (x.duyet !== true) continue;
    if (!M[x.y]) { console.error("Bỏ (nhãn lạ \"" + x.y + "\"): " + x.q); continue; }
    if (RIENG.test(x.q)) { console.error("Bỏ (còn số dài hoặc email): " + x.q); continue; }
    if (L.some(c => c.q === x.q)) continue;
    L.push({ q: x.q, y: x.y, ngay, nguon: "chua-dung" }); n++;
  }
  fs.writeFileSync(f, JSON.stringify(L, null, 1) + "\n");
  console.log("Đã thêm " + n + " câu đã duyệt. Chạy lại: node day.mjs"); process.exit(0);
}
const [q, y] = process.argv.slice(2);
if (!q || !M[y]) { console.error("Cách dùng: node them-cau.mjs \"<câu hỏi>\" <nhãn>   hoặc   node them-cau.mjs --tu ra/cho-duyet.json\nNhãn: " + Object.keys(M).join(", ")); process.exit(1); }
if (RIENG.test(q)) { console.error("Câu có số dài hoặc email: xóa thông tin riêng trước khi thêm."); process.exit(1); }
if (L.some(x => x.q === q)) { console.log("Đã có câu này."); process.exit(0); }
L.push({ q, y, ngay, nguon: "admin" });
fs.writeFileSync(f, JSON.stringify(L, null, 1) + "\n");
console.log("Đã thêm. Chạy lại: node day.mjs");
