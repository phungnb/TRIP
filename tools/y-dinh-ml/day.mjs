/* Dạy đầu phân loại ý định trên mô hình nhúng câu (đóng băng), rồi chấm:
   - quy tắc hiện tại, mô hình, kết hợp (mô hình khi tin ≥ NGUONG hoặc quy tắc không ra ý định), trên câu THỬ (mẫu câu chưa dạy);
   - câu thật đã duyệt (cau-that.json).
   Ghi ra/dau.json (trọng số đầu phân loại, ~20 KB) và ra/ket-qua.json. Cổng: kết hợp phải ≥ quy tắc và ≥ lần dạy trước (ra/ket-qua-truoc.json).
   Chạy: node day.mjs   (xem QUY-TRINH.md) */
import fs from "node:fs";
import path from "node:path";
import { pipeline, env } from "@huggingface/transformers";
import { boCau, DIR } from "./du-lieu.mjs";
import { quyTac } from "./quy-tac.mjs";
/* mặc định: đúng mô hình app đang dùng (app/ai/ml/v1/y-dinh-3). Thử mô hình khác: node day.mjs <thư mục chứa mô hình> (vd ./mo-hinh-gon) */
/* Cách gộp, đúng như app/ai/index.js: mô hình dùng khi quy tắc không ra ý định và mô hình tin ≥ NGUONG, hoặc khi tin ≥ NGUONG_DE (đè quy tắc).
   Đo 23/12: NGUONG 0 + không đè (NGUONG_DE > 1) cho câu thử 84,3% mà bộ thử trợ lý không tụt; cho đè ở 0,7 được 85,5% nhưng tụt 4 câu ngân hàng + 1 câu ngoài dữ liệu. */
const PRE = "query: ", NGUONG = 0, NGUONG_DE = 0.9; /* 24/12: thân SetFit, đè quy tắc khi tin ≥ 0,9 và quy tắc ra 1 trong 13 ý (xem QUY-TRINH.md, vòng 3) */
const MH = process.argv[2] ? path.resolve(process.argv[2]) : path.join(DIR, "../../app/ai/ml/v1/y-dinh-3");
env.localModelPath = path.dirname(MH) + "/"; env.allowRemoteModels = false;
const f = await pipeline("feature-extraction", path.basename(MH), { dtype: "q8" });
/* nhúng từng câu một như lúc chạy trên trình duyệt (gộp lô có đệm làm lệch kết quả của mô hình lượng tử) */
async function nhung(L) { const out = []; for (const q of L) { const o = await f(PRE + q, { pooling: "mean", normalize: true }); out.push(Float32Array.from(o.data)); } return out; }
const { day, thu, that, nhan: Y } = boCau();
/* câu trùng sau khi thay tên nơi chỉ nhúng 1 lần */
const uniq = L => { const m = new Map(); L.forEach(x => { const o = m.get(x.m); if (o) o[2]++; else m.set(x.m, [x.m, x.y, 1]); }); return [...m.values()]; };
/* mỗi câu mẫu nặng theo số câu nó sinh ra (mẫu câu nhiều cách viết thì nặng hơn), câu thật nặng bằng 1 mẫu câu */
const Ud = uniq(day), Xd = await nhung(Ud.map(x => x[0])), yd = Ud.map(x => Y.indexOf(x[1])), wd = Ud.map(x => x[2]), SW = wd.reduce((a, b) => a + b);
const D = Xd[0].length, K = Y.length, W = Array.from({ length: K }, () => new Float64Array(D + 1));
function xs(x) { const z = W.map(w => { let s = w[D]; for (let i = 0; i < D; i++) s += w[i] * x[i]; return s; }); const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), S = e.reduce((a, b) => a + b); return e.map(v => v / S); }
/* hồi quy logistic nhiều lớp, Adam, cả lô */
const mW = W.map(() => new Float64Array(D + 1)), vW = W.map(() => new Float64Array(D + 1));
for (let ep = 1; ep <= 300; ep++) {
  const G = W.map(() => new Float64Array(D + 1));
  Xd.forEach((x, n) => { const p = xs(x); for (let k = 0; k < K; k++) { const g = (p[k] - (k === yd[n] ? 1 : 0)) * wd[n] / SW, gk = G[k]; for (let i = 0; i < D; i++) gk[i] += g * x[i]; gk[D] += g; } });
  for (let k = 0; k < K; k++) for (let i = 0; i <= D; i++) { const g = G[k][i] + (i < D ? 1e-4 * W[k][i] : 0); mW[k][i] = 0.9 * mW[k][i] + 0.1 * g; vW[k][i] = 0.999 * vW[k][i] + 0.001 * g * g; W[k][i] -= 0.05 * (mW[k][i] / (1 - 0.9 ** ep)) / (Math.sqrt(vW[k][i] / (1 - 0.999 ** ep)) + 1e-8); }
}
async function cham(L) {
  if (!L.length) return null;
  const U = uniq(L), X = await nhung(U.map(x => x[0])), mp = new Map(U.map((u, i) => [u[0], xs(X[i])]));
  let a = 0, b = 0, c = 0; const sai = {}, saiMau = {};
  for (const x of L) {
    const p = mp.get(x.m), k = p.indexOf(Math.max(...p)), mh = Y[k], qt = quyTac(x.q), kh = (!qt && p[k] >= NGUONG) || p[k] >= NGUONG_DE ? mh : qt;
    if (qt === x.y) a++; if (mh === x.y) b++; if (kh === x.y) c++; else { const s = x.y + "→" + (kh || "(trống)"); sai[s] = (sai[s] || 0) + 1; const k = x.m + "  [" + s + "]"; saiMau[k] = (saiMau[k] || 0) + 1; }
  }
  const pc = v => +(100 * v / L.length).toFixed(1);
  return { n: L.length, quy_tac: pc(a), mo_hinh: pc(b), ket_hop: pc(c), sai_nhieu_nhat: Object.entries(sai).sort((x, y) => y[1] - x[1]).slice(0, 8), cau_sai_nhieu: Object.entries(saiMau).sort((x, y) => y[1] - x[1]).slice(0, 25) };
}
const kq = { ngay: new Date().toISOString().slice(0, 10), mo_hinh: path.relative(DIR, MH), nguong: NGUONG, nguong_de: NGUONG_DE, so_mau: Ud.length, thu: await cham(thu), cau_that: await cham(that) };
/* Cổng: (1) kết hợp ≥ quy tắc trên câu thử; (2) không tụt quá 0,5 điểm so với bản đang dùng (ket-qua.json, do dua-len.mjs ghi);
   (3) câu thật đã duyệt: kết hợp đúng ≥ 90% (mô hình đã học các câu này, dưới mức đó là nhãn mâu thuẫn nhau, cần xem lại). */
const dangDung = fs.existsSync(path.join(DIR, "ket-qua.json")) ? JSON.parse(fs.readFileSync(path.join(DIR, "ket-qua.json"), "utf8")) : null;
const ly = [];
if (kq.thu.ket_hop < kq.thu.quy_tac) ly.push("kết hợp " + kq.thu.ket_hop + "% < quy tắc " + kq.thu.quy_tac + "%");
if (dangDung && dangDung.thu && kq.thu.ket_hop < dangDung.thu.ket_hop - 0.5) ly.push("tụt so với bản đang dùng: " + kq.thu.ket_hop + "% < " + dangDung.thu.ket_hop + "%");
if (kq.cau_that && kq.cau_that.ket_hop < 90) ly.push("câu thật chỉ đúng " + kq.cau_that.ket_hop + "%");
kq.dat = !ly.length; kq.ly_do = ly;
fs.mkdirSync(path.join(DIR, "ra"), { recursive: true });
fs.writeFileSync(path.join(DIR, "ra/dau.json"), JSON.stringify({ ngay: kq.ngay, nhan: Y, pre: PRE, nguong: NGUONG, nguong_de: NGUONG_DE, W: W.map(w => Array.from(w, v => +v.toFixed(5))) }));
fs.writeFileSync(path.join(DIR, "ra/ket-qua.json"), JSON.stringify(kq, null, 1) + "\n");
const t = o => o ? "quy tắc " + o.quy_tac + "% · mô hình " + o.mo_hinh + "% · kết hợp " + o.ket_hop + "% (" + o.n + " câu)" : "chưa có";
console.log("Câu thử (cách hỏi chưa dạy):", t(kq.thu));
console.log("Câu thật đã duyệt:", t(kq.cau_that));
console.log("Sai nhiều nhất:", kq.thu.sai_nhieu_nhat.map(x => x.join(" ")).join(" | "));
if (dangDung) console.log("Bản đang dùng:", t(dangDung.thu));
console.log(kq.dat ? "ĐẠT cổng. Bước sau: node dua-len.mjs" : "KHÔNG ĐẠT cổng: " + ly.join("; "));
process.exit(kq.dat ? 0 : 1);
