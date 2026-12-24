import fs from "node:fs";
import { boCau } from "./du-lieu.mjs";
import { moi } from "../../tests/hypotheses/cham.mjs";
const A = moi().W.BTAI;
const { day, thu, that, nhan } = boCau();
const kiem = fs.readdirSync("dot").filter(f=>f.endsWith("-kiem.json")).sort().map(f=>"dot/"+f).flatMap(f=>JSON.parse(fs.readFileSync(f))).filter(x=>!x.nhap_nhang).map(x=>({m:A.anTen(x.q),y:x.y}));
fs.mkdirSync("ra", { recursive: true });
fs.writeFileSync("ra/data.json", JSON.stringify({nhan, day: day.map(x=>({m:x.m,y:x.y})), thu: thu.map(x=>({m:x.m,y:x.y})), that: that.map(x=>({m:x.m,y:x.y})), kiem}));
console.log(nhan.length, day.length, thu.length, that.length, kiem.length, kiem.filter(x=>!nhan.includes(x.y)).length);
