/* Dạy 1 câu thật đã duyệt: node them-cau.mjs "<câu hỏi>" <ý định>
   Câu thật lấy từ góp ý "Chưa đúng" (tools/hoc), người duyệt quyết ý định đúng. Tên nơi được che tự động (BTAI.anTen) lúc dạy.
   Thêm cách hỏi mới (có {p}) thì sửa thẳng mau-cau.json. */
import fs from "node:fs";
import path from "node:path";
import { DIR } from "./du-lieu.mjs";
const [q, y] = process.argv.slice(2), M = JSON.parse(fs.readFileSync(path.join(DIR, "mau-cau.json"), "utf8"));
if (!q || !M[y]) { console.error("Cách dùng: node them-cau.mjs \"<câu, tên nơi thay bằng X>\" <" + Object.keys(M).join("|") + ">"); process.exit(1); }
if (/\d{6,}|@/.test(q)) { console.error("Câu có số dài hoặc email: xóa thông tin riêng trước khi thêm."); process.exit(1); }
const f = path.join(DIR, "cau-that.json"), L = JSON.parse(fs.readFileSync(f, "utf8"));
if (L.some(x => x.q === q)) { console.log("Đã có câu này."); process.exit(0); }
L.push({ q, y, ngay: new Date().toISOString().slice(0, 10) });
fs.writeFileSync(f, JSON.stringify(L, null, 1) + "\n");
console.log("Đã thêm. Chạy lại: node day.mjs");
