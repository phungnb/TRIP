/* Chia 1 đợt câu có nhãn ({q,y,kieu,nhap_nhang,...}) thành nửa học / nửa kiểm.
   node chia-dot.mjs <vào.json> <tiền tố ra, vd dot/2027-01-02-tu-hoc>
   Bỏ câu nhập nhằng, câu thiếu nhãn hợp lệ, câu đã có trong cau-that.json hoặc bất kỳ dot/*.json nào.
   Chia xen kẽ trong từng kiểu để hai nửa cùng độ khó. Câu có sẵn "nua": "hoc"/"kiem" (chia trước khi soát nhãn) thì giữ đúng nửa đó.
   Ghi <tiền tố>-goc.json, -hoc.json, -kiem.json. */
import fs from "node:fs";
import path from "node:path";
import { DIR } from "./du-lieu.mjs";
const [vao, ra] = process.argv.slice(2);
if (!vao || !ra) { console.error("node chia-dot.mjs <vào.json> <tiền tố ra>"); process.exit(1); }
const NHAN = new Set([...Object.keys(JSON.parse(fs.readFileSync(path.join(DIR, "mau-cau.json"), "utf8"))), "gia", "ngoai"]);
const chuan = s => String(s).toLowerCase().normalize("NFC").replace(/\s+/g, " ").trim();
const daCo = new Set(JSON.parse(fs.readFileSync(path.join(DIR, "cau-that.json"), "utf8")).map(x => chuan(x.q)));
for (const f of fs.readdirSync(path.join(DIR, "dot")).filter(f => f.endsWith(".json"))) {
  try { for (const x of JSON.parse(fs.readFileSync(path.join(DIR, "dot", f), "utf8"))) if (x && x.q) daCo.add(chuan(x.q)); } catch (e) {}
}
const goc = JSON.parse(fs.readFileSync(path.resolve(vao), "utf8"));
const bo = { nhap_nhang: 0, nhan: 0, trung: 0 }, theoKieu = {};
for (const x of goc) {
  if (x.nhap_nhang) { bo.nhap_nhang++; continue; }
  if (!NHAN.has(x.y)) { bo.nhan++; continue; }
  const k = chuan(x.q); if (daCo.has(k)) { bo.trung++; continue; } daCo.add(k);
  (theoKieu[x.kieu || "?"] ||= []).push(x);
}
const hoc = [], kiem = [];
for (const L of Object.values(theoKieu)) L.forEach((x, i) => ((x.nua ? x.nua === "kiem" : i % 2) ? kiem : hoc).push(x));
const p = path.resolve(DIR, ra);
fs.writeFileSync(p + "-goc.json", JSON.stringify(goc, null, 1) + "\n");
fs.writeFileSync(p + "-hoc.json", JSON.stringify(hoc, null, 1) + "\n");
fs.writeFileSync(p + "-kiem.json", JSON.stringify(kiem, null, 1) + "\n");
console.log(`gốc ${goc.length}, học ${hoc.length}, kiểm ${kiem.length}; bỏ: nhập nhằng ${bo.nhap_nhang}, nhãn lạ ${bo.nhan}, trùng ${bo.trung}`);
