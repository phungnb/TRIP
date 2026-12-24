import fs from "node:fs";
import { boCau } from "./du-lieu.mjs";
import { moi } from "../../tests/hypotheses/cham.mjs";
const A = moi().W.BTAI;
const { day, thu, that, nhan } = boCau();
const kiem = ["dot/2026-12-23-tu-hoc-kiem.json","dot/2026-12-24-tu-hoc-2-kiem.json","dot/2026-12-24-tu-hoc-3-kiem.json","dot/2026-12-24-kho-kiem.json"].flatMap(f=>JSON.parse(fs.readFileSync(f))).map(x=>({m:A.anTen(x.q),y:x.y}));
fs.writeFileSync("ra/data.json", JSON.stringify({nhan, day: day.map(x=>({m:x.m,y:x.y})), thu: thu.map(x=>({m:x.m,y:x.y})), that: that.map(x=>({m:x.m,y:x.y})), kiem}));
console.log(nhan.length, day.length, thu.length, that.length, kiem.length, kiem.filter(x=>!nhan.includes(x.y)).length);
