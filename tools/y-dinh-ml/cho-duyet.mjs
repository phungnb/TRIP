/* Góp ý "Chưa đúng" người dùng đã gửi -> danh sách chờ admin duyệt để dạy mô hình ý định.
   node cho-duyet.mjs [tools/hoc/ra/nhat-ky.jsonl]  -> ra/cho-duyet.json
   Nhật ký lấy bằng: BT_DB_URL=... node tools/hoc/lay-gop-y.mjs (đã xóa tên, liên hệ, số dài).
   Mỗi mục: câu, ý người dùng chọn (y), ý bộ quy tắc đoán (y_quy_tac), ghi chú. Admin mở tệp:
     - đặt "duyet": true cho câu đúng là hiểu sai Ý; sửa "y" nếu người dùng chọn chưa đúng;
     - câu sai NƠI hoặc thiếu dữ liệu: để false (xử lý ở tools/hoc).
   Rồi: node them-cau.mjs --tu ra/cho-duyet.json && node day.mjs */
import fs from "node:fs";
import path from "node:path";
import { DIR } from "./du-lieu.mjs";
import { quyTac } from "./quy-tac.mjs";
const vao = process.argv[2] || path.join(DIR, "../hoc/ra/nhat-ky.jsonl");
if (!fs.existsSync(vao)) { console.error("Chưa có " + vao + ". Chạy: BT_DB_URL=... node tools/hoc/lay-gop-y.mjs"); process.exit(1); }
const M = JSON.parse(fs.readFileSync(path.join(DIR, "mau-cau.json"), "utf8"));
const daCo = new Set(JSON.parse(fs.readFileSync(path.join(DIR, "cau-that.json"), "utf8")).map(x => x.q));
const L = fs.readFileSync(vao, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)).filter(x => x.ok === false && x.q && !daCo.has(x.q));
const ra = [], gap = new Set();
for (const x of L) {
  if (gap.has(x.q)) continue; gap.add(x.q);
  ra.push({ q: x.q, y: M[x.y] ? x.y : "", y_quy_tac: quyTac(x.q) || "(trống)", ghi: x.ghi || "", noi_dung: x.fix || "", duyet: false });
}
ra.sort((a, b) => (b.y ? 1 : 0) - (a.y ? 1 : 0));
fs.mkdirSync(path.join(DIR, "ra"), { recursive: true });
fs.writeFileSync(path.join(DIR, "ra/cho-duyet.json"), JSON.stringify(ra, null, 1) + "\n");
console.log(ra.length + " câu chờ duyệt (" + ra.filter(x => x.y).length + " câu người dùng đã chọn ý) -> " + path.relative(process.cwd(), path.join(DIR, "ra/cho-duyet.json")));
console.log("Nhãn: " + Object.keys(M).join(", "));
