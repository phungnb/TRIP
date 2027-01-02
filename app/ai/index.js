/* BuiTrip AI — đường đi của 1 câu hỏi: chuẩn hóa → thực thể → ý định → lấy dữ liệu → ghép câu / câu dự phòng.
   Chạy hoàn toàn trên máy, không gọi mạng. window.askBuiTrip(q) trả { html, kind, intent, ent, ms }.
   kind: item | area | isle | prov | belongs | compare | askback | general | faq | fallback. */
(function (A) {
  var GENERAL = /\b(nen di dau|di dau choi|cuoi tuan|di choi dau|du lich dau|di dau dep|goi y di dau|dang di dau|nen du lich o dau)\b/;
  var SPLIT = /\s+(?:và|va|với|voi|hay là|hay la|hay|vs\.?|so với|so voi|hoặc|hoac|khác|khac)\s+/i;
  function entOf(q) {
    var isle = A.findIsle(q), area = A.findArea(q), prov = A.findProv(q);
    return { isle: isle, area: area, prov: prov };
  }
  /* gõ có dấu thì chỉ nhận "từ"/"đi" có dấu ("Hẻm Tu Sản" không phải "từ Sản") */
  function unmark(re, q) { return A.marked(q) ? new RegExp(re.source.replace(/\(\?:từ\|tu\)/g, "từ").replace(/\|di\|/g, "|").replace(/\|toi\|/g, "|").replace(/\|den\|/g, "|").replace(/\|vao\|/g, "|").replace(/\|len\|/g, "|").replace(/\|bang gi\|/g, "|").replace(/\|mat bao lau\|/g, "|").replace(/\|het bao nhieu\|/g, "|"), re.flags) : re; }
  /* "tu" trong tên ("nhà tù", "Hẻm Tu Sản") gõ không dấu trùng "từ": chỉ coi là nơi xuất phát khi phần sau là tỉnh/khu có thật */
  function isFrom(s) { var e = entOf(s); return !!(e.area || e.prov); }
  function destPart(q) {
    var m = q.match(unmark(/^(.*?)(?:^|\s)(?:từ|tu)\s+(.{2,40}?)\s+(?:đi|di|tới|toi|đến|den|ra|vào|vao|lên|len|về)\s+(.+)$/i, q));
    if (m && isFrom(m[2])) return (m[1] + " " + m[3]).trim();
    m = q.match(unmark(/^(.*(?:^|\s)(?:đi|di|tới|toi|đến|den|ra|vào|vao|lên|len|về)\s+.{2,40}?)\s+(?:từ|tu)\s+(.{2,40}?)(\s+(?:bằng gì|bang gi|mất bao lâu|mat bao lau|hết bao nhiêu|het bao nhieu|bao xa).*)?$/i, q));
    if (m && isFrom(m[2])) return (m[1] + (m[3] || "")).trim();
    /* "tour ... khởi hành từ Sài Gòn": nơi hỏi là phần trước */
    m = q.match(/^(.*?)[\s,]+(?:khởi hành|xuất phát|khoi hanh|xuat phat)\s+(?:từ|tu)\s+(.{2,40}?)(?:\s+(?:ngày|ngay|lúc|luc)\b.*)?$/i);
    if (m && isFrom(m[2])) return m[1].trim();
    /* "mình ở Bình Dương, muốn lên Đà Lạt nên đi xe gì": nơi cần trả lời là Đà Lạt */
    m = q.match(/(?:^|\s)(?:ở|o|tại|tai)\s+([^,]{2,30}?)[\s,]+(?:muốn|muon|định|dinh|tính|tinh)\s+((?:đi|di|tới|toi|đến|den|ra|vào|vao|lên|len|xuống|xuong|về|ve|qua)\s+.+)$/i);
    if (m && isFrom(m[1]) && isFrom(m[2])) return m[2].trim();
    return q;
  }
  function outOfDomain(I, q) {
    var f = A.fold(q);
    /* "mua vé số", "visa mất bao lâu": "mua" không phải "mưa", "bao" không phải "bão" */
    var ft = f.replace(/\bbao (nhieu|lau|xa|gio)\b/g, " ").replace(/\bmua (ve|dat|nha|lo|manh|can|may)\b/g, " ");
    if (A.marked(q) && !/(^|\s)mưa(\s|$|[?.,!])/i.test(q)) ft = ft.replace(/\bmua\b/g, " ");
    var E = entOf(q), ar = E.area, pv = E.prov && E.prov.prov;
    var topic = /\b(tim viec|viec lam|ban nha|mua nha|mua dat|ban dat|hoc lai xe|sua dien thoai|ship hang|gui hang|lam ho chieu|visa|dai han|dat nen|ve so (kien thiet|trung|vietlott|o dau)|thue nha (nguyen can|theo thang)|nha tro|thue tro|tuyen (dung|nhan vien|cong nhan)|(di|ra|du lich) nuoc ngoai)\b/.test(f) ? "offtopic" : /\b(so dien thoai|sdt|so dt|hotline)\b/.test(f) ? "phone" : /\b(may gio chay|lich chay|gio xe chay)\b/.test(f) ? "xe" : /\bphao hoa\b/.test(f) ? "event" :
      /\b(thoi tiet|troi|du bao|mua|suong mu|nang|lanh|ret|nong|bao)\b/.test(ft) && !/\bgia\b/.test(f) ? "weather" : /\b(dat|book)\b/.test(f) && !/\b(ma giam gia|voucher)\b/.test(f) ? "booking" :
      /\b(hom nay|bay gio|luc nay)\b/.test(f) && /\bgia\b/.test(f) ? "pricenow" : "offtopic";
    var WHAT = { weather: "thời tiết theo ngày", booking: "đặt chỗ hộ", phone: "số điện thoại của từng cơ sở (app không ghi số để tránh sai)", xe: "giờ chạy của từng nhà xe", event: "lịch sự kiện, pháo hoa theo năm", pricenow: "giá theo thời điểm hiện tại", offtopic: "câu hỏi ngoài du lịch trong nước" };
    if (topic === "offtopic") ar = pv = null;
    return { kind: "fallback", html: A.fallback({ topic: topic, area: ar, prov: pv, what: WHAT[topic], asked: q }) };
  }
  function route(q, I, rest, ctxEnt) {
    var f = A.fold(q);
    if (I.intent === "ngoai_mien") return outOfDomain(I, q);
    /* "mua nước mắm xách lên máy bay có bị giữ lại không": hỏi quy định của hãng bay, app không có; nói thẳng thay vì đưa danh sách đồ mang đi chơi */
    if (I.intent === "mang" && /\b(mang|xach|dem|gui|ky gui|dong goi|dong thung)\b.{0,60}\b(len|gui|qua) (may|tau) bay\b|\b(mang|ky gui)\b.{0,40}\bmay bay ve\b/.test(A.fold(q)) && !/\b(mac|ao khoac|ao am|chong say|say xe|mang (theo )?(nhung )?(do )?gi)\b/.test(A.fold(q)))
      return { kind: "fallback", html: A.fallback({ what: "quy định mang đồ lên máy bay", asked: q, how: ["Mở mục Hành lý trên trang web của hãng bay ghi trên vé để xem đồ nào được xách tay, đồ nào phải ký gửi, đồ nào không nhận chở.", "Đồ lỏng, có mùi hoặc dễ vỡ: hỏi quầy làm thủ tục của hãng trước khi đóng gói."] }), ent: null };
    var E = ctxEnt || entOf(q);
    /* vé máy bay theo ngày cụ thể: không có trong dữ liệu */
    if (/\b(ngay \d{1,2}(?! dem\b)|\d{1,2} \d{1,2}|thang \d{1,2} nam)\b/.test(f) && I.mode === "bay" && I.intent !== "lichtrinh" && /\b(gia|ve|bao nhieu)\b/.test(f))
      return { kind: "fallback", html: A.fallback({ area: E.area, prov: E.prov && E.prov.prov, topic: "flightdate", what: "giá vé máy bay theo ngày cụ thể", asked: q }) };
    if (I.intent === "thuoc_tinh") {
      /* địa danh, món có tên chứa tên tỉnh khác (Viện Hải dương học, Phố đi bộ Nguyễn Huệ): trả tỉnh của mục đó */
      var ti = rest && !A.isPlaceName(rest) ? A.findItem(rest) : null;
      if (ti && ti.s >= 95 && !ti.ambiguous) { var te = ti.best; return { kind: "item", html: '<p class="ask-old">' + A.esc(te.x.name.split(" (")[0]) + ' thuộc ' + A.esc(te.prov.name) + '.</p>' + A.answerItem(te, []), ent: { item: te, prov: te.prov.id } }; }
      if (E.prov && (E.prov.old || E.prov.kind === "alias" || !E.area)) return { kind: "belongs", html: A.answerBelongs(E.prov, I), ent: { prov: E.prov.prov.id } };
      /* "đảo Phú Quý trực thuộc tỉnh nào": trước đây trả cách ra đảo */
      if (E.isle && !E.area && provById(E.isle.prov)) { var ip = provById(E.isle.prov); return { kind: "belongs", html: '<p class="ask-old">Đảo ' + A.esc(E.isle.name) + ' thuộc ' + A.esc(ip.name) + '.</p>' + A.answerIsle(E.isle, I), ent: { isle: E.isle.id } }; }
      if (E.area) { var ap = provById(E.area.prov); return { kind: "belongs", html: A.answerBelongs({ prov: ap, old: E.area.old && E.area.old !== ap.name ? E.area.old : "", alias: "", kind: "area" }, I), ent: { area: E.area.id } }; }
    }
    /* so sánh 2 nơi */
    if (!ctxEnt && (I.intent === "so_sanh" || SPLIT.test(q))) {
      var parts = q.replace(/^.*?(so sánh|so sanh)\s+/i, "").replace(/\s+(như thế nào|nhu the nao|thế nào|the nao|ra sao)\s*\??$/i, "").split(SPLIT);
      if (parts.length >= 2) {
        var L = entOf(parts[0]), R = entOf(parts.slice(1).join(" "));
        var l = L.area ? { area: L.area } : L.prov ? { prov: L.prov.prov } : null, r = R.area ? { area: R.area } : R.prov ? { prov: R.prov.prov } : null;
        if (l && r && (l.area || l.prov) !== (r.area || r.prov)) return { kind: "compare", html: A.answerCompare(l, r, I), ent: l.area ? { area: l.area.id, prov: l.area.prov } : { prov: l.prov.id } };
      }
    }
    if (!ctxEnt && GENERAL.test(f) && !E.area && !E.prov && !E.isle) return { kind: "general", html: A.answerGeneral(I) };
    if (I.intent === "hub") {
      var hi = !E.isle && !E.area && rest && !A.isPlaceName(rest) ? A.findItem(rest, { kinds: ["place"] }) : null, T = null;
      if (hi && hi.s >= 80 && !hi.ambiguous) { var ha = typeof btAreaOfPlace === "function" ? btAreaOfPlace(hi.best.prov, hi.best.x) : null; T = { item: hi.best, area: ha, prov: hi.best.prov }; }
      else if (E.isle) T = { isle: E.isle, prov: provById(E.isle.prov) };
      else if (E.area) T = { area: E.area, prov: provById(E.area.prov) };
      else if (E.prov) T = { prov: E.prov.prov, alias: E.prov.alias ? (rest || "").replace(/\s*(sân bay|ga tàu|ga)\s*/g, " ").trim() : "" };
      if (T) return { kind: "hub", html: A.answerHub(T, I), ent: T.item ? { item: T.item, prov: T.prov.id } : T.isle ? { isle: T.isle.id } : T.area ? { area: T.area.id, prov: T.area.prov } : { prov: T.prov.id } };
    }
    /* món, địa danh mang tên đảo ("Cháo hàu Côn Đảo"): gõ trọn tên mục thì trả mục, không trả đảo */
    var pre = E.isle && !ctxEnt && rest && !A.isPlaceName(rest) ? A.findItem(rest) : null;
    if (pre && pre.s >= 95 && !pre.ambiguous && pre.best.fm.length > A.fold(E.isle.name).length) E = { isle: null, area: E.area, prov: E.prov };
    /* thẻ đảo trả cách ra đảo: chỉ dùng khi hỏi đi đến hoặc chỉ nêu tên đảo; hỏi mùa, ăn, mang gì, khẩn cấp ở đảo thì trả theo khu/tỉnh */
    if (E.isle && (E.isle.ban || I.intent === "diden" || I.intent === "mua" || I.intent === "didau" || !I.intent && !I.want.length)) return { kind: "isle", html: A.answerIsle(E.isle, I), ent: { isle: E.isle.id } };
    /* địa danh, món, chỗ ở */
    var it = null;
    if (ctxEnt && ctxEnt.item) it = { best: ctxEnt.item, s: 100, cands: [ctxEnt.item] };
    else if (rest && (!A.isPlaceName(rest) || I.intent !== "chiphi" && (I.want.indexOf("price") >= 0 || I.want.indexOf("hours") >= 0))) it = A.findItem(rest);
    /* "vé Hội An": tên khu trùng tên thị trấn có phố cổ → hỏi phố cổ, không lấy mục khác chứa tên đó (Chợ Hội An) */
    if (it && E.area && rest && it.best.fm !== A.fold(rest)) { var pc = A.findItem("phố cổ " + rest); if (pc && pc.s >= 95 && !pc.ambiguous) it = pc; }
    var strong = it && it.s >= (I.intent && I.intent !== "didau" ? (it.ambiguous ? 85 : 80) : 70);
    if (it && strong && !(I.intent === "diden" && I.mode && it.best.kind !== "place")) {
      if (it.ambiguous && E.prov) { var c = it.cands.filter(function (e) { return e.prov.id === E.prov.prov.id; }); if (c.length) it = { best: c[0], s: it.s, cands: c, ambiguous: c.length > 1 && c.some(function (e) { return e.fm !== c[0].fm; }) }; }
      if (it.ambiguous && !ctxEnt) return { kind: "askback", html: A.askBack(it.cands, ""), ent: null };
      var e = it.best, ent = { item: e, prov: e.prov.id };
      /* đính chính tiền đề sai: câu khẳng định địa danh thuộc tỉnh X mà dữ liệu nói tỉnh Y
         ("Chùa Hương ở Ninh Bình") thì đáp án bắt đầu bằng câu đính chính */
      var dc = A.dinhChinh ? A.dinhChinh(q, e) : "";
      var treEm = /\b(tre em|tre nho|tre con|em be|be nho)\b/.test(A.fold(q));
      if (e.kind === "place" && ["diden", "dilai", "chiphi", "mang", "angi", "odau", "lichtrinh", "khancap", "chatchem", "mua_mua"].indexOf(I.intent) >= 0) {
        var pa = typeof btAreaOfPlace === "function" ? btAreaOfPlace(e.prov, e.x) : null;
        if (pa) return { kind: "area", html: dc + A.answerArea(pa, I, e.x.name.split(" (")[0]), ent: ent };
        var lead = '<p class="ask-old">' + A.esc(e.x.name.split(" (")[0]) + ' thuộc ' + A.esc(e.prov.name) + (e.x.dist != null && typeof placeDistLabel === "function" ? ', ' + A.esc(placeDistLabel(e.x)).replace(/^C/, "c").replace(/^N/, "n") : '') + '.' + (e.x.price ? ' Giá vé tham khảo: ' + A.esc(e.x.price) + '.' : '') + (e.x.note && /tàu|thuyền|ca nô|đò|xe|đường/i.test(e.x.note) ? ' ' + A.esc(e.x.note) : '') + ' Cách đi tới ' + A.esc(e.prov.name) + ' bên dưới.</p>' + (I.intent === "diden" ? '' : '');
        /* đi từ chính tỉnh đó (từ TP.HCM đi Cần Giờ): tuyến liên tỉnh vô nghĩa, trả cách đi lại trong tỉnh */
        var FROMP = { sg: "tp-ho-chi-minh", hn: "ha-noi", dn: "da-nang" };
        if (I.intent === "diden" && FROMP[I.from] === e.prov.id) return { kind: "prov", html: dc + lead.replace(' Cách đi tới ' + A.esc(e.prov.name) + ' bên dưới.', ' Đi từ trong ' + A.esc(e.prov.name) + ': xem cách đi lại bên dưới.') + A.answerProv({ prov: e.prov, old: "" }, Object.assign({}, I, { intent: "dilai", from: "" })), ent: ent };
        return { kind: "prov", html: dc + lead + A.answerProv({ prov: e.prov, old: "" }, I), ent: ent };
      }
      if (I.intent === "mua") I.want = ["season"];
      return { kind: "item", html: dc + A.answerItem(e, I.want, { treEm: treEm }), ent: ent };
    }
    if (E.isle && (E.isle.ban || !I.intent || I.intent === "diden" || I.intent === "mua" || I.intent === "didau" || !E.area && !E.prov)) return { kind: "isle", html: A.answerIsle(E.isle, I), ent: { isle: E.isle.id } };
    /* hỏi ăn, ở, mang gì, khẩn cấp... ở 1 đảo chưa có dữ liệu riêng: nói rõ rồi trả theo tỉnh có đảo */
    var leadDao = E.isle ? '<p class="ask-old">' + A.esc(E.isle.name) + ' thuộc ' + A.esc(E.prov ? E.prov.prov.name : "") + '. App chưa có dữ liệu riêng cho đảo, trả lời theo tỉnh.</p>' : "";
    if (E.area) return { kind: "area", html: leadDao + A.answerArea(E.area, I), ent: { area: E.area.id, prov: E.area.prov } };
    if (E.prov) {
      if (I.want.indexOf("season") >= 0 && !I.intent) I.intent = "mua";
      return { kind: "prov", html: leadDao + A.answerProv(E.prov, I), ent: { prov: E.prov.prov.id, old: E.prov.old, alias: E.prov.alias } };
    }
    return null;
  }
  function fromCtx(c) {
    var x = c && c.ent; if (!x) return null;
    var E = { isle: null, area: null, prov: null };
    if (x.isle) E.isle = DAO_TIEP_CAN.filter(function (d) { return d.id === x.isle; })[0] || null;
    if (x.area) E.area = btAreaById(x.area);
    if (x.prov) { var p = provById(x.prov); if (p) E.prov = { prov: p, old: x.old || "", alias: x.alias || "", kind: "prov" }; }
    if (x.itemKey) { var k = x.itemKey.split("|"); A.index().forEach(function (e) { if (!E.item && e.prov.id === k[0] && e.kind === k[1] && e.x.id === k[2]) E.item = e; }); }
    return E;
  }

  /* Kho thêm: khớp tên (hoặc tên trong ngoặc) dài nhất có nguyên văn trong câu; app có mục ngang tầm thì nhường app */
  var KT = null;
  function ktIdx() {
    if (KT || typeof BT_KHO_THEM === "undefined") return KT;
    KT = BT_KHO_THEM.map(function (x) {
      var ns = [x.t.split(" (")[0].split(" — ")[0]], m = x.t.match(/\(([^)]+)\)/); if (m) ns.push(m[1]);
      return { x: x, ks: ns.map(A.fold).filter(function (k) { return k.split(" ").length >= 2 && k.length >= 7; }) };
    });
    return KT;
  }
  A.khoThem = function (q) {
    var L = ktIdx(); if (!L) return null;
    var f = " " + A.fold(q) + " ", best = null;
    L.forEach(function (o) { o.ks.forEach(function (k) {
      /* tên dài gõ thiếu đuôi ("Phù điêu bắt sống phi công Mỹ"): khớp phần đầu từ 4 chữ và từ 60% tên */
      var t = k.split(" "), n = t.length;
      while (n >= 4 && n >= Math.ceil(t.length * 0.6) && f.indexOf(" " + t.slice(0, n).join(" ") + " ") < 0) n--;
      var kk = n === t.length || n >= 4 && n >= Math.ceil(t.length * 0.6) ? t.slice(0, n).join(" ") : "";
      if (kk && f.indexOf(" " + kk + " ") >= 0 && (!best || kk.length > best.k.length)) best = { x: o.x, k: kk };
    }); });
    if (!best || A.isPlaceName(best.k)) return null;
    var it = A.findItem(best.k);
    if (it && it.s >= 90 && it.best.fm.length >= best.k.length) return null;
    /* "Bảo tàng Lịch sử TP.HCM": app có trang riêng tên dài hơn phần vừa khớp ("bảo tàng lịch sử" của Bảo tàng Lịch sử quốc gia) thì trả trang đó */
    var rt = A.findItem(A.rest(q));
    if (rt && rt.s >= 95 && !rt.ambiguous && rt.best.fm.length > best.k.length) return null;
    return best.x;
  };
  A.answerKhoThem = function (x) {
    var L = { an: "Quán ăn, uống", o: "Chỗ ở", d: "Địa điểm" }[x.l] || "Địa điểm", li = [];
    if (x.dc) li.push("<li>Địa chỉ: " + A.esc(x.dc) + (x.p ? ", " + A.esc(x.p) : "") + "</li>");
    if (x.g) li.push("<li>" + (x.l === "o" ? "Giá phòng tham khảo: " : x.l === "an" ? "Giá tham khảo: " : "Giá vé tham khảo: ") + A.esc(x.g) + "</li>");
    if (x.h) li.push("<li>Giờ mở cửa: " + A.esc(x.h) + "</li>");
    return '<p><b>' + A.esc(x.t.split(" (")[0]) + '</b>' + (x.p ? ' (' + A.esc(x.p) + ')' : '') + '. ' + L + '.' + (x.m ? ' ' + A.esc(x.m) : '') + '</p>' +
      (li.length ? '<ul>' + li.join("") + '</ul>' : '') +
      (x.w ? '<p class="small">Phần mô tả dịch từ Wikivoyage tiếng Anh, giấy phép CC BY-SA.</p>' : '') +
      '<p class="small">Mục này app chưa có trang riêng. ' + (x.g || x.h ? 'Giá, giờ có thể đổi, kiểm lại trước khi đi.' : 'Giá, giờ app chưa kiểm được.') + '</p>';
  };
  /* Hỏi theo tuyến đường ("quốc lộ 51 có điểm tham quan nào", "đi QL51 ghé đâu"): liệt kê điểm kho có mã tuyến (tu).
     Tuyến app chưa có danh sách thì trả câu dự phòng nói đúng là thiếu danh sách điểm dọc tuyến đó. */
  A.tuyenOf = function (q) {
    var m = (" " + A.fold(q) + " ").match(/ (quoc lo|ql|tinh lo|dt) ?(\d{1,3})([a-z]?) /);
    if (!m) return null;
    var ql = m[1] === "quoc lo" || m[1] === "ql", so = m[2] + m[3].toUpperCase();
    return { ma: (ql ? "QL" : "ĐT") + so, ten: (ql ? "Quốc lộ " : "Đường tỉnh ") + so };
  };
  A.coTuyen = function (ma) { return typeof BT_KHO_THEM !== "undefined" && BT_KHO_THEM.some(function (x) { return x.tu === ma && x.l !== "t"; }); };
  A.answerTuyen = function (T, q) {
    var L = typeof BT_KHO_THEM === "undefined" ? [] : BT_KHO_THEM.filter(function (x) { return x.tu === T.ma; }), esc = A.esc;
    var tuyen = L.filter(function (x) { return x.l === "t"; })[0], ds = L.filter(function (x) { return x.l !== "t"; });
    if (!ds.length) return A.fallback({ what: "danh sách điểm tham quan dọc " + T.ten, asked: q, how: ["Mở bản đồ (Google Maps), tìm " + T.ten + " rồi xem các điểm được đánh dấu dọc tuyến; đọc đánh giá gần đây trước khi ghé.", "Gõ tên tỉnh mà " + T.ten + " đi qua để xem danh sách điểm đã có trong app."] });
    var li = ds.map(function (x) {
      return "<li><b>" + esc(x.t.split(" (")[0]) + "</b>" + (x.p ? " (" + esc(x.p) + ")" : "") + (x.dc ? ": " + esc(x.dc) : "") + (x.g ? ". Vé: " + esc(x.g) : "") + "</li>";
    });
    var ask = ds.slice(0, 3).map(function (x) { return x.t.split(" (")[0] + " ở đâu"; });
    return '<p class="ask-h">Điểm tham quan dọc ' + esc(T.ten) + '</p>' + (tuyen && tuyen.m ? '<p>' + esc(tuyen.m) + '</p>' : '') +
      '<p>App có ' + ds.length + ' điểm nằm trên hoặc rẽ ngắn từ ' + esc(T.ten) + ':</p><ul class="ask-ul">' + li.join("") + '</ul>' +
      '<p class="small">Giờ mở cửa các điểm này app chưa kiểm được; giá có thể đổi, kiểm lại trước khi đi.</p>' +
      '<div class="ask-chips">' + ask.map(function (t) { return '<button class="chip" type="button" onclick="btAskChip(this.textContent)">' + esc(t) + '</button>'; }).join("") + '</div>';
  };
  function askCu(q, opt) {
    var t0 = Date.now(); q = String(q == null ? "" : q).trim();
    var qTho = q;
    if (typeof BT_BIEN_THE !== "undefined") BT_BIEN_THE.forEach(function (v) { var re = new RegExp("(^|\\s)" + v[0] + "(?=\\s|$|[?.,!])", "gi"); q = q.replace(re, "$1" + v[1]); });
    if (A.dayGoSai) q = A.dayGoSai(q);
    if (!q) return { html: "", kind: "", ms: 0 };
    if (A.vietTat) q = A.vietTat(q);
    var qDu = q;
    A.index();
    /* "nhà mình có con nhỏ, cho hỏi Làng Quan họ Diềm ở đâu": phần kể hoàn cảnh đứng trước "cho hỏi" không được che
       địa danh, món nêu đích danh phía sau (trước đây nhánh gợi ý theo đối tượng trả thay). Chỉ cắt khi phần sau
       có tên 1 địa danh hoặc món chắc chắn; "nhà có con nhỏ, cho hỏi nên đi đâu" vẫn giữ nguyên để gợi ý theo đối tượng. */
    var hm = null, reHoi = /(?:^|[\s,.;:!])cho\s+(?:(?:mình|minh|em|tôi|toi|tớ|anh|chị|chi|con|cháu|chau)\s+)?(?:hỏi|hoi)(?:\s+(?:chút|chut|xíu|xiu|với|voi|thăm|tham|nhé|nhe|ạ))?\s*[:,]?\s+/gi, mh;
    while ((mh = reHoi.exec(q))) hm = { i: mh.index, end: mh.index + mh[0].length };
    if (hm && hm.i > 0 && q.length - hm.end >= 3) {
      var tail = q.slice(hm.end), ti = A.findItem(A.rest(tail), { kinds: ["place", "dish"] });
      if (ti && ti.s >= 80 && !ti.ambiguous) q = tail;
    }
    /* cùng cách đó cho câu kể dài hoặc có vế "không hỏi": vế cần hỏi có nêu đích danh 1 địa danh, món ("..., rồi cái vé cáp treo Fansipan
       bao nhiêu") thì chỉ trả lời vế đó, không để tháng, nơi nhắc ở phần kể kéo sang nhánh gợi ý */
    var tt = A.trongTam(q), tach = tt !== q;
    if (tach) { var tv = A.findItem(A.rest(tt), { kinds: ["place", "dish"] }); if (tv && tv.s >= 80 && !tv.ambiguous && A.has(A.fold(tt), A.fold(tv.best.x.name.split(" (")[0].split(" — ")[0]))) q = tt; }
    var I = { q: q, intent: A.intentOf(q), want: A.wantOf(q), mode: A.modeOf(q), from: A.fromOf(q), days: A.daysOf(q), budget: A.budgetOf(q) };
    /* Ý định do mô hình học máy đoán (ai/y-dinh-ml.js, chỉ có khi mô hình đã tải xong trên máy). Chỉ dùng khi quy tắc không ra
       ý định, hoặc khi mô hình rất chắc (≥ nguong_de); không bao giờ đổi tên nơi, số liệu: phần trả lời vẫn lấy từ dữ liệu. */
    /* khẩn cấp do mô hình đoán phải tin ≥ 0,4: đoán sai ra thẻ số khẩn cấp cho câu "Hoi An floating lanterns" (p 0,17) là sai nặng */
    /* người dùng đã sửa ý định của cách hỏi này trên máy này (nút "Chưa đúng") thì theo người dùng, đè cả quy tắc */
    /* mô hình chỉ được đè khi quy tắc ra 1 trong 13 ý nó biết; câu ngoài miền, so sánh, trú mưa... giữ nguyên quy tắc */
    /* quy tắc đã tách được vế cần hỏi thì giữ quy tắc: mô hình đọc cả câu, dễ theo vế kể hoặc vế "không hỏi" */
    /* câu đã nói thẳng "lừa đảo", "chặt chém" thì mô hình không được đổi thành hỏi chỗ chơi; "ăn gì để không say sóng" không thành hỏi món; metro chỉ chạy trong thành phố nên không thành hỏi đường đi đến;
       đã hỏi thẳng "thuộc tỉnh nào" thì không đổi sang chỗ chơi, món ăn; đã xin lộ trình thì không đổi sang đường đi (trên câu nửa học mô hình đè kiểu này sai cả 5 lần) */
    var Y_ML = ["diden", "dilai", "angi", "odau", "mua", "gia", "chiphi", "lichtrinh", "chatchem", "mang", "didau", "khancap", "thuoc_tinh"];
    var G = (A.yDinhNho && A.yDinhNho(q)) || A.yDinhGoiY;
    /* mô hình đoán trên câu gõ thô, còn q đã viết đủ "ko", "j", "bn": so thêm với bản đã viết đủ, không thì gợi ý bị bỏ oan. Trường hợp này chỉ cho lấp chỗ trống, không cho đè quy tắc */
    var khopTho = G && A.fold(G.q).indexOf(A.fold(q)) >= 0, khopDu = G && A.fold(G.q) === A.fold(qTho) && A.fold(qDu).indexOf(A.fold(q)) >= 0;
    /* 2 trường hợp mới cho lấp cần mô hình chắc hơn: câu viết tắt ≥ 0,4, câu có chữ "giờ" ≥ 0,6; câu dưới 8 chữ ("phu quoc ok ko mn", "cát bà giờ sao rồi") ≥ 0,85, không thì giữ thẻ tổng quan. Riêng khẩn cấp phải có chữ chỉ chuyện nguy: "Ae nào đang trên HG update tình hình hoa hoét" từng bị đoán là khẩn cấp (p 0,85) */
    var NGUY = /\b(say|nga|te|dau|mat|trom|cuop|giat|gay|thuong|tray|chay mau|cap cuu|sot|benh|om|lac|hong xe|thung|ngat|ngo doc|bi (can|dot|bong|phong)|cong an|cuu)\b/;
    /* "xong giờ chiều ra đâu cho vui": chữ "giờ" nghĩa là "bây giờ", không phải hỏi giờ mở cửa, nên không được chặn gợi ý */
    var giaGio = I.want.join() === "hours" && !/\b(may (chuc|tram|nghin|ngan)|(may|nhung|gio) gio|gio nao|(gio|luc nao|khi nao) (mo|dong)|(mo|dong) cua|(mo|dong) luc|gio (giac|hoat dong|tham quan|lam viec))\b/.test(A.fold(q));
    if (G && G.y && (khopTho || khopDu) && (!I.intent && (!I.want.length || giaGio) && G.p >= Math.max(G.nguong, giaGio ? 0.6 : G.y === "khancap" || !khopTho ? 0.4 : 0) && !((giaGio || !khopTho) && G.p < 0.85 && Math.min(A.fold(q).split(" ").length, A.fold(qTho).split(" ").length) < 8) && !(G.y === "khancap" && !khopTho && !NGUY.test(A.fold(q))) || khopTho && G.p >= G.nguong_de && !tach && Y_ML.indexOf(I.intent) >= 0 && !(I.intent === "chatchem" && G.y === "didau") && !(I.intent === "mang" && G.y === "angi") && !(I.intent === "thuoc_tinh" && (G.y === "didau" || G.y === "angi")) && !(I.intent === "lichtrinh" && G.y === "diden") && !(G.y === "thuoc_tinh" && I.intent !== "ngoai_mien" && A.cacVe(q).length > 1) && !(I.intent === "dilai" && G.y === "diden" && /\bmetro\b/.test(A.fold(q)))) && G.y !== I.intent) {
      if (G.y === "gia") { if (I.want.indexOf("price") < 0) I.want.push("price"); if (I.intent !== "didau") I.intent = ""; }
      else if (G.y === "mua") { I.intent = "mua"; if (I.want.indexOf("season") < 0) I.want.push("season"); }
      else I.intent = G.y;
      I.ml = G.y;
    }
    if (I.mode && !I.intent) I.intent = "diden";
    /* "Cột cờ Lũng Cú ở đâu", "Thác Bản Giốc nằm ở đâu": hỏi vị trí 1 địa danh, không phải hỏi chỗ ngủ */
    if (I.intent === "odau" && !/\b(khach san|homestay|resort|nha nghi|ngu|phong|luu tru|o dau (tot|re|dep|gan|ngon|on|hop)|nen o)\b/.test(A.fold(q))) {
      var vq = q.replace(/\s*(nằm|nam)?\s*(ở|o)\s*(đâu|dau|chỗ nào|cho nao)\s*(vậy|vay|ạ|a|nhỉ|nhi)?\s*\??\s*$/i, "");
      if (vq !== q) { var vi = A.isPlaceName(vq) ? null : A.findItem(vq, { kinds: ["place"] }); if (vi && vi.s >= 95 && !vi.ambiguous) I.intent = ""; }
    }
    if (!I.from) { var fm = q.match(unmark(/(?:^|\s)(?:từ|tu)\s+(.{2,40}?)\s+(?:đi|di|tới|toi|đến|den|ra|vào|vao|lên|len|về)\s/i, q)) || q.match(unmark(/(?:^|\s)(?:đi|di|tới|toi|đến|den|ra|vào|vao|lên|len|về)\s+.{2,40}?\s+(?:từ|tu)\s+(.{2,40}?)(?:\s+(?:bằng gì|bang gi|mất bao lâu|mat bao lau|hết bao nhiêu|het bao nhieu|bao xa)|\?|$)/i, q));
      if (fm) { var fe = entOf(fm[1]), fn = fe.area ? fe.area.name : fe.prov ? (fe.prov.alias ? fm[1].trim() : fe.prov.prov.name) : ""; if (fn) { I.from = "o"; A.setFrom(fn); if (!I.intent) I.intent = "diden"; } } }
    /* "từ A đi B", "đi B từ A": nơi cần trả lời là B, A chỉ là nơi xuất phát */
    var qd = destPart(q);
    var rest = A.rest(qd), f = A.fold(q), res = null;
    var useCtx = !(opt && opt.noCtx);
    /* câu hỏi admin dạy (ai/bai-day.js): admin định hướng nên trả trước mọi nhánh khác */
    if (A.answerDay) { var dy = A.answerDay(q); if (dy) res = { kind: "day", html: dy, ent: null }; }
    /* câu xin gợi ý nơi đi theo điều kiện (tháng, chủ đề, đối tượng, nơi đi, ngân sách): ai/goi-y.js */
    /* Địa danh/món nêu đích danh thắng nhánh gợi ý theo đối tượng: "nhà mình có con nhỏ,
       cho hỏi Làng Quan họ Diềm ở đâu" phải trả thông tin làng, không phải gợi ý chung.
       CHỈ kiểm khi laGoiY đã kích hoạt (câu có đối tượng/chủ đề gợi ý): gọi findItem thêm
       1 lần cho mọi câu hỏi làm 252 câu vượt ngưỡng 100 ms của bộ kiểm hypotheses.
       Ngoại lệ: "Đi <tên mục> với … chơi gì" — mục là điểm đến của chuyến, vẫn gợi ý theo đối tượng. */
    var gy = A.laGoiY ? A.laGoiY(q, null) : null;
    if (gy && (I.intent === "odau" || I.intent === "didau" || I.intent === "angi" || !I.intent) && rest) {
      var _it = A.findItem(rest);
      if (_it && _it.s >= 70) {
        var _ten = A.fold(_it.best.x.name.split(" (")[0].split(" — ")[0]);
        /* chỉ tính là "nêu đích danh" khi tên chính của mục có nguyên văn trong câu hỏi:
           "săn mây" khớp tên phụ "(săn mây)" của Tà Xùa hay "tuyết" khớp đầu tên
           "Tuyết Anh Homestay" đều không phải nêu tên — câu đó vẫn là hỏi gợi ý. */
        if (_ten && A.has(A.fold(qd), _ten) && (" " + A.fold(qd) + " ").indexOf(" di " + _ten + " ") < 0) {
          gy = null;
          /* "Tam Đảo ở đâu" có hoàn cảnh đứng trước: hỏi vị trí 1 địa danh/món, không phải hỏi chỗ ngủ —
             trả thẻ mục như câu trơn (chuyên mục odau trong askCu chỉ kịp cho câu trơn; câu trơn ghi
             điểm tuyệt đối nên qua được ngưỡng strong của route, câu có hoàn cảnh chỉ còn ~80 điểm).
             Không áp khi câu có từ định tính sau "ở đâu" ("ở đâu rẻ/đẹp…": đó là hỏi khu, như "Sa Pa ở đâu rẻ")
             và không áp khi mục mơ hồ ("Bánh tráng Trảng Bàng" không có trong dữ liệu, chỉ trùng tên
             chung "Bánh tráng" với 4 món khác — để route tự hỏi lại hoặc về fallback, không ép thẻ mục). */
          if (!_it.ambiguous && I.intent === "odau" && !/\b(khach san|homestay|resort|nha nghi|ngu|phong|luu tru|o dau (tot|re|dep|gan|ngon|on|hop)|nen o)\b/.test(A.fold(qd))) I.intent = "";
        }
      }
    }
    /* "resort nào có bãi biển riêng ở Phú Yên": hỏi chỗ ngủ ở 1 nơi đã nêu, không phải hỏi bãi biển nào đẹp */
    if (gy && I.intent === "odau" && /\b(khach san|homestay|resort|villa) nao\b/.test(f) && gy.trong) gy = null;
    /* "chạy đèo ở Hà Giang bị té gãy tay, gọi cứu hộ ở đâu": đang gặp nạn thì ra số khẩn cấp, không gợi ý đèo đẹp */
    if (gy && I.intent === "khancap") gy = null;
    /* vế cần hỏi là giá 1 thứ: phần kể có nhắc tháng, tuyết, hoa cũng không trả gợi ý nơi đi */
    if (gy && tach && !I.intent && I.want.indexOf("price") >= 0) gy = null;
    if (!res && gy) { var gyh = A.answerGoiY(q, gy); if (gyh) res = { kind: "goiy", html: gyh, ent: gy.trong ? (gy.trong.a ? { area: gy.trong.a.id, prov: gy.trong.a.prov } : { prov: gy.trong.p.id }) : null }; }
    /* câu nêu đích danh 1 quán, chỗ ở, điểm nhỏ mà app chưa có trang, nhưng kho học có (ai/kho-them.js) */
    if (!res) { var kt = A.khoThem(qd), tq = I.mode || I.intent === "diden" ? null : A.tuyenOf(qd);
      /* tuyến app chưa có điểm nào mà câu có nêu tỉnh/khu ("đoạn ĐT176 về TP Hà Giang đi ổn không"): để nhánh tỉnh/khu trả lời */
      if (tq && !A.coTuyen(tq.ma)) { var te = entOf(qd); if (te.prov || te.area || te.isle) tq = null; }
      if (tq && (!kt || kt.l === "t")) res = { kind: "tuyen", html: A.answerTuyen(tq, q), ent: null };
      else if (kt) res = { kind: "kho", html: A.answerKhoThem(kt), ent: null }; }
    /* câu hỏi giới thiệu, lịch sử 1 địa danh */
    if (!res && A.laGioiThieu) { var gt = A.laGioiThieu(qd), gh = gt && A.answerGioiThieu(gt, q); if (gh) res = { kind: "item", html: gh, ent: { item: gt } }; }
    /* chủ đề admin cho học, đoạn kiến thức đã duyệt */
    if (!res && A.answerDayChuDe) { var dc = A.answerDayChuDe(q); if (dc) res = { kind: "day", html: dc, ent: null }; }
    if (!res) res = route(qd, I, rest, null);
    /* Câu mới nêu thực thể lạ không khớp món/địa danh/tỉnh nào ("Rượu bầu đá ở đâu" sau "Hà Giang ở đâu"):
       không được mượn tỉnh/khu lượt trước để trả chỗ ở — phải về fallback thành thật.
       Chỉ kế thừa khi đúng là câu nối tiếp (followCue: thế/còn/ở đó…) hoặc câu không nêu thực thể
       mới: rest rỗng, chỉ là tên nơi, hoặc chỉ còn từ chỉ định/thời gian ("chỗ", "đó", "tháng 12"). */
    var la = (function (r) {
      if (!r) return false;
      if (A.isPlaceName(r)) return false;
      var G = { "chỗ": 1, cho: 1, "đó": 1, do: 1, "đấy": 1, day: 1, "đây": 1, kia: 1, "này": 1, nay: 1, "nơi": 1, noi: 1, "tháng": 1, thang: 1, "năm": 1, nam: 1, "mùa": 1, mua: 1, "xuân": 1, xuan: 1, "hạ": 1, ha: 1, thu: 1, "đông": 1, dong: 1, "hè": 1, he: 1, "tết": 1, tet: 1, "lễ": 1, le: 1, "sáng": 1, sang: 1, "trưa": 1, trua: 1, "chiều": 1, chieu: 1, "tối": 1, toi: 1, "đêm": 1, dem: 1, "hôm": 1, hom: 1, mai: 1, "mốt": 1, mot: 1, "tuần": 1, tuan: 1, "cuối": 1, cuoi: 1, "đầu": 1, dau: 1, "giữa": 1, giua: 1, "ngày": 1, ngay: 1, "giờ": 1, gio: 1, "phút": 1, phut: 1 };
      var ws = A.low(r).split(" ").filter(function (t) { return t && !G[t] && !/^\d+$/.test(t); });
      return ws.length > 0;
    })(rest);
    if (!res && useCtx && (A.followCue(q) || !la) && (A.followCue(q) || I.intent || I.want.length)) {
      var last = A.ctx.last(), E = fromCtx(last);
      if (E && (E.item || E.area || E.isle || E.prov)) { res = route(q, I, "", E); if (res) res.followed = true; }
    }
    if (!res && (GENERAL.test(f) || (I.intent === "didau" && rest.split(" ").length <= 2 && !/^(thác|hồ|chùa|đảo|núi|làng|bãi|đền|hang|chợ|khu|suối|đồi|đèo|cầu|bảo tàng|thac|ho|chua|dao|nui|lang|bai|den|cho|suoi|doi|deo|cau)\s/i.test(rest)) || (I.budget && !rest))) res = { kind: "general", html: A.answerGeneral(I) };
    if (!res) { var fq = A.answerFaq(q); if (fq) res = { kind: "faq", html: fq }; }
    if (!res) {
      /* phần tên quá dài là cả câu người dùng (mảnh bình luận): không lặp lại nguyên câu, không in số người dùng gõ như dữ liệu */
      var nm = rest && rest.length >= 3 && rest.length <= 40 && rest.split(" ").length <= 6 ? rest.replace(/^\s+|\s+$/g, "") : "", isle = /^(đảo|hòn|cù lao|quần đảo)\s/i.test(nm);
      var topic = I.mode || (isle && I.intent === "diden" ? "thuy" : I.intent === "diden" ? "bay" : I.want[0] || (I.intent === "angi" ? "food" : I.intent === "odau" ? "stay" : I.intent === "mua" ? "season" : "unknown"));
      var how = A.howTo(topic, { itemName: nm }).concat(topic === "unknown" ? [] : A.howTo("unknown", {}));
      res = { kind: "fallback", html: A.fallback({ what: nm ? "mục \"" + nm + "\" trong dữ liệu app" : "câu trả lời cho câu hỏi này", how: how, asked: q }) };
    }
    var ent = res.ent || null;
    if (ent && ent.item) { var it = ent.item; ent = { prov: it.prov.id, itemKey: it.prov.id + "|" + it.kind + "|" + it.x.id }; }
    if (useCtx) A.ctx.push({ q: q, intent: I.intent, ent: ent });
    res.ent = ent; res.intent = I.intent; if (I.ml) res.ml = I.ml; res.ms = Date.now() - t0;
    return res;
  };
  /* Một luồng duy nhất. Engine TF-IDF/Naive Bayes học trước đã gỡ khỏi app 24/11/2026 (làm hỏng 38 câu, cứu 2);
     mã và kho của nó ở tools/buitrip-ai/, kho dùng làm nguồn đoạn giới thiệu (boi-canh.js). */
  A.ask = function (q, opt) {
    var t0 = Date.now(), r;
    /* sửa người dùng đã lưu trên máy này (ai-loader.js): hỏi lại đúng câu đó thì hiểu theo nơi đã sửa */
    var sua = !(opt && opt.noSua) && typeof window.btAiSua === "function" ? window.btAiSua(q) : null;
    if (sua && A.fold(q).indexOf(A.fold(sua.ten)) < 0) {
      r = askCu(String(q).replace(/[?.!\s]+$/, "") + " " + sua.ten, opt);
      if (r && r.kind !== "fallback") {
        r.html = '<p class="small">Theo sửa bạn đã lưu trên máy này, "' + A.esc(sua.cum) + '" là ' + A.esc(sua.ten) + '. <button class="btn btn-ghost" type="button" data-cum="' + A.esc(sua.cum) + '" onclick="btAiQuen(this)">Quên sửa này</button></p>' + r.html;
        return r;
      }
    }
    return askCu(q, opt);
  };
  window.askBuiTrip = function (q, opt) { return A.ask(q, opt); };
  /* nút trong câu trả lời */
  window.btAskChip = function (t) {
    if (typeof document !== "undefined" && document.getElementById("tlLog") && typeof tlAsk === "function") return tlAsk(t);
    if (typeof askChip === "function") return askChip(t);
  };
  if (typeof window.goProvSeg !== "function") window.goProvSeg = function (id, seg) { openProvDetail(id); if (seg && seg !== "tongquan") setTimeout(function () { setProvSeg(seg); }, 0); };
})(BTAI);
/* dựng sẵn chỉ mục khi trang rảnh, để câu hỏi đầu tiên cũng dưới 100 ms */
if (typeof window.addEventListener === "function") window.addEventListener("load", function () { setTimeout(function () { try { BTAI.index(); } catch (e) {} }, 300); });
