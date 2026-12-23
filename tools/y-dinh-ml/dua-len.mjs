/* Đưa bản vừa dạy (ra/dau.json) vào app, chỉ khi day.mjs báo ĐẠT, rồi kiểm cả trợ lý có lớp học máy:
   1. chép ra/dau.json -> app/ai/ml/dau.json, ra/ket-qua.json -> ket-qua.json (mốc cho lần dạy sau)
   2. ghi mọi câu trong bộ thử trợ lý, đoán trước ý định -> tests/hypotheses/goi-y-ml.json
   3. chạy bộ thử trợ lý KHÔNG và CÓ gợi ý mô hình; có mô hình mà tụt bất kỳ mục nào thì trả lại dau.json cũ.
   Sau đó: cd tests && npm test, tăng VER trong app/sw.js, mở PR. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DIR } from "./du-lieu.mjs";
const ROOT = path.join(DIR, "../.."), TESTS = path.join(ROOT, "tests"), APPDAU = path.join(ROOT, "app/ai/ml/dau.json");
const kq = JSON.parse(fs.readFileSync(path.join(DIR, "ra/ket-qua.json"), "utf8"));
if (!kq.dat) { console.error("Bản dạy chưa ĐẠT cổng (" + kq.ly_do.join("; ") + "). Không đưa lên."); process.exit(1); }
const cu = fs.readFileSync(APPDAU), cuKq = fs.existsSync(path.join(DIR, "ket-qua.json")) ? fs.readFileSync(path.join(DIR, "ket-qua.json")) : null;
fs.copyFileSync(path.join(DIR, "ra/dau.json"), APPDAU);
const cauTxt = path.join(DIR, "ra/cau.txt"); fs.rmSync(cauTxt, { force: true });
const chay = (f, envThem) => { try { return execFileSync("node", [f], { cwd: TESTS, env: { ...process.env, ...envThem }, encoding: "utf8", maxBuffer: 1 << 28 }); } catch (e) { return (e.stdout || "") + "\nTHẤT BẠI"; } };
const tom = s => s.split("\n").filter(l => /^ĐÚNG |^== .*ĐÚNG|^goi-y:|^hypotheses:|THẤT BẠI/.test(l));
const khong = [chay("hypotheses/run.mjs", { BT_GHI_CAU: cauTxt }), chay("hypotheses/goi-y.mjs", { BT_GHI_CAU: cauTxt })].map(tom).flat();
execFileSync("node", [path.join(DIR, "doan-truoc.mjs"), cauTxt], { cwd: DIR, stdio: ["ignore", "inherit", "ignore"] });
const H = { BT_YDINH: path.join(TESTS, "hypotheses/goi-y-ml.json") };
const co = [chay("hypotheses/run.mjs", H), chay("hypotheses/goi-y.mjs", H)].map(tom).flat();
const so = l => { const m = l.match(/ĐÚNG (\d+)\/(\d+)|(\d+)\/(\d+) đạt/); return m ? +(m[1] || m[3]) : null; };
let tut = co.some(l => /THẤT BẠI|không đạt/.test(l));
console.log("\nBộ thử trợ lý      KHÔNG mô hình  ->  CÓ mô hình");
khong.forEach((l, i) => { const a = so(l), b = so(co[i] || ""); if (a != null && b != null && b < a) tut = true; console.log(" " + l.slice(0, 70) + "\n   -> " + (co[i] || "(thiếu)").slice(0, 70)); });
if (tut) {
  fs.writeFileSync(APPDAU, cu); console.error("\nCÓ mô hình làm tụt bộ thử trợ lý: đã trả lại dau.json cũ. Xem câu sai: cd tests && BT_YDINH=hypotheses/goi-y-ml.json node hypotheses/run.mjs");
  execFileSync("node", [path.join(DIR, "doan-truoc.mjs"), cauTxt], { cwd: DIR, stdio: "ignore" }); process.exit(1);
}
fs.copyFileSync(path.join(DIR, "ra/ket-qua.json"), path.join(DIR, "ket-qua.json"));
console.log("\nĐã đưa lên app/ai/ml/dau.json. Tiếp: cd tests && npm test, tăng VER trong app/sw.js, mở PR (chỉ gộp khi được duyệt).");
