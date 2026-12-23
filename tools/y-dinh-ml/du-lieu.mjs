/* Bộ câu có nhãn ý định cho mô hình, dựng từ mau-cau.json (mẫu câu có {p}) × tên 67 tỉnh/khu, cộng cau-that.json (câu thật đã duyệt).
   Mẫu câu chia cố định theo băm: ~30% mỗi ý định để THỬ, không bao giờ dùng để dạy, để đo khả năng hiểu cách hỏi mới.
   Tên nơi được thay bằng "X" (BTAI.anTen trong app/ai/y-dinh-ml.js, đúng hàm app dùng lúc chạy) trước khi đưa vào mô hình: app đã có bước tìm nơi riêng; để tên nơi trong câu thì mô hình học tên chứ không học ý định. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { moi } from "../../tests/hypotheses/cham.mjs";
import { nguonThem } from "./nguon-them.mjs";
export const DIR = path.dirname(fileURLToPath(import.meta.url));
export const fold = s => String(s).toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function bam(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; }
export function boCau() {
  const W = moi().W, an = W.BTAI.anTen, M = JSON.parse(fs.readFileSync(path.join(DIR, "mau-cau.json"), "utf8"));
  const that = JSON.parse(fs.readFileSync(path.join(DIR, "cau-that.json"), "utf8"));
  const NOI = [...new Set([...W.PROV_DATA.map(p => p.name), ...W.KHU_VUC.map(a => a.name)])].filter(n => !/–/.test(n));
  const day = [], thu = [];
  for (const [y, L] of Object.entries(M)) {
    const ord = [...L].sort((a, b) => bam(a) - bam(b)), nThu = Math.max(3, Math.round(L.length * 0.3));
    ord.forEach((t, i) => {
      const vao = i < nThu ? thu : day;
      /* mẫu 2 nơi ({a}, {b}: tuyến đường, lộ trình) ghép từng nơi với 1 nơi khác cố định theo thứ tự */
      NOI.forEach((p, i) => {
        const b = NOI[(i * 7 + 3) % NOI.length] === p ? NOI[(i + 1) % NOI.length] : NOI[(i * 7 + 3) % NOI.length];
        const q = t.replace("{p}", p).replace("{a}", p).replace("{b}", b).replace("{n}", String(2 + i % 4)); vao.push({ q, y, m: an(q) });
        if (bam(q) < 0.25) vao.push({ q: fold(q), y, m: an(fold(q)) });
      });
    });
  }
  /* nguồn thêm (chỉ để dạy, không vào câu thử): từ khóa của bộ quy tắc, câu hỏi thật mà quy tắc gán được nhãn chắc (nguon-them.mjs) */
  for (const x of nguonThem(W, Object.keys(M))) for (let k = 0; k < x.n; k++) day.push({ q: x.q, y: x.y, m: an(x.q), nguon: x.nguon });
  /* câu thật: dạy luôn (đó là mục đích duyệt), và đo riêng để thấy câu thật còn trượt bao nhiêu */
  /* câu thật nặng bằng 20 câu mẫu (1 mẫu câu sinh 67 câu): đủ để học, không lấn các mẫu câu */
  const that2 = that.flatMap(x => Array.from({ length: 20 }, () => ({ q: x.q, y: x.y, m: an(x.q) })));
  return { day: day.concat(that2), thu, that: that.map(x => ({ q: x.q, y: x.y, m: an(x.q) })), nhan: Object.keys(M) };
}
