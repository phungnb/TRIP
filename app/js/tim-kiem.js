/* Bộ tìm kiếm chung cho ô tìm Khám phá, trang Điểm đến, ô điểm đến khi lập kế hoạch.
   Trả về danh sách đã xếp hạng, KHÔNG tự mở kết quả nào.
   Xếp hạng: trùng tên 100 > tên bắt đầu bằng cụm gõ 85 > tên chứa nguyên cụm 75 > đủ các từ 50.
   Lượt 1 khớp chặt theo dấu (wordMatch: gõ "mưa" không ra "múa rối").
   Chỉ khi lượt 1 trống và gõ từ 2 từ trở lên mới thử lượt 2 bỏ dấu (gõ "Mã Pì Lèng" vẫn ra "Mã Pí Lèng").
   Tên tỉnh cũ (Quảng Nam, Bình Định...) trả về tỉnh mới, ghi rõ "… cũ nay thuộc …". */
(function () {
  var SYN = [["vinpearl", "vinwonders"], ["cau vang", "ba na"], ["dai noi", "kinh thanh hue"],
    ["sai gon", "ho chi minh"], ["tp hcm", "ho chi minh"], ["tphcm", "ho chi minh"], ["hcm", "ho chi minh"],
    ["hang son doong", "son doong"], ["dong phong nha", "phong nha"], ["van don", "quan lan"], ["dat mui", "mui ca mau"]];
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }
  function norm(s) { return " " + fold(s).replace(/[^a-z0-9]+/g, " ").trim() + " "; }
  function variants(q) {
    var f = norm(q).trim(), out = [{ q: q, f: f, pen: 0 }];
    SYN.forEach(function (p) {
      [0, 1].forEach(function (i) {
        var a = p[i], b = p[1 - i], pad = " " + f + " ";
        if (pad.indexOf(" " + a + " ") >= 0) { var nf = pad.replace(" " + a + " ", " " + b + " ").trim(); out.push({ q: nf, f: nf, pen: 5 }); }
      });
    });
    return out;
  }
  function phraseScore(name, f) {
    var fn = norm(name), fq = " " + f + " ";
    if (fn === fq) return 100;
    if (fn.indexOf(fq) === 0) return 85;
    if (fn.indexOf(fq) >= 0) return 75;
    return 0;
  }
  /* Các từ gõ phải nằm trong TÊN CHÍNH (trước ngoặc) và đúng thứ tự: "Hội Vân" không khớp "Đầm Vân Hội",
     "Bình Ba" không khớp "Núi Bà Rá (Bình Phước cũ)" vì chữ "Bình" chỉ nằm trong ngoặc */
  function inOrder(name, f) {
    var fn = norm(String(name).split(" (")[0]), toks = f.split(" "), pos = 0;
    for (var i = 0; i < toks.length; i++) { var k = fn.indexOf(" " + toks[i] + " ", pos); if (k < 0) return false; pos = k + toks[i].length + 1; }
    return true;
  }
  /* Gõ liền 2 từ thành 1 ("sapa", "phuquoc"): khớp khi ghép các từ liền nhau của tên ra đúng chữ đó */
  function joined(name, f) {
    if (f.indexOf(" ") >= 0 || f.length < 4) return false;
    var w = norm(name).trim().split(" ");
    for (var i = 0; i < w.length; i++) { var s = w[i]; for (var j = i + 1; j < w.length && s.length < f.length; j++) { s += w[j]; if (s === f) return true; } }
    return false;
  }
  function scoreName(name, v, loose) {
    if (!loose) {
      if (typeof wordMatch === "function" && !wordMatch(name, v.q)) return joined(name, v.f) ? 75 : 0;
      var p0 = phraseScore(name, v.f);
      if (p0) return p0;
      return inOrder(name, v.f) ? 50 : 0;
    }
    var ps = phraseScore(name, v.f);
    if (ps) return ps - 10;
    return inOrder(name, v.f) ? 40 : 0;
  }
  function oldNameHits(q) {
    var out = [], f = norm(q).trim();
    if (typeof SAP_NHAP === "undefined" || f.length < 4) return out;
    Object.keys(SAP_NHAP).forEach(function (pid) {
      SAP_NHAP[pid].forEach(function (nm, k) {
        if (k > 0 && norm(nm).trim() === f) out.push({ pid: pid, old: nm });
      });
    });
    return out;
  }
  function run(q, loose) {
    var res = [], seen = {};
    function add(kind, prov, x, s, extra) {
      var key = kind + "|" + prov.id + "|" + (x ? x.id : "");
      if (seen[key] != null && res[seen[key]].s >= s) return;
      var item = { kind: kind, prov: prov, x: x, s: s };
      if (extra) for (var k in extra) item[k] = extra[k];
      if (seen[key] != null) res[seen[key]] = item; else { seen[key] = res.length; res.push(item); }
    }
    var vs = variants(q);
    vs.forEach(function (v) {
      (typeof DESTINATIONS !== "undefined" ? DESTINATIONS : []).forEach(function (d) {
        var prov = provById(d.provId || d.id); if (!prov) return;
        var s = Math.max(scoreName(d.name, v, loose), scoreName(prov.name, v, loose));
        if (s >= 75) add("prov", prov, null, s - v.pen);
      });
      PROV_DATA.forEach(function (prov) {
        prov.places.forEach(function (x) { var s = scoreName(x.name, v, loose); if (s) add("place", prov, x, s - v.pen); });
        prov.dishes.forEach(function (x) { var s = scoreName(x.name, v, loose); if (s) add("dish", prov, x, s - v.pen - 3); });
        prov.stays.forEach(function (x) { var s = scoreName(x.name, v, loose); if (s) add("stay", prov, x, s - v.pen - 10); });
      });
    });
    return res;
  }
  var ORDER = { area: -1, prov: 0, place: 1, dish: 2, stay: 3 };
  window.btSearch = function (q) {
    q = String(q || "").trim();
    if (!q || typeof PROV_DATA === "undefined") return [];
    var res = run(q, false), loose = false;
    /* Bỏ dấu chỉ khi gõ từ 2 từ trở lên: 1 từ ngắn như "mưa" bỏ dấu sẽ khớp nhầm "múa" */
    if (!res.length && norm(q).trim().split(" ").length >= 2) { res = run(q, true); loose = res.length > 0; }
    oldNameHits(q).forEach(function (o) {
      var prov = provById(o.pid);
      if (prov && !res.some(function (r) { return r.kind === "prov" && r.prov.id === prov.id; }))
        res.push({ kind: "prov", prov: prov, x: null, s: 95, oldName: o.old });
    });
    /* Gõ tên thành phố trung tâm của tỉnh (Nha Trang, Pleiku, Hạ Long, Sa Pa…): thẻ tỉnh lên đầu */
    /* so có dấu khi người dùng gõ có dấu: "Vĩnh Phúc" không được khớp "Vinh" */
    var marked = /[^\x00-\x7f]/.test(q);
    function low(t) { return " " + String(t || "").toLowerCase().normalize("NFC").replace(/[^0-9a-zà-ỹđ]+/g, " ").trim() + " "; }
    var fq = marked ? low(q) : norm(q);
    PROV_DATA.forEach(function (prov) {
      var EXTRA = { "tp-ho-chi-minh": ["Sài Gòn", "Hồ Chí Minh"], "dong-thap": ["Cao Lãnh"], "nghe-an": ["Cửa Lò"], "thanh-hoa": ["Sầm Sơn"] };
      [String(prov.id === "lam-dong" ? "Đà Lạt" : (prov.anchor || ""))].concat(EXTRA[prov.id] || []).join("/").split("/").forEach(function (an) {
        an = an.replace(/\(.*?\)/g, "").replace(/^\s*(TP|Thành phố)\s+/i, "");
        var k = (marked ? low(an) : norm(an)).trim();
        if (k.length >= 4 && fq.indexOf(" " + k + " ") >= 0 && !res.some(function (r) { return r.kind === "prov" && r.prov.id === prov.id; }))
          res.push({ kind: "prov", prov: prov, x: null, s: 98 });
      });
    });
    /* Tên thành phố du lịch nằm trong tỉnh mới (Quy Nhơn, Phú Quốc, Vũng Tàu…): thẻ khu lên đầu, kèm mọi địa danh của khu */
    var area = window.btAreaFor ? btAreaFor(q) : null, ap = area && provById(area.prov);
    if (ap) {
      res.push({ kind: "area", prov: ap, area: area, x: null, s: 99 });
      btAreaPlaces(area).forEach(function (x) {
        if (!res.some(function (r) { return r.kind === "place" && r.prov.id === ap.id && r.x.id === x.id; })) res.push({ kind: "place", prov: ap, x: x, s: 70 });
      });
    }
    /* Gõ theo nhóm ("làng nghề", "làng hoa Huế", "xưởng thủ công Bắc Ninh"): trả mọi địa danh cùng chủ đề,
       có tên tỉnh (mới hoặc cũ) trong câu thì chỉ lấy tỉnh đó */
    var nq = norm(q), THEME = [["lang-nghe", /lang nghe truyen thong|lang nghe|xuong thu cong|nghe thu cong|nghe truyen thong/],
      ["lang-hoa", /lang hoa|vuon hoa|cay canh|hoa kieng|cay kieng/],
      ["chua-thap", /chua chien|den chua|thap cham|thap co|chua|den|thap/],
      ["suoi-thac", /suoi khoang nong|suoi nuoc nong|suoi khoang|thac nuoc|suoi thac|suoi|thac/]];
    /* chỉ khi câu gõ là tên nhóm (có thể kèm tên tỉnh và vài từ nối): "chùa Huế", "suối thác Lâm Đồng".
       Gõ tên riêng ("Chùa Thiên Mụ") thì không bung cả nhóm. */
    var only = PROV_DATA.filter(function (prov) {
      var names = [prov.name].concat((typeof SAP_NHAP !== "undefined" && SAP_NHAP[prov.id]) || []);
      return names.some(function (nm) { var k = norm(nm).trim(); return k.length >= 3 && nq.indexOf(" " + k + " ") >= 0; });
    });
    var rest = nq, oldHit = {};
    only.forEach(function (prov) { [prov.name].concat((typeof SAP_NHAP !== "undefined" && SAP_NHAP[prov.id]) || []).forEach(function (nm, i) { var k = " " + norm(nm).trim() + " "; if (rest.indexOf(k) >= 0 && nm !== prov.name) oldHit[prov.id] = nm; rest = rest.split(k).join(" "); }); });
    THEME.forEach(function (t) {
      var m = (" " + rest + " ").replace(/\s+/g, " ").match(new RegExp(" (" + t[1].source + ") "));
      if (!m) return;
      var left = (" " + rest + " ").replace(" " + m[1] + " ", " ").replace(/ (o|tai|cac|nhung|dep|noi tieng|gan|va|di) /g, " ").replace(/ (o|tai|cac|nhung|dep|noi tieng|gan|va|di) /g, " ").trim();
      if (left) return;
      (only.length ? only : PROV_DATA).forEach(function (prov) {
        var on = oldHit[prov.id];
        prov.places.forEach(function (x) {
          /* gõ tên tỉnh cũ ("chùa Bình Định"): chỉ lấy điểm thuộc vùng tỉnh cũ đó */
          if (on && x.old_prov !== on && (x.address || "").indexOf(on) < 0 && x.name.indexOf(on) < 0) return;
          if (x.theme === t[0] && !res.some(function (r) { return r.kind === "place" && r.x && r.x.id === x.id; })) res.push({ kind: "place", prov: prov, x: x, s: 72 });
        });
      });
    });
    res.sort(function (a, b) { return (b.s - a.s) || (ORDER[a.kind] - ORDER[b.kind]); });
    res.loose = loose;
    return res;
  };
  /* Thẻ kết quả dùng chung */
  window.btPlanArea = function (id) {
    var a = btAreaById(id), p = a && provById(a.prov); if (!p) return;
    searchDestId = p.appId; searchDestText = a.name; syncDestInputs(a.name, null); startPlan();
  };
  window.btSearchCard = function (r) {
    if (r.kind === "area") {
      var a = r.area, n = btAreaPlaces(a).length;
      return '<div class="card"><div class="body"><h3>' + esc(a.name) + ' · ' + esc(r.prov.name) + '</h3><p class="muted">' +
        (a.old && a.old !== r.prov.name ? 'Từ 01/07/2025, ' + esc(a.old) + ' cũ sáp nhập vào ' + esc(r.prov.name) + '. ' : 'Khu du lịch thuộc ' + esc(r.prov.name) + '. ') +
        n + ' địa danh ở khu này xếp ngay bên dưới. Lập kế hoạch sẽ xếp lịch và tính tiền đi tới ' + esc(a.name) + ', không phải tới ' + esc(r.prov.anchor || r.prov.name) + '.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn btn-primary" onclick="btPlanArea(\'' + a.id + '\')">Lập kế hoạch đi ' + esc(a.name) + '</button>' +
        '<button class="btn btn-ghost" onclick="openProvDetail(\'' + r.prov.id + '\')">Cẩm nang ' + esc(r.prov.name) + '</button></div></div></div>';
    }
    if (r.kind === "prov") {
      if (r.oldName) return '<button class="card" onclick="openProvDetail(\'' + r.prov.id + '\')"><div class="body"><h3>' + esc(r.oldName) + ' cũ nay thuộc ' + esc(r.prov.name) + '</h3><p class="muted">Từ 01/07/2025, ' + esc(r.oldName) + ' sáp nhập vào ' + esc(r.prov.name) + '. Bấm để xem cẩm nang ' + esc(r.prov.name) + '.</p></div></button>';
      var d = DESTINATIONS.filter(function (x) { return (x.provId || x.id) === r.prov.id; })[0];
      return d ? destCard(d) : "";
    }
    if (r.kind === "place") return provPlaceCard(r.x, r.prov, true);
    if (r.kind === "dish") return provDishCard(r.x, r.prov, true);
    return provStayCard(r.x, r.prov, true);
  };
})();
