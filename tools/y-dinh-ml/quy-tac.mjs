/* Ý định theo bộ quy tắc hiện tại của trợ lý (app/ai/y-dinh.js), quy về cùng bộ nhãn với mau-cau.json */
import { moi } from "../../tests/hypotheses/cham.mjs";
const W = moi().W, A = Object.values(W).find(v => v && v.intentOf);
export function quyTac(q) {
  let y = A.intentOf(q); const w = A.wantOf(q);
  if (y === "mua_mua") y = "mua"; if (y === "hub") y = "diden";
  if ((!y || y === "didau") && w.includes("price")) y = "gia";
  if (!y && w.includes("season")) y = "mua";
  return y || "";
}
