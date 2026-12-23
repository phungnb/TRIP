/* Ý định theo bộ quy tắc hiện tại của trợ lý (app/ai/y-dinh.js), quy về cùng bộ nhãn với mau-cau.json */
import { moi } from "../../tests/hypotheses/cham.mjs";
import { nhanQuyTac } from "./nguon-them.mjs";
const A = moi().W.BTAI;
export const quyTac = q => nhanQuyTac(A, q);
