/* Câu hỏi giá: câu trả lời có in giá của ĐÚNG thứ được hỏi không.
   App trả giá vé xe, vé tàu, vé máy bay trong thẻ cách đi (ý diden), giá thuê xe trong thẻ đi lại (dilai), giá phòng trong thẻ chỗ ở (odau),
   nên chỉ xét ý thì các câu trả đúng giá bị chấm sai. Chấm theo từng dòng: 1 dòng phải vừa nhắc thứ được hỏi vừa có số tiền.
   Hỏi mấy thứ thì phải có giá đủ mấy thứ. Không có dòng nào như vậy, hoặc trả sai nơi, thì vẫn là sai. */
import { chu } from "../../tests/nap-ai.mjs";
const TIEN = /\d[\d.,]*\s*(k(?![a-zà-ỹ])|đ(?![a-zà-ỹ])|triệu|nghìn|ngàn)/i;
/* [tên, câu hỏi (đã bỏ dấu), dòng trả lời (đã bỏ dấu), dòng loại trừ] */
const BAY = /\b(may bay|bay)\b/;
const THU = [
  ["máy bay", /\b(may bay|ve bay)\b/, BAY],
  ["tàu", /\b(ve tau|tau cao toc|tau hoa|tau lua)\b/, /\btau\b/, BAY],
  ["xe buýt", /\bxe (bus|buyt)\b/, /\bxe (bus|buyt)\b/, BAY],
  ["limousine", /\blimousine\b/, /\blimousine\b/, BAY],
  ["xe khách", /\b(xe khach|ve xe(?! (may|dap|bus|buyt|limousine)))\b/, /\b(xe khach|limousine|giuong nam)\b/, BAY],
  ["thuê xe máy", /\bthue (\S+ ){0,3}xe may\b/, /\bthue xe may\b/],
  ["thuê xe đạp", /\bthue (\S+ ){0,3}xe dap\b/, /\bxe dap\b/],
  ["thuê ô tô", /\bthue (\S+ ){0,3}(o to|oto)\b/, /\bthue (xe )?(o to|oto)\b/],
  ["cáp treo", /\bcap treo\b/, /\bcap treo\b/],
];
const PHONG = /\b(phong|homestay|khach san|ks|resort|nha nghi)\b/;
/* nơi đi người hỏi nêu: dòng có ghi "Từ X ·" thì X phải là nơi đó */
const TU = [[/\b(ha noi|hn)\b/, /\b(ha noi|hn)\b/], [/\b(sai gon|sg|tp hcm|hcm|ho chi minh)\b/, /\b(tp hcm|sai gon|sg)\b/], [/\bda nang\b/, /\bda nang\b/]];

/* Trả các dòng có giá (bằng chứng), hoặc null */
export function coGiaDungThu(C, q, a) {
  const A = C.A, f = A.fold(A.trongTam ? A.trongTam(q) : q);
  if (!a || !a.html || ["fallback", "askback", "compare", "faq"].includes(a.kind)) return null;
  const D = a.html.split(/<\/?(?:li|p|tr|h\d|div|ul|button)\b[^>]*>/).map(chu).filter(t => TIEN.test(t)).map(t => ({ t, f: A.fold(t) }));
  const tu = TU.filter(x => x[0].test(f));
  const hopTu = d => { const o = d.t.split("·"); if (!tu.length || o.length < 3) return true; const g = A.fold(o[0]); return !TU.some(x => x[1].test(g)) || tu.some(x => x[1].test(g)); };
  const hoi = THU.filter(x => x[1].test(f)), bc = [];
  for (const x of hoi) { const d = D.find(d => x[2].test(d.f) && !(x[3] && x[3].test(d.f)) && hopTu(d)); if (!d) return null; bc.push(x[0] + ": " + d.t.slice(0, 160)); }
  if (PHONG.test(f) && !hoi.length) { const d = a.intent === "odau" && D.find(d => /·/.test(d.t) && ["homestay", "resort"].every(w => !f.includes(w) || d.f.includes(w))); if (!d) return null; bc.push("phòng: " + d.t.slice(0, 160)); }
  /* vé vào 1 địa danh nêu tên: dòng "Giá vé tham khảo" của đúng mục đó */
  if (!bc.length) { const d = /\bve\b/.test(f) && a.ent && a.ent.itemKey && D.find(d => /gia ve tham khao/.test(d.f)); if (!d) return null; bc.push("vé: " + d.t.slice(0, 160)); }
  return saiNoi(C, q, a) ? null : bc; /* đúng giá mà sai nơi vẫn là sai */
}

/* Trả sai nơi (dùng bộ dò nơi độc lập của bộ thử). Tên nơi xuất phát hay gặp (Hà Nội, Sài Gòn) không phải nơi cần trả lời khi câu có nêu nơi khác */
export function saiNoi(C, q, a) {
  const q2 = String(q).replace(/(^|\s)(hà nội|ha noi|hn|sài gòn|sai gon|sg|tp\.? ?hcm|hcm)(?=\s|$|[?.,!])/gi, " ");
  const tg = C.dich(q2) || C.dich(q); if (!tg) return false;
  if (tg.t === "prov" && a.ent && a.ent.prov === tg.ref) return false; /* hỏi cả tỉnh, trả 1 điểm trong tỉnh đó */
  return C.chamHoi(q, "", { tg }).loi.some(l => l.loai === "sai điểm đến");
}
