/* BuiTrip AI — lớp đoán ý định bằng học máy (bổ sung cho bộ quy tắc ở y-dinh.js, không thay).
   Mô hình nhúng câu multilingual-e5-small đã cắt từ vựng (ai/ml/v1/, ~30 MB) + đầu phân loại (ai/ml/dau.json, dạy bằng tools/y-dinh-ml).
   - Chạy hoàn toàn trên máy, không gửi câu hỏi đi đâu.
   - Chỉ tải nền sau khi người dùng hỏi câu đầu tiên, khi trang rảnh; không tải khi bật tiết kiệm dữ liệu, mạng 2G,
     hoặc localStorage "buitrip_ml" = "tat". Chưa tải xong thì trợ lý trả lời bằng quy tắc như cũ.
   - Kết quả chỉ là GỢI Ý Ý ĐỊNH (A.yDinhGoiY) cho index.js: dùng khi quy tắc không ra ý định, hoặc mô hình rất chắc.
     Tên nơi, giá, giờ vẫn lấy từ dữ liệu app; mô hình không sinh chữ.
   Quy trình dạy lại: tools/y-dinh-ml/QUY-TRINH.md */
(function (A) {
  var DIR = "/ai/ml/", MH = "v1/";
  /* ---- Che tên nơi bằng "X": mô hình học cách hỏi, không học tên (lúc dạy cũng che như vậy) ---- */
  var TEN = null;
  function bangTen() {
    if (TEN) return TEN;
    var s = {}, main = function (n) { return String(n || "").split(" (")[0].trim(); };
    var add = function (n) { n = main(n); if (n.length >= 3) { s[n.toLowerCase()] = 1; s[A.fold(n)] = 1; } };
    var P = typeof PROV_DATA !== "undefined" ? PROV_DATA : [], K = typeof KHU_VUC !== "undefined" ? KHU_VUC : [];
    P.forEach(function (p) {
      add(p.name);
      String(p.anchor || "").split("/").forEach(function (a) { add(a.replace(/\(.*?\)/g, "").replace(/^\s*(TP|Thành phố)\s+/i, "")); });
      (p.places || []).forEach(function (x) { add(x.name); });
    });
    K.forEach(function (a) { add(a.name); (a.exact || []).forEach(add); });
    if (typeof SAP_NHAP !== "undefined") Object.keys(SAP_NHAP).forEach(function (id) { SAP_NHAP[id].forEach(add); });
    TEN = Object.keys(s).sort(function (a, b) { return b.length - a.length; });
    return TEN;
  }
  A.anTen = function (q) {
    var t = " " + String(q).toLowerCase().replace(/[?!.,;:]+/g, " ").replace(/\s+/g, " ").trim() + " ";
    var L = bangTen();
    for (var i = 0; i < L.length; i++) if (t.indexOf(" " + L[i] + " ") >= 0) t = t.split(" " + L[i] + " ").join(" X ");
    return t.replace(/(X\s+)+X/g, "X").trim();
  };
  /* ---- Đầu phân loại: softmax(W·v + b) ---- */
  A.yDinhTuVecto = function (dau, v) {
    var D = v.length, z = dau.W.map(function (w) { var s = w[D]; for (var i = 0; i < D; i++) s += w[i] * v[i]; return s; });
    var m = Math.max.apply(null, z), e = z.map(function (x) { return Math.exp(x - m); }), S = e.reduce(function (a, b) { return a + b; }, 0);
    var k = 0; for (var j = 1; j < e.length; j++) if (e[j] > e[k]) k = j;
    return { y: dau.nhan[k], p: e[k] / S };
  };
  /* ---- Tải và chạy trong trình duyệt ---- */
  var st = { trang: "chua", f: null, dau: null };
  function nenTai() {
    try { if (localStorage.getItem("buitrip_ml") === "tat") return false; } catch (e) {}
    var c = typeof navigator !== "undefined" && navigator.connection;
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) return false;
    return typeof WebAssembly === "object" && typeof fetch === "function";
  }
  A.yDinhML = {
    san: function () { return st.trang === "san"; },
    trang: function () { return st.trang; },
    nap: function () {
      if (st.trang !== "chua" || !nenTai()) return;
      st.trang = "dang";
      Promise.all([
        import(DIR + MH + "transformers.min.js"),
        fetch(DIR + "dau.json", { cache: "no-cache" }).then(function (r) { return r.json(); })
      ]).then(function (x) {
        var T = x[0], env = T.env; st.dau = x[1];
        env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = DIR + MH; env.useBrowserCache = true;
        env.backends.onnx.wasm.wasmPaths = DIR + MH; env.backends.onnx.wasm.numThreads = 1; env.backends.onnx.wasm.proxy = false;
        return T.pipeline("feature-extraction", "y-dinh", { dtype: "q8", device: "wasm" });
      }).then(function (f) { st.f = f; st.trang = "san"; }).catch(function (e) { st.trang = "loi"; if (typeof console !== "undefined") console.warn("y-dinh-ml", e); });
    },
    /* Promise<{q, y, p, nguong, nguong_de}> hoặc null; tự đặt A.yDinhGoiY cho câu q */
    doan: function (q) {
      A.yDinhGoiY = null;
      if (st.trang !== "san") return Promise.resolve(null);
      return st.f((st.dau.pre || "query: ") + A.anTen(q), { pooling: "mean", normalize: true }).then(function (o) {
        var r = A.yDinhTuVecto(st.dau, o.data);
        A.yDinhGoiY = { q: q, y: r.y, p: r.p, nguong: st.dau.nguong || 0.5, nguong_de: st.dau.nguong_de || 0.9 };
        return A.yDinhGoiY;
      }).catch(function () { return null; });
    }
  };
})(BTAI);
