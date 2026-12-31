/* BuiTrip AI — bước 2: tìm thực thể trong câu hỏi.
   Thứ tự: đảo có tuyến riêng → khu trong tỉnh mới (Quy Nhơn, Phú Quốc…) → tỉnh (tên mới, tên cũ, tên quen gọi) → địa danh/món/chỗ ở.
   Địa danh khớp theo TÊN CHÍNH (trước ngoặc), từ đúng thứ tự, chữ có dấu phải đúng dấu; tên dễ nhầm hòa điểm thì hỏi lại. */
(function (A) {
  var fold = A.fold, low = A.low, has = A.has;
  var IDX = null;
  function main(n) { return String(n || "").split(" (")[0]; }
  /* bản sửa của admin vừa áp (js/du-lieu-sua.js): dựng lại chỉ mục lần hỏi sau */
  A.resetIndex = function () { IDX = null; };
  A.index = function () {
    if (IDX) return IDX;
    IDX = [];
    PROV_DATA.forEach(function (p) {
      [["place", p.places], ["dish", p.dishes], ["stay", p.stays]].forEach(function (k) {
        (k[1] || []).forEach(function (x) {
          if (!x || !x.name) return;
          var m = main(x.name), fm0 = fold(m), ff0 = fold(x.name);
          IDX.push({ kind: k[0], prov: p, x: x, fm: fm0, ff: ff0, lw: low(x.name).split(" "), ftok: fold(x.name).split(" "), fmp: " " + fm0 + " ", ffp: " " + ff0 + " ", ffx: ff0.length > fm0.length ? ff0.replace(fm0, "").replace(/[()]/g, " ").replace(/\s+/g, " ").trim() : "" });
        });
      });
    });
    /* cụm 2–3 chữ trong tên: giữ lại khi bỏ từ hỏi */
    function grams(t, into) { for (var i = 0; i < t.length; i++) for (var k = 2; k <= 3; k++) if (i + k <= t.length) into[t.slice(i, i + k).join(" ")] = 1; }
    IDX.forEach(function (e) { grams(e.fm.split(" "), A.NAMEGRAM); grams(low(main(e.x.name)).split(" "), A.NAMEGRAM_L); if (e.fm.indexOf(" ") > 0) { A.FULLNAME[e.fm] = 1; A.FULLNAME_L[low(main(e.x.name))] = 1; } });
    function nm(n) { A.NAMEGRAM[fold(n)] = 1; A.NAMEGRAM_L[low(n)] = 1; }
    (typeof KHU_VUC !== "undefined" ? KHU_VUC : []).forEach(function (a) { nm(a.name); });
    PROV_DATA.forEach(function (p) { nm(p.name); });
    if (typeof SAP_NHAP !== "undefined") Object.keys(SAP_NHAP).forEach(function (k) { SAP_NHAP[k].forEach(nm); });
    (typeof BT_ALIAS !== "undefined" ? BT_ALIAS : []).forEach(function (a) { if (a[0].indexOf(" ") > 0) A.NAMEGRAM[a[0]] = 1; });
    return IDX;
  };

  /* ---------- Tỉnh: tên mới, tên cũ (SAP_NHAP), tên quen gọi (BT_ALIAS) ---------- */
  A.findProv = function (q) {
    var f = fold(q), hit = null;
    function take(id, old, len, alias, kind) { if (!hit || len > hit.len) hit = { prov: provById(id), old: old || "", len: len, alias: alias || "", kind: kind }; }
    PROV_DATA.forEach(function (p) { var n = fold(p.name); if (n && has(f, n)) take(p.id, "", n.length, "", "prov"); });
    if (typeof SAP_NHAP !== "undefined") Object.keys(SAP_NHAP).forEach(function (id) {
      SAP_NHAP[id].forEach(function (o, i) { var on = fold(o); if (on && has(f, on)) take(id, i > 0 ? o : "", on.length + (i > 0 ? 1 : 0), "", i > 0 ? "old" : "prov"); });
    });
    (typeof BT_ALIAS !== "undefined" ? BT_ALIAS : []).forEach(function (a) {
      if (has(f, a[0])) take(a[1], a[2] && SAP_NHAP[a[1]] && SAP_NHAP[a[1]][0] !== a[2] ? a[2] : "", a[0].length + 2, a[0], "alias");
    });
    return hit && hit.prov ? hit : null;
  };
  A.findArea = function (q) { return typeof btAreaFor === "function" ? btAreaFor(q) : null; };
  A.findIsle = function (q) { return typeof btIsleFor === "function" ? btIsleFor(q) : null; };
  /* Câu hỏi chỉ gồm tên 1 nơi (khu, tỉnh, tỉnh cũ): không bắt 1 địa danh lẻ */
  A.isPlaceName = function (rest) {
    var r = fold(rest), r1 = r.replace(/ /g, "");
    if (!r) return false;
    function eq(n) { n = fold(n); return n === r || n.replace(/ /g, "") === r1; }
    if (PROV_DATA.some(function (p) { return eq(p.name); })) return true;
    /* mốc trung tâm tỉnh trùng đúng tên 1 địa danh (Hồ Hoàn Kiếm): để bước địa danh trả mục đó */
    if (PROV_DATA.some(function (p) { return eq(p.anchor || ""); }) && !A.index().some(function (e) { return e.kind === "place" && e.fm === r; })) return true;
    if (typeof SAP_NHAP !== "undefined" && Object.keys(SAP_NHAP).some(function (k) { return SAP_NHAP[k].some(eq); })) return true;
    if (typeof KHU_VUC !== "undefined" && KHU_VUC.some(function (a) { return eq(a.name) || a.exact.some(eq) || a.keys.some(eq); })) return true;
    /* tên quen gọi trùng đúng tên 1 địa danh (Tam Đảo, Mũi Né…): để bước địa danh trả mục đó */
    if (typeof BT_ALIAS !== "undefined" && BT_ALIAS.some(function (a) { return a[0] === r; }) && !A.index().some(function (e) { return e.kind === "place" && e.fm === r; })) return true;
    return false;
  };

  /* Đính chính tiền đề sai: câu hỏi gắn 1 địa danh với tỉnh sai ("Chùa Hương ở Ninh Bình").
     Chỉ đính chính khi tỉnh sai được nêu làm nơi ở của địa danh ("ở/tại <tỉnh>"), không đính
     chính nơi xuất phát ("từ Ninh Bình đi Chùa Hương"). Trả chuỗi HTML đính chính hoặc "". */
  A.dinhChinh = function (q, e) {
    if (!e || !e.prov || !e.x) return "";
    var pv = A.findProv(q);
    if (!pv || pv.prov.id === e.prov.id) return "";
    var f = " " + fold(q) + " ", pn = fold(pv.prov.name);
    if (f.indexOf(" o " + pn + " ") < 0 && f.indexOf(" tai " + pn + " ") < 0) return "";
    return '<p class="ask-old">' + A.esc(main(e.x.name)) + ' ở ' + A.esc(e.prov.name) + ', không phải ' + A.esc(pv.prov.name) + '.</p>';
  };

  /* ---------- Địa danh, món, chỗ ở ---------- */
  /* hp: tên đã đệm sẵn " ... " (e.fmp); ptoks: từng từ đã đệm sẵn.
     pos dừng ngay tại dấu cách cuối của từ vừa khớp (như bản cũ: k + len + 1),
     để từ kề sau vẫn khớp được nhờ dấu cách chung đó. */
  function inOrder(hp, ptoks) { var pos = 0; for (var i = 0; i < ptoks.length; i++) { var k = hp.indexOf(ptoks[i], pos); if (k < 0) return false; pos = k + ptoks[i].length - 1; } return true; }
  function joined(fm, r) { if (r.indexOf(" ") >= 0 || r.length < 4) return false; var w = fm.split(" "); for (var i = 0; i < w.length; i++) { var s = w[i]; for (var j = i + 1; j < w.length && s.length < r.length; j++) { s += w[j]; if (s === r) return true; } } return false; }
  function score(e, r, rt, acc, Rp, rtp, accF) {
    /* chữ người dùng gõ có dấu mà tên cũng có chữ đó (bỏ dấu) thì phải đúng dấu: "mưa" không khớp "múa" */
    for (var i = 0; i < acc.length; i++) { if (e.ftok.indexOf(accF[i]) >= 0 && e.lw.indexOf(acc[i]) < 0) return 0; }
    var fm = e.fm;
    if (fm === r) return 100;
    /* câu gõ chứa trọn tên ("eo gió quy nhơn" chứa "eo gió"): tên phủ càng nhiều câu gõ càng sát */
    if (fm.length >= 4 && Rp.indexOf(e.fmp) >= 0) return 78 + 8 * fm.length / r.length;
    /* tên chứa cụm gõ: cụm phủ càng nhiều phần tên càng sát ("bản giốc" sát "Thác Bản Giốc" hơn "Chùa … Bản Giốc") */
    if (r.length >= 4 && fm.indexOf(r) === 0 && e.fmp.indexOf(Rp) >= 0) return 85 + 3 * r.length / fm.length;
    if (r.length >= 4 && e.fmp.indexOf(Rp) >= 0) return 80 + 8 * r.length / fm.length;
    /* gõ đúng tên phụ trong ngoặc ("Sun World Hòn Thơm" của "Cáp treo Hòn Thơm (Sun World Hòn Thơm)"); e.ffx đã tính sẵn khi dựng chỉ mục */
    if (r.length >= 5 && e.ffx === r) return 82;
    if (r.length >= 5 && e.ffp.indexOf(Rp) >= 0) return 70;
    if (joined(fm, r)) return 75;
    /* đủ các chữ, đúng thứ tự, có chữ xen giữa ("làng hoa sa đéc" / "Làng hoa kiểng Sa Đéc");
       inOrder là hàm thuần nên chỉ gọi 1 lần, không gọi lại 2 lần như trước */
    if (rt.length >= 2 && inOrder(e.fmp, rtp)) return rt.length >= 3 ? 60 + 20 * rt.length / fm.split(" ").length : 50;
    return 0;
  }
  /* câu gõ nêu 1 tỉnh hoặc khu, và mục e không nằm ở tỉnh đó */
  function nKhac(q, e) { var ar = A.findArea(q), pv = A.findProv(q), id = ar ? ar.prov : pv ? pv.prov.id : ""; return !!id && id !== e.prov.id; }
  A.nhomDeNham = function (e) {
    var G = typeof BT_DE_NHAM !== "undefined" ? BT_DE_NHAM : [];
    for (var i = 0; i < G.length; i++) if (G[i].some(function (m) { return m[0] === e.prov.id && m[1] === e.x.id; })) return G[i];
    return null;
  };
  A.ghiDeNham = function (e) { var g = A.nhomDeNham(e), m = g && g.filter(function (m) { return m[0] === e.prov.id && m[1] === e.x.id; })[0]; return m ? m[2] : ""; };
  /* "cáp treo" là loại dịch vụ, không phải tên 1 nơi: nhiều điểm có cáp treo nhưng chỉ Hòn Thơm mang chữ này trong tên,
     nên trước đây "vé cáp treo Fansipan", "cáp treo Sa Pa" đều ra Hòn Thơm. Tìm theo phần còn lại của câu:
     tên địa danh → khu, tỉnh → không nêu nơi thì hỏi lại. Chỉ tính nơi dữ liệu có ghi giá cáp treo. */
  function coCapTreo(e) { return e.kind === "place" && (/^cap treo /.test(e.fm) || /cáp treo[^.;]*\d/i.test(e.x.price || "")); }
  function capTreo(rest, opt) {
    var con = low(rest).replace(/(^|\s)(cáp|cap) treo(?=\s|$)/g, " ").replace(/\s+/g, " ").trim();
    var ds = A.index().filter(function (e) { return coCapTreo(e) && (!opt.prov || e.prov.id === opt.prov.id); });
    function ra(L) { return L.length ? { best: L[0], s: 96, cands: L, ambiguous: L.length > 1, all: L.map(function (e) { return { e: e, s: 96 }; }), capTreo: 1 } : null; }
    if (con && !A.isPlaceName(con)) {
      var it = A.findItem(con, { prov: opt.prov, kinds: ["place"] });
      if (it && it.s >= 80) { var c = it.cands.filter(coCapTreo); return c.length ? ra(c) : it; }
      /* câu còn chữ thừa ("cáp treo và tàu hỏa fansipan", "fansipan 2 ngày có cáp treo"): dò từng cụm 4 → 1 chữ, chỉ trong các nơi có cáp treo;
         cụm 1 chữ phải từ 6 ký tự ("fansipan") để không khớp chữ chung */
      var w = fold(con).split(" ");
      for (var k = Math.min(4, w.length); k >= 1; k--) {
        var c2 = ds.filter(function (e) {
          for (var i = 0; i + k <= w.length; i++) { var t = w.slice(i, i + k).join(" "); if ((k > 1 ? t.length >= 5 : t.length >= 6) && has(e.fm, t) && !A.isPlaceName(t) && !/^(khu|dinh|nui|chua|den|sun world|khu du lich|khu di tich|du lich|di tich|quan the|quan the chua|cap treo)$/.test(t)) return true; }
          return false;
        });
        if (c2.length) return ra(c2);
      }
    }
    var ar = A.findArea(rest), pv = A.findProv(rest);
    if (ar) return ra(ds.filter(function (e) { var a = typeof btAreaOfPlace === "function" ? btAreaOfPlace(e.prov, e.x) : null; return a && a.id === ar.id; }));
    if (pv) return ra(ds.filter(function (e) { return e.prov.id === pv.prov.id; }));
    return ra(ds);
  }
  /* Trả {best, cands, ambiguous}. prov: chỉ xét trong tỉnh đó (khi câu hỏi nêu tỉnh). */
  A.findItem = function (rest, opt) {
    opt = opt || {};
    var r = fold(rest); if (r.length < 3) return null;
    if (!opt.retry && has(r, "cap treo") && !has(r, "cap treo hon thom") && (!opt.kinds || opt.kinds.indexOf("place") >= 0)) return capTreo(rest, opt);
    var rt = r.split(" "), acc = opt.noAcc ? [] : low(rest).split(" ").filter(function (t) { return A.marked(t); });
    /* dạng bỏ dấu của các chữ có dấu, tính 1 lần (không gọi fold() lại cho từng mục như trước) */
    var accF = acc.map(function (t) { return fold(t); });
    /* chuỗi đệm sẵn, tính 1 lần cho cả lần quét (không cấp phát lại cho từng mục như trước) */
    var Rp = " " + r + " ", rtp = rt.map(function (t) { return " " + t + " "; });
    var out = [];
    A.index().forEach(function (e) {
      if (opt.prov && e.prov.id !== opt.prov.id) return;
      if (opt.kinds && opt.kinds.indexOf(e.kind) < 0) return;
      var s = score(e, r, rt, acc, Rp, rtp, accF); if (!s) return;
      if (e.kind === "dish") s -= 3; else if (e.kind === "stay") s -= 10;
      out.push({ e: e, s: s });
    });
    /* không thấy: bỏ danh từ chung đầu câu gõ rồi thử lại ("động Hương Tích" → "Hương Tích", "khu du lịch Tam Chúc" → "Tam Chúc") */
    var low1 = !out.length || out.reduce(function (m, o) { return Math.max(m, o.s); }, 0) < 70;
    if (low1 && !opt.retry) {
      var r2 = r.replace(/^(cap treo|sun world|vinwonders|khu du lich|khu di tich|khu|dong|dao|hon|chua|thac|nui|ho|bai bien|bai|bien|den|lang|cho|hang|dinh|cau|pho co|bao tang|deo) /, "");
      /* phần còn lại là tên tỉnh/khu ("biển Quy Nhơn") thì không thử lại: đó là hỏi cả vùng, không phải 1 mục */
      if (r2 !== r && r2.split(" ").length >= 2 && !A.isPlaceName(r2)) { var lw2 = low(rest).split(" "); var again = A.findItem(lw2.slice(lw2.length - r2.split(" ").length).join(" "), Object.assign({}, opt, { retry: 1 })); if (again && again.s >= 80 && !again.ambiguous) return again; }
    }
    /* không thấy: bỏ dần tối đa 2 chữ cuối câu gõ ("chùa một cột huế phải" → "chùa một cột"):
       tên tỉnh/từ hỏi dính cuối câu không được chặn việc tìm địa danh.
       Ngưỡng nhận 80 (không phải 70): khớp inOrder ở mức sàn 70 toàn là khớp trùng
       từ chung ("du lịch điện" khớp "Khu du lịch Long Điền Sơn") — từng trả nhầm tỉnh. */
    if (low1 && !opt.retry) {
      var tk = r.split(" ");
      for (var d = 1; d <= 2 && tk.length - d >= 2; d++) {
        var r3 = tk.slice(0, tk.length - d).join(" ");
        if (A.isPlaceName(r3)) continue;
        var ag = A.findItem(r3, Object.assign({}, opt, { retry: 1 }));
        /* phần còn lại chỉ khớp một khúc tên, mà câu gõ nêu tỉnh/khu khác ("làng gốm ... Đà Lạt"): đó là nơi khác, không nhận */
        if (ag && ag.s < 95 && ag.best.fm !== r3 && nKhac(rest, ag.best)) continue;
        if (ag && ag.s >= 80 && !ag.ambiguous) return ag;
      }
    }
    /* gõ sai dấu (à thay vì ù: "chuà hương"): thử lại không kiểm dấu, chỉ khi cách có dấu không ra */
    if (low1 && !opt.retry && !opt.noAcc) {
      var ag2 = A.findItem(rest, Object.assign({}, opt, { retry: 1, noAcc: 1 }));
      if (ag2 && ag2.s >= 80 && !ag2.ambiguous) return ag2;
    }
    if (!out.length) return null;
    out.sort(function (a, b) { return b.s - a.s; });
    var top = out[0].s, tie = out.filter(function (o) { return o.s >= top - 1 && o.s >= 70; });
    /* tên nằm trong bảng dễ nhầm (ai/de-nham.js) mà câu hỏi không nêu tỉnh: kéo cả nhóm vào để hỏi lại */
    if (!opt.prov && top >= 85) {
      var g = A.nhomDeNham(out[0].e);
      if (g) out.forEach(function (o) { if (tie.indexOf(o) < 0 && g.some(function (m) { return m[0] === o.e.prov.id && m[1] === o.e.x.id; }) && o.s >= 70 && has(o.e.fm, r)) tie.push(o); });
    }
    /* hòa điểm giữa các mục khác tên chính hoặc khác tỉnh = mơ hồ */
    var names = {}; tie.forEach(function (o) { names[o.e.fm + "|" + o.e.prov.id] = 1; });
    return { best: out[0].e, s: top, cands: tie.map(function (o) { return o.e; }), ambiguous: Object.keys(names).length > 1, all: out };
  };
})(BTAI);
