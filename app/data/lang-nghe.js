/* Làng nghề truyền thống, làng hoa, xưởng thủ công, chùa, đền, tháp, suối, thác và điểm nhỏ đáng ghé theo từng vùng
   (đợt 1 và đợt 2 ngày 11/12/2026).
   - Chỉ thêm điểm app chưa có; điểm trùng tên với dữ liệu đang có thì tự bỏ khi nạp.
   - Tọa độ là vị trí xấp xỉ cấp xã/thôn (approx), CHƯA đối chiếu bản đồ: check-in tem nới bán kính 2 km.
   - Giá, giờ mở là ước tính theo loại điểm, CHƯA kiểm từng nơi; ghi rõ trong chữ hiển thị.
   - Mọi địa danh (cũ và mới) có tên dạng "Làng gốm…", "Làng hoa…" được gắn x.theme để lọc và tìm theo nhóm.
   Dòng: [mã, tên, tỉnh cũ, nhóm, địa chỉ, lat, lng, ghi chú, {price, hours, duration, suitable} tùy chọn]
   nhóm: lang-nghe (làng nghề, xưởng thủ công) · lang-hoa (làng hoa, vườn cây cảnh) · chua-thap (chùa, đền, tháp, đình, lăng)
         · suoi-thac (suối, thác, suối khoáng nóng) · diem-nho (điểm nhỏ ít người biết) */
var LANG_NGHE_CHECKED = "11/12/2026";
var LANG_NGHE_NHOM = { "lang-nghe": "Làng nghề", "lang-hoa": "Làng hoa", "chua-thap": "Chùa, đền, tháp", "suoi-thac": "Suối, thác", "diem-nho": "Điểm nhỏ đáng ghé" };
var LANG_NGHE_MAC_DINH = {
  "lang-nghe": { price: "Vào làng miễn phí; trải nghiệm tự làm tại xưởng (nếu có) tính riêng, hỏi giá trước (ước tính, chưa kiểm)", hours: "Xưởng thường làm khoảng 7:00–17:00, nghỉ trưa (ước tính, chưa kiểm)", duration: "1–2 giờ", suitable: "Người thích văn hóa, nghề thủ công; gia đình có trẻ nhỏ; chụp ảnh" },
  "lang-hoa": { price: "Vào làng miễn phí; vườn tư có thể thu phí chụp ảnh khoảng 20.000–50.000đ/người (ước tính, chưa kiểm)", hours: "Ban ngày; đẹp nhất sáng sớm và chiều muộn", duration: "1–2 giờ", suitable: "Chụp ảnh, cặp đôi, gia đình; mua hoa, cây cảnh" },
  "diem-nho": { price: "Chưa kiểm được giá vé", hours: "Chưa kiểm được", duration: "1–2 giờ", suitable: "Người thích nơi yên tĩnh, ít khách du lịch" },
  "chua-thap": { price: "Thường miễn phí vào cửa; công đức tùy tâm (ước tính, chưa kiểm)", hours: "Thường mở khoảng 6:00–18:00 (ước tính, chưa kiểm)", duration: "45 phút – 1,5 giờ", suitable: "Người thích kiến trúc cổ, lịch sử, tâm linh; ăn mặc kín đáo, giữ yên lặng" },
  "suoi-thac": { price: "Chưa kiểm được giá vé; nhiều nơi thu vé cổng hoặc phí gửi xe", hours: "Ban ngày; không xuống suối, thác khi mưa lớn, nước lên nhanh", duration: "2–3 giờ", suitable: "Nhóm bạn, gia đình thích thiên nhiên; mang giày bám tốt, đồ thay" }
};
var LANG_NGHE = {
  "ha-noi": [
    ["lang-hoa-nhat-tan", "Làng hoa đào Nhật Tân", "", "lang-hoa", "Phường Tây Hồ (Nhật Tân cũ), ven chân cầu Nhật Tân, Hà Nội", 21.083, 105.822, "Làng trồng đào thế, đào cành nổi tiếng của Hà Nội. Đẹp nhất khoảng 1 tháng trước Tết khi các vườn bày đào bán; mùa khác chủ yếu là vườn cây non.", { duration: "1 giờ" }],
    ["lang-hoa-tay-tuu", "Làng hoa Tây Tựu", "", "lang-hoa", "Phường Tây Tựu, Bắc Từ Liêm cũ, Hà Nội", 21.073, 105.735, "Vùng trồng hoa cung cấp phần lớn hoa tươi cho Hà Nội: cúc, hồng, ly, cúc họa mi (tháng 10–11). Nhiều vườn cho vào chụp ảnh có thu phí nhỏ."],
    ["lang-hoa-me-linh", "Làng hoa Mê Linh", "", "lang-hoa", "Xã Mê Linh, huyện Mê Linh cũ, Hà Nội", 21.170, 105.715, "Vùng hoa hồng, cúc lớn phía bắc Hà Nội, thường đi kèm khi ghé Đền Hai Bà Trưng. Đẹp nhất từ tháng 10 đến Tết."],
    ["lang-non-chuong", "Làng nón Chuông", "", "lang-nghe", "Xã Phương Trung, Thanh Oai cũ, Hà Nội", 20.862, 105.775, "Làng làm nón lá hơn 300 năm. Phiên chợ nón họp các ngày 4, 10, 14, 20, 24, 30 âm lịch từ rất sớm (khoảng 4–7 giờ sáng). Mua nón tại nhà dân rẻ hơn ngoài phố."],
    ["lang-son-mai-ha-thai", "Làng sơn mài Hạ Thái", "", "lang-nghe", "Xã Duyên Thái, Thường Tín cũ, Hà Nội", 20.885, 105.872, "Làng sơn mài lâu đời ven Quốc lộ 1A cũ, xưởng mở cửa cho khách xem quy trình mài, vẽ, khảm. Mua tranh, hộp, bình sơn mài tại xưởng."],
    ["lang-theu-quat-dong", "Làng thêu Quất Động", "", "lang-nghe", "Xã Quất Động, Thường Tín cũ, Hà Nội", 20.878, 105.866, "Làng tổ nghề thêu tay của miền Bắc, gắn với Tiến sĩ Lê Công Hành. Ghé đền thờ tổ nghề và các nhà còn thêu tranh tay."],
    ["lang-kham-trai-chuyen-my", "Làng khảm trai Chuyên Mỹ", "", "lang-nghe", "Xã Chuyên Mỹ, Phú Xuyên cũ, Hà Nội", 20.744, 105.877, "Làng khảm trai, khảm ốc lên gỗ, tranh, hộp. Có thể xem thợ cắt, mài, ghép xà cừ tại xưởng gia đình."],
    ["lang-to-he-xuan-la", "Làng tò he Xuân La", "", "lang-nghe", "Xã Phượng Dực, Phú Xuyên cũ, Hà Nội", 20.762, 105.891, "Làng nặn tò he bằng bột gạo nếp nhuộm màu. Hợp cho trẻ em: nhiều nhà nhận dạy nặn thử, nên gọi hẹn trước.", { suitable: "Gia đình có trẻ nhỏ, nhóm học sinh" }],
    ["lang-dieu-khac-son-dong", "Làng điêu khắc gỗ Sơn Đồng", "", "lang-nghe", "Xã Sơn Đồng, Hoài Đức cũ, Hà Nội", 21.044, 105.698, "Làng tạc tượng, sơn son thếp vàng đồ thờ nổi tiếng. Xem thợ tạc tượng gỗ, thếp vàng trong các xưởng ven đường làng."],
    ["lang-gom-kim-lan", "Làng gốm Kim Lan", "", "lang-nghe", "Xã Kim Lan, Gia Lâm cũ, Hà Nội", 20.957, 105.915, "Làng gốm cổ bên sông Hồng, cạnh Bát Tràng nhưng vắng khách hơn. Có nhà trưng bày gốm khai quật được và vài xưởng nhận khách nặn thử."],
    ["lang-quat-chang-son", "Làng quạt Chàng Sơn", "", "lang-nghe", "Xã Chàng Sơn, Thạch Thất cũ, Hà Nội", 21.040, 105.585, "Làng làm quạt giấy, quạt nan, gắn với nghề mộc và nghề thêu. Đi cùng chuyến Đường Lâm, chùa Tây Phương trong ngày."],
    ["lang-may-tre-phu-vinh", "Làng mây tre đan Phú Vinh", "", "lang-nghe", "Xã Phú Nghĩa, Chương Mỹ cũ, Hà Nội", 20.893, 105.660, "Làng đan mây tre giang tinh xảo, có hàng xuất khẩu. Mua giỏ, đèn, khay ngay tại nhà làm, giá mềm hơn phố cổ."],
    ["lang-co-cu-da", "Làng cổ Cự Đà", "", "diem-nho", "Xã Cự Khê, Thanh Oai cũ, bên sông Nhuệ, Hà Nội", 20.928, 105.785, "Làng cổ ven sông Nhuệ với nhà cổ kiểu Pháp – Việt, nghề làm tương và miến dong. Đi bộ dọc bến sông buổi sáng khi dân phơi miến.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-gio-cha-uoc-le", "Làng giò chả Ước Lễ", "", "lang-nghe", "Xã Tân Ước, Thanh Oai cũ, Hà Nội", 20.877, 105.752, "Làng giò chả nổi tiếng nhất Bắc Bộ. Ghé buổi sáng xem giã giò, mua giò lụa, chả quế tại nhà làm."],
    ["chua-mia", "Chùa Mía", "", "chua-thap", "Xã Đường Lâm, Sơn Tây, Hà Nội", 21.155, 105.452, "Chùa cổ trong làng Đường Lâm với gần 300 pho tượng, nhiều tượng đất thời Lê. Ghép cùng buổi đi làng cổ Đường Lâm."],
    ["chua-boi-khe", "Chùa Bối Khê", "", "chua-thap", "Xã Tam Hưng, Thanh Oai cũ, Hà Nội", 20.84, 105.73, "Chùa thời Trần ven sông Đáy, còn tượng cổ và kiến trúc gỗ quý. Vắng khách, yên tĩnh."],
    ["chua-kim-lien", "Chùa Kim Liên", "", "chua-thap", "Phường Tây Hồ (Quảng An cũ), ven Hồ Tây, Hà Nội", 21.073, 105.83, "Chùa có tam quan gỗ ba lớp mái đẹp hiếm thấy ven Hồ Tây. Ghép với vòng đạp xe quanh hồ."],
    ["chua-lang", "Chùa Láng", "", "chua-thap", "Phường Láng, Đống Đa, Hà Nội", 21.023, 105.805, "Chùa cổ thời Lý thờ Thiền sư Từ Đạo Hạnh, sân rộng, lối vào lát gạch dài đẹp ảnh."],
    ["chua-dau-thuong-tin", "Chùa Đậu", "", "chua-thap", "Xã Nam Phù, Thường Tín cũ, Hà Nội", 20.9, 105.85, "Chùa cổ nổi tiếng nhờ hai pho tượng nhục thân thiền sư Vũ Khắc Minh, Vũ Khắc Trường."],
    ["den-va", "Đền Và", "", "chua-thap", "Phường Trung Hưng, Sơn Tây, Hà Nội", 21.13, 105.505, "Đền thờ Tản Viên Sơn Thánh giữa rừng lim cổ thụ. Không gian mát, đi cùng thành cổ Sơn Tây."],
    ["thanh-co-son-tay", "Thành cổ Sơn Tây", "", "diem-nho", "Phường Quang Trung, Sơn Tây, Hà Nội", 21.14, 105.505, "Thành đá ong thời Minh Mạng, hào nước bao quanh, cổng thành phủ cây cổ thụ. Vào tự do, đi bộ một vòng khoảng 1 giờ.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["bai-da-song-hong", "Bãi đá sông Hồng", "", "diem-nho", "Phường Hồng Hà (Nhật Tân cũ), ven đê sông Hồng, Hà Nội", 21.059, 105.849, "Bãi bồi trồng hoa theo mùa (cúc họa mi, cải, hướng dương), chụp ảnh đẹp. Có thu vé vào vườn hoa.", { price: "Vé vườn hoa khoảng 30.000–60.000đ (ước tính, chưa kiểm)" }],
    ["khoang-xanh-suoi-tien", "Khoang Xanh – Suối Tiên", "", "suoi-thac", "Xã Vân Hòa, Ba Vì, Hà Nội", 21.085, 105.33, "Khu du lịch suối, thác giữa rừng Ba Vì, có hồ bơi, tắm suối. Mùa hè đông, đi ngày thường.", { price: "Vé cổng khoảng 100.000–200.000đ (ước tính, chưa kiểm)" }],
    ["thac-ao-vua", "Thác Ao Vua", "", "suoi-thac", "Xã Tản Lĩnh, Ba Vì, Hà Nội", 21.11, 105.35, "Khu du lịch có thác nước trong rừng, hồ, công viên nước, cách trung tâm Hà Nội khoảng 60 km.", { price: "Vé cổng khoảng 100.000–150.000đ (ước tính, chưa kiểm)" }]
  ],
  "hai-phong": [
    ["lang-tac-tuong-bao-ha", "Làng tạc tượng Bảo Hà", "", "lang-nghe", "Xã Đồng Minh, Vĩnh Bảo cũ, Hải Phòng", 20.684, 106.464, "Làng tạc tượng gỗ và múa rối nước Bảo Hà. Xem thợ tạc tượng thờ; mùa lễ hội tháng Giêng có rối nước."],
    ["lang-hoa-dang-hai", "Làng hoa Đằng Hải", "", "lang-hoa", "Phường Đằng Hải, Hải An, Hải Phòng", 20.835, 106.735, "Vùng trồng hoa, cây cảnh và quất Tết của Hải Phòng. Đẹp nhất tháng 12 đến Tết."],
    ["lang-cham-go-dong-giao", "Làng chạm gỗ Đông Giao", "Hải Dương", "lang-nghe", "Xã Lương Điền, Cẩm Giàng cũ, Hải Dương cũ (nay Hải Phòng)", 20.957, 106.208, "Làng chạm khắc gỗ mỹ nghệ, đồ thờ, đồ nội thất gỗ. Đi cùng Văn miếu Mao Điền gần đó."],
    ["lang-gom-cay", "Làng gốm Cậy", "Hải Dương", "lang-nghe", "Xã Long Xuyên, Bình Giang cũ, Hải Dương cũ (nay Hải Phòng)", 20.860, 106.200, "Làng gốm cổ cùng thời gốm Chu Đậu, nay còn ít lò. Hợp người thích gốm cổ, tìm hiểu nghề."],
    ["lang-co-mo-trach", "Làng tiến sĩ Mộ Trạch", "Hải Dương", "diem-nho", "Xã Tân Hồng, Bình Giang cũ, Hải Dương cũ (nay Hải Phòng)", 20.880, 106.193, "Làng cổ có nhiều tiến sĩ nhất thời phong kiến, còn giếng cổ, ngõ gạch, nhà thờ họ. Đi bộ 1 giờ quanh làng.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-banh-gai-ninh-giang", "Làng bánh gai Ninh Giang", "Hải Dương", "lang-nghe", "Ninh Giang, Hải Dương cũ (nay Hải Phòng)", 20.730, 106.390, "Nơi làm bánh gai đặc sản Hải Dương. Mua bánh mới gói tại lò, để được 3–4 ngày."],
    ["chua-thanh-mai", "Chùa Thanh Mai", "Hải Dương", "chua-thap", "Phường Hoàng Hoa Thám, Chí Linh, Hải Dương cũ (nay Hải Phòng)", 21.15, 106.42, "Chùa Trúc Lâm trên núi Tam Ban, nơi Pháp Loa tôn giả tu hành. Leo bậc đá khoảng 30 phút."],
    ["den-cao-an-phu", "Đền Cao An Phụ", "Hải Dương", "chua-thap", "Xã An Sinh, Kinh Môn, Hải Dương cũ (nay Hải Phòng)", 21.03, 106.45, "Đền trên đỉnh núi An Phụ thờ Trần Liễu, nhìn toàn cảnh sông Kinh Thầy."],
    ["dong-kinh-chu", "Động Kính Chủ", "Hải Dương", "diem-nho", "Xã Phạm Mệnh, Kinh Môn, Hải Dương cũ (nay Hải Phòng)", 21.05, 106.47, "Hang động đá vôi có nhiều bia, thơ khắc vách đá, được gọi là Nam thiên đệ lục động."],
    ["thap-tuong-long", "Tháp Tường Long", "", "chua-thap", "Phường Ngọc Xuyên, Đồ Sơn, Hải Phòng", 20.72, 106.79, "Tháp thời Lý trên đỉnh núi Ngọc, nhìn ra biển Đồ Sơn. Ghép khi đi biển Đồ Sơn."],
    ["chua-muong", "Chùa Muống", "Hải Dương", "chua-thap", "Thanh Hà, Hải Dương cũ (nay Hải Phòng)", 20.92, 106.42, "Chùa cổ quy mô lớn thờ Tứ pháp và Thiền sư Pháp Vân, gần vùng vải thiều Thanh Hà."]
  ],
  "quang-ninh": [
    ["lang-gom-dong-trieu", "Làng gốm Đông Triều", "", "lang-nghe", "Phường Mạo Khê – Hồng Phong, Đông Triều, Quảng Ninh", 21.080, 106.555, "Vùng gốm sứ lâu đời của Quảng Ninh. Một số xưởng cho khách xem làm gốm và tự nặn thử; ghép với Thiền viện Trúc Lâm Yên Tử, Ngọa Vân."],
    ["chua-long-tien", "Chùa Long Tiên", "", "chua-thap", "Phường Hồng Gai, Hạ Long, Quảng Ninh", 20.952, 107.08, "Ngôi chùa lớn giữa phố Hòn Gai, dưới chân núi Bài Thơ. Ghép đi chợ Hạ Long 1."],
    ["den-cua-ong", "Đền Cửa Ông", "", "chua-thap", "Phường Cửa Ông, Cẩm Phả, Quảng Ninh", 21.02, 107.36, "Đền thờ Trần Quốc Tảng trên sườn đồi nhìn ra vịnh Bái Tử Long. Lễ hội lớn tháng Giêng."],
    ["chua-quynh-lam", "Chùa Quỳnh Lâm", "", "chua-thap", "Phường Tràng An, Đông Triều, Quảng Ninh", 21.07, 106.52, "Trung tâm Phật giáo Trúc Lâm thời Trần, một trong những trường thiền lớn xưa. Ghép với Làng gốm Đông Triều."],
    ["suoi-khoang-quang-hanh", "Suối khoáng nóng Quang Hanh", "", "suoi-thac", "Phường Quang Hanh, Cẩm Phả, Quảng Ninh", 21.02, 107.24, "Vùng khoáng nóng có nhiều khu tắm khoáng, ngâm bùn. Hợp nghỉ chân sau ngày đi vịnh.", { price: "Dịch vụ tắm khoáng khoảng 200.000–700.000đ/người tùy khu (ước tính, chưa kiểm)" }],
    ["thac-khe-van", "Thác Khe Vằn", "", "suoi-thac", "Xã Bình Liêu, Quảng Ninh", 21.55, 107.4, "Thác nhiều tầng giữa rừng Bình Liêu, đường vào đi bộ qua suối. Đi mùa hè, ghép với sống lưng khủng long."]
  ],
  "bac-ninh": [
    ["lang-go-dong-ky", "Làng gỗ Đồng Kỵ", "", "lang-nghe", "Phường Đồng Kỵ, Từ Sơn, Bắc Ninh", 21.140, 105.950, "Làng đồ gỗ mỹ nghệ lớn nhất miền Bắc, phố bán đồ gỗ dài hàng cây số. Ghé xem xưởng chạm, khảm; đi cùng Đền Đô."],
    ["lang-giay-phong-khe", "Làng giấy Phong Khê", "", "lang-nghe", "Phường Phong Khê, TP Bắc Ninh cũ", 21.200, 106.030, "Làng nghề giấy dó cổ, nay chủ yếu làm giấy công nghiệp; vài nhà còn làm giấy dó thủ công cho tranh Đông Hồ."],
    ["lang-may-tre-xuan-lai", "Làng mây tre Xuân Lai", "", "lang-nghe", "Xã Xuân Lai, Gia Bình cũ, Bắc Ninh", 21.050, 106.200, "Làng làm đồ trúc, tre, mây xuất khẩu. Xưởng làm bàn ghế, mành trúc mở cho khách xem."],
    ["lang-ruou-van", "Làng rượu Vân", "Bắc Giang", "lang-nghe", "Xã Vân Hà, Việt Yên cũ, Bắc Giang cũ (nay Bắc Ninh)", 21.270, 106.090, "Làng nấu rượu làng Vân nổi tiếng từ xưa. Mua rượu tại nhà nấu; uống thử vừa phải nếu tự lái xe."],
    ["lang-my-chu", "Làng mỳ Chũ", "Bắc Giang", "lang-nghe", "Phường Chũ, Lục Ngạn cũ, Bắc Giang cũ (nay Bắc Ninh)", 21.370, 106.580, "Làng làm mỳ gạo Chũ. Xem phơi mỳ buổi sáng nắng; mùa vải thiều (tháng 6–7) ghép thăm vườn vải Lục Ngạn."],
    ["dinh-dinh-bang", "Đình Đình Bảng", "", "chua-thap", "Phường Đình Bảng, Từ Sơn, Bắc Ninh", 21.106, 105.955, "Ngôi đình gỗ đẹp bậc nhất Bắc Bộ, dựng thế kỷ 18. Ghép cùng Đền Đô trong buổi sáng."],
    ["chua-bo-da", "Chùa Bổ Đà", "Bắc Giang", "chua-thap", "Xã Tiên Sơn, Việt Yên cũ, Bắc Giang cũ (nay Bắc Ninh)", 21.25, 106.1, "Chùa nổi tiếng với vườn tháp mộ cổ và kho mộc bản kinh Phật (di sản tư liệu thế giới)."],
    ["khuon-than", "Khu du lịch Khuôn Thần", "Bắc Giang", "diem-nho", "Xã Kiên Lao, Lục Ngạn cũ, Bắc Giang cũ (nay Bắc Ninh)", 21.4, 106.58, "Hồ nước giữa đồi rừng, có bản người Tày, Nùng, nghỉ homestay. Mùa vải tháng 6 kết hợp hái vải."]
  ],
  "hung-yen": [
    ["lang-hoa-xuan-quan", "Làng hoa Xuân Quan", "", "lang-hoa", "Xã Xuân Quan, Văn Giang cũ, Hưng Yên", 20.965, 105.920, "Làng hoa, cây cảnh, quất bên sông Hồng, sát Hà Nội. Đẹp nhất tháng 11 đến Tết khi vào mùa cúc, đào, quất."],
    ["lang-tuong-ban", "Làng tương Bần", "", "lang-nghe", "Phường Bần Yên Nhân, Mỹ Hào, Hưng Yên", 20.930, 106.070, "Nơi làm tương Bần nổi tiếng. Xem chum tương phơi nắng, mua tương tại nhà làm."],
    ["lang-co-nom", "Làng cổ Nôm", "", "diem-nho", "Xã Đại Đồng, Văn Lâm cũ, Hưng Yên", 20.980, 106.050, "Làng cổ với chợ Nôm, cầu đá cổ, chùa Nôm có hàng trăm tượng đất. Yên tĩnh, đẹp ảnh, cách Hà Nội khoảng 1 giờ.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-chieu-hoi", "Làng chiếu Hới", "Thái Bình", "lang-nghe", "Xã Tân Lễ, Hưng Hà cũ, Thái Bình cũ (nay Hưng Yên)", 20.588, 106.160, "Làng dệt chiếu cói lâu đời. Xem dệt chiếu, mua chiếu cói tại nhà làm."],
    ["lang-vang-bac-dong-xam", "Làng chạm bạc Đồng Xâm", "Thái Bình", "lang-nghe", "Xã Hồng Thái, Kiến Xương cũ, Thái Bình cũ (nay Hưng Yên)", 20.400, 106.430, "Làng chạm bạc nổi tiếng nhất miền Bắc. Xem thợ chạm, mua đồ bạc tại xưởng."],
    ["lang-theu-minh-lang", "Làng thêu Minh Lãng", "Thái Bình", "lang-nghe", "Xã Minh Lãng, Vũ Thư cũ, Thái Bình cũ (nay Hưng Yên)", 20.430, 106.270, "Làng thêu tay tranh, khăn, áo dài. Gần Chùa Keo, có thể ghép cùng buổi."],
    ["lang-banh-cay-nguyen", "Làng bánh cáy Nguyễn", "Thái Bình", "lang-nghe", "Xã Nguyên Xá, Đông Hưng cũ, Thái Bình cũ (nay Hưng Yên)", 20.530, 106.330, "Nơi làm bánh cáy đặc sản Thái Bình. Mua bánh tại lò làm, xem công đoạn sên, nén bánh."],
    ["den-tien-la", "Đền Tiên La", "Thái Bình", "chua-thap", "Xã Đoan Hùng, Hưng Hà cũ, Thái Bình cũ (nay Hưng Yên)", 20.6, 106.18, "Đền thờ nữ tướng Bát Nàn thời Hai Bà Trưng, kiến trúc gỗ chạm khắc tinh xảo."],
    ["den-dong-bang", "Đền Đồng Bằng", "Thái Bình", "chua-thap", "Xã An Lễ, Quỳnh Phụ cũ, Thái Bình cũ (nay Hưng Yên)", 20.62, 106.33, "Đền thờ Đức Vua Cha Bát Hải Động Đình, lễ hội tháng 8 âm lịch rất đông."]
  ],
  "ninh-binh": [
    ["lang-theu-van-lam", "Làng thêu ren Văn Lâm", "", "lang-nghe", "Xã Ninh Hải, Hoa Lư cũ, cạnh Tam Cốc, Ninh Bình", 20.235, 105.935, "Làng thêu ren ngay cổng Tam Cốc, thêu khăn, áo, tranh. Ghé sau khi đi thuyền Tam Cốc, mua thêu tay tại nhà."],
    ["lang-da-ninh-van", "Làng đá Ninh Vân", "", "lang-nghe", "Xã Ninh Vân, Hoa Lư cũ, Ninh Bình", 20.205, 105.950, "Làng chế tác đá mỹ nghệ lớn, làm tượng, lăng mộ, đồ trang trí. Đường làng hai bên là xưởng đá."],
    ["lang-coi-kim-son", "Làng cói Kim Sơn", "", "lang-nghe", "Xã Kim Sơn, Ninh Bình", 20.070, 106.080, "Vùng trồng và dệt cói ven biển, làm chiếu, túi, thảm. Ghép với Nhà thờ đá Phát Diệm cùng buổi."],
    ["lang-trong-doi-tam", "Làng trống Đọi Tam", "Hà Nam", "lang-nghe", "Xã Đọi Sơn, Duy Tiên cũ, Hà Nam cũ (nay Ninh Bình)", 20.600, 105.980, "Làng làm trống da lâu đời. Ghép với Chùa Long Đọi Sơn trên núi Đọi gần đó."],
    ["lang-lua-nha-xa", "Làng lụa Nha Xá", "Hà Nam", "lang-nghe", "Xã Mộc Nam, Duy Tiên cũ, Hà Nam cũ (nay Ninh Bình)", 20.620, 106.030, "Làng dệt lụa tơ tằm ven sông Hồng. Mua lụa, khăn tại xưởng dệt."],
    ["lang-vu-dai", "Làng Vũ Đại", "Hà Nam", "diem-nho", "Xã Hòa Hậu, Lý Nhân cũ, Hà Nam cũ (nay Ninh Bình)", 20.550, 106.080, "Quê nhà văn Nam Cao, làng trong truyện Chí Phèo. Có nhà lưu niệm Nam Cao; mua cá kho làng Vũ Đại làm quà.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-hoa-vi-khe", "Làng hoa Vị Khê", "Nam Định", "lang-hoa", "Xã Điền Xá, Nam Trực cũ, Nam Định cũ (nay Ninh Bình)", 20.440, 106.130, "Làng hoa, cây cảnh hơn 700 năm. Vườn thế, cây cảnh nghệ thuật; đẹp nhất trước Tết."],
    ["lang-duc-dong-tong-xa", "Làng đúc đồng Tống Xá", "Nam Định", "lang-nghe", "Xã Yên Xá, Ý Yên cũ, Nam Định cũ (nay Ninh Bình)", 20.310, 106.030, "Làng đúc đồng lớn, đúc chuông, tượng. Xem rót đồng nếu gặp ngày đúc; ghép với Làng gỗ La Xuyên kề bên."],
    ["lang-go-la-xuyen", "Làng gỗ La Xuyên", "Nam Định", "lang-nghe", "Xã Yên Ninh, Ý Yên cũ, Nam Định cũ (nay Ninh Bình)", 20.330, 106.040, "Làng chạm khắc gỗ mỹ nghệ, đồ thờ. Đi cùng Làng đúc đồng Tống Xá."],
    ["chua-dich-long", "Chùa Địch Lộng", "", "chua-thap", "Xã Gia Thanh, Gia Viễn cũ, Ninh Bình", 20.37, 105.88, "Chùa trong hang núi đá, có động Địch Lộng, được gọi là Nam thiên đệ tam động. Vắng khách hơn Bái Đính."],
    ["chua-long-doi-son", "Chùa Long Đọi Sơn", "Hà Nam", "chua-thap", "Xã Đọi Sơn, Duy Tiên cũ, Hà Nam cũ (nay Ninh Bình)", 20.6, 105.98, "Chùa thời Lý trên đỉnh núi Đọi, còn bia Sùng Thiện Diên Linh. Leo khoảng 300 bậc, ghép với Làng trống Đọi Tam."],
    ["chua-pho-minh", "Chùa Phổ Minh", "Nam Định", "chua-thap", "Phường Lộc Vượng, Nam Định cũ (nay Ninh Bình)", 20.45, 106.18, "Chùa có tháp Phổ Minh 14 tầng thời Trần. Đi cùng Đền Trần Nam Định, cách vài trăm mét."],
    ["chua-keo-hanh-thien", "Chùa Keo Hành Thiện", "Nam Định", "chua-thap", "Xã Xuân Hồng, Xuân Trường cũ, Nam Định cũ (nay Ninh Bình)", 20.3, 106.33, "Chùa cổ có gác chuông gỗ đẹp, nằm trong làng Hành Thiện nổi tiếng hiếu học."],
    ["phu-day", "Phủ Dầy", "Nam Định", "chua-thap", "Xã Kim Thái, Vụ Bản cũ, Nam Định cũ (nay Ninh Bình)", 20.37, 106.1, "Quần thể thờ Thánh Mẫu Liễu Hạnh, trung tâm tín ngưỡng thờ Mẫu (di sản UNESCO). Lễ hội tháng 3 âm lịch."],
    ["dong-thien-ha", "Động Thiên Hà", "", "diem-nho", "Xã Gia Vân, Gia Viễn cũ, Ninh Bình", 20.33, 105.84, "Hang động có sông ngầm, đi thuyền và đi bộ trong động. Gần Đầm Vân Long, ít người hơn Tràng An."]
  ],
  "lai-chau": [
    ["ban-vang-pheo", "Bản Vàng Pheo", "", "diem-nho", "Xã Mường So, Phong Thổ, Lai Châu", 22.520, 103.360, "Bản người Thái trắng ở thung lũng Mường So, nhà sàn, dệt thổ cẩm, có homestay. Ghép với suối khoáng nóng Phong Thổ (Vàng Bó).", { price: "Miễn phí vào bản" }],
    ["suoi-khoang-phong-tho", "Suối khoáng nóng Phong Thổ", "", "suoi-thac", "Xã Phong Thổ, Lai Châu", 22.53, 103.35, "Điểm tắm khoáng nóng của người Dao, Thái quanh Phong Thổ. Hợp nghỉ chân trên cung Lai Châu – Sa Pa.", { price: "Tắm khoáng khoảng 30.000–100.000đ (ước tính, chưa kiểm)" }]
  ],
  "dien-bien": [
    ["ban-him-lam", "Bản Him Lam", "", "diem-nho", "Phường Him Lam, TP Điện Biên Phủ", 21.385, 103.030, "Bản người Thái ven thành phố với nhà sàn, ẩm thực Thái (cá nướng pa pỉnh tộp, xôi nếp nương) và múa xòe buổi tối theo đoàn.", { price: "Miễn phí vào bản", hours: "Ban ngày; múa xòe buổi tối theo đoàn" }],
    ["den-tho-liet-si-dbp", "Đền thờ Liệt sĩ tại chiến trường Điện Biên Phủ", "", "chua-thap", "Phường Mường Thanh, TP Điện Biên Phủ", 21.392, 103.022, "Đền tưởng niệm các liệt sĩ hy sinh trong chiến dịch Điện Biên Phủ, dưới chân đồi D1. Ghép với Tượng đài Chiến thắng."]
  ],
  "lang-son": [
    ["lang-quynh-son", "Làng du lịch cộng đồng Quỳnh Sơn", "", "diem-nho", "Xã Bắc Sơn, Lạng Sơn", 21.900, 106.320, "Làng người Tày với nhà sàn homestay giữa thung lũng lúa Bắc Sơn. Đẹp nhất mùa lúa chín tháng 6 và tháng 9–10; buổi tối có hát then, đàn tính.", { price: "Miễn phí vào làng; homestay tính riêng" }],
    ["den-bac-le", "Đền Bắc Lệ", "", "chua-thap", "Xã Tân Thành, Hữu Lũng, Lạng Sơn", 21.7, 106.58, "Đền thờ Mẫu linh thiêng của xứ Lạng, nằm trên đồi thông ven quốc lộ 1A."],
    ["chua-tien-gieng-tien", "Chùa Tiên – Giếng Tiên", "", "chua-thap", "Phường Chi Lăng, TP Lạng Sơn", 21.86, 106.76, "Chùa trong hang núi đá giữa thành phố, cạnh giếng nước cổ. Ghép với Tam Thanh, Nhị Thanh trong buổi sáng."]
  ],
  "dong-nai": [
    ["nha-dai-ta-lai", "Nhà dài Tà Lài", "", "diem-nho", "Xã Tà Lài, Tân Phú, Đồng Nai", 11.380, 107.370, "Nhà dài du lịch cộng đồng của người S'tiêng, Mạ bên rìa Vườn quốc gia Nam Cát Tiên. Ở lại, đạp xe qua làng, xem dệt thổ cẩm và nghe cồng chiêng.", { price: "Chưa kiểm được; lưu trú tính theo đêm" }],
    ["chua-buu-phong", "Chùa Bửu Phong", "", "chua-thap", "Phường Bửu Long, Biên Hòa, Đồng Nai", 10.96, 106.8, "Chùa cổ trên núi đá Bửu Long, nhìn xuống hồ Long Ẩn. Ghép với khu du lịch Bửu Long."],
    ["that-phu-co-mieu", "Thất Phủ cổ miếu (Chùa Ông Biên Hòa)", "", "chua-thap", "Phường Hiệp Hòa (cù lao Phố), Biên Hòa, Đồng Nai", 10.95, 106.82, "Miếu Hoa kiều cổ nhất Nam Bộ trên cù lao Phố, chạm khắc gốm tinh xảo."]
  ],
  "dong-thap": [
    ["lo-banh-phong-tom-sa-giang", "Lò bánh phồng tôm Sa Giang", "", "lang-nghe", "Phường Sa Đéc, Đồng Tháp", 10.300, 105.760, "Sa Đéc nổi tiếng bánh phồng tôm, hủ tiếu và bột gạo. Ghép với Làng hoa kiểng Sa Đéc và Nhà cổ Huỳnh Thủy Lê trong nửa ngày."],
    ["chua-kien-an-cung", "Chùa Kiến An Cung", "", "chua-thap", "Phường Sa Đéc, Đồng Tháp", 10.29, 105.76, "Hội quán người Hoa Phúc Kiến, chạm khắc gốm và gỗ tinh xảo. Ghép với Nhà cổ Huỳnh Thủy Lê."]
  ],
  "son-la": [
    ["ban-mong", "Bản Mòng", "", "diem-nho", "Phường Chiềng Sinh, ven TP Sơn La", 21.350, 103.920, "Bản Thái có suối khoáng nóng, nhà sàn, cách trung tâm Sơn La khoảng 10 phút. Hợp nghỉ chân và ngâm khoáng."],
    ["thac-chieng-khoa", "Thác Chiềng Khoa", "", "suoi-thac", "Xã Chiềng Khoa, Vân Hồ, Sơn La", 20.8, 104.73, "Thác nhiều tầng đổ xuống thung lũng lúa, đẹp mùa nước tháng 6–10. Đường vào hơi khó, đi xe máy."]
  ],
  "lao-cai": [
    ["thung-lung-hoa-bac-ha", "Thung lũng mận Bắc Hà", "", "lang-hoa", "Xã Bắc Hà, Lào Cai", 22.540, 104.290, "Cao nguyên trắng hoa mận khoảng tháng 1–2. Ghép với chợ phiên Bắc Hà sáng Chủ nhật."],
    ["den-bao-ha", "Đền Bảo Hà", "", "chua-thap", "Xã Bảo Hà, Bảo Yên, Lào Cai", 22.18, 104.32, "Đền thờ Ông Hoàng Bảy bên sông Hồng, điểm hành hương lớn của tín ngưỡng thờ Mẫu."],
    ["den-thuong-lao-cai", "Đền Thượng Lào Cai", "", "chua-thap", "Phường Lào Cai, TP Lào Cai cũ", 22.5, 103.97, "Đền thờ Trần Hưng Đạo trên đồi giữa thành phố biên giới, gần cửa khẩu Lào Cai."],
    ["suoi-nong-tram-tau", "Suối khoáng nóng Trạm Tấu", "Yên Bái", "suoi-thac", "Xã Trạm Tấu, Yên Bái cũ (nay Lào Cai)", 21.47, 104.38, "Bể tắm khoáng nóng lộ thiên giữa núi, của người H'Mông, Thái. Ghép trên đường đi Tà Xùa hoặc Mù Cang Chải.", { price: "Tắm khoảng 20.000–50.000đ (ước tính, chưa kiểm)" }]
  ],
  "cao-bang": [
    ["lang-giay-ban-tat", "Làng giấy bản Tát", "", "lang-nghe", "Xã Tam Kim, Nguyên Bình cũ, Cao Bằng", 22.550, 105.920, "Bản người Dao Tiền làm giấy bản thủ công từ cây vỏ dó. Hợp kết hợp chuyến Phia Oắc – Phia Đén."],
    ["den-ky-sam", "Đền Kỳ Sầm", "", "chua-thap", "Xã Vĩnh Quang, ven TP Cao Bằng", 22.62, 106.3, "Đền thờ Nùng Trí Cao, lễ hội lớn mùng 10 tháng Giêng."]
  ],
  "phu-tho": [
    ["phuong-xoan-an-thai", "Phường Xoan An Thái", "", "diem-nho", "Phường Phượng Lâu (An Thái cũ), Việt Trì, Phú Thọ", 21.330, 105.360, "Một trong 4 phường Xoan gốc, nơi gìn giữ hát Xoan (di sản văn hóa phi vật thể UNESCO). Có thể xem biểu diễn tại đình làng nếu hẹn trước.", { price: "Miễn phí vào đình; xem diễn theo đoàn, hỏi trước" }],
    ["lang-non-sai-nga", "Làng nón Sai Nga", "", "lang-nghe", "Xã Sai Nga, Cẩm Khê cũ, Phú Thọ", 21.400, 105.130, "Làng làm nón lá truyền thống của Phú Thọ. Xem các công đoạn khâu nón tại nhà dân."],
    ["lang-gom-huong-canh", "Làng gốm Hương Canh", "Vĩnh Phúc", "lang-nghe", "Xã Hương Canh, Bình Xuyên cũ, Vĩnh Phúc cũ (nay Phú Thọ)", 21.280, 105.650, "Làng gốm sành nâu lâu đời, nổi tiếng chum, vại, tiểu sành. Còn vài lò thủ công."],
    ["lang-moc-thanh-lang", "Làng mộc Thanh Lãng", "Vĩnh Phúc", "lang-nghe", "Xã Thanh Lãng, Bình Xuyên cũ, Vĩnh Phúc cũ (nay Phú Thọ)", 21.230, 105.660, "Làng mộc gia dụng, đồ gỗ lớn của Vĩnh Phúc. Đường làng là dãy xưởng mộc."],
    ["chua-xuan-lung", "Chùa Xuân Lũng", "", "chua-thap", "Xã Xuân Lũng, Lâm Thao cũ, Phú Thọ", 21.31, 105.28, "Chùa cổ thời Trần còn nhiều cổ vật, bia đá. Ghép trên đường về Đền Hùng."],
    ["chua-ha-tien", "Chùa Hà Tiên", "Vĩnh Phúc", "chua-thap", "Phường Liên Bảo, Vĩnh Yên, Vĩnh Phúc cũ (nay Phú Thọ)", 21.31, 105.59, "Chùa cổ trên đồi ven Đầm Vạc, kiến trúc mới đẹp, khuôn viên rộng."],
    ["thac-bac-tam-dao", "Thác Bạc Tam Đảo", "Vĩnh Phúc", "suoi-thac", "Thị trấn Tam Đảo, Vĩnh Phúc cũ (nay Phú Thọ)", 21.46, 105.64, "Thác cao khoảng 50 m ngay sát thị trấn Tam Đảo, đi bộ xuống vài trăm bậc.", { price: "Vé khoảng 10.000–20.000đ (ước tính, chưa kiểm)" }],
    ["thac-mu", "Thác Mu", "Hòa Bình", "suoi-thac", "Xã Lạc Sơn, Hòa Bình cũ (nay Phú Thọ)", 20.62, 105.3, "Thác nhiều tầng trong rừng nguyên sinh, có khu nghỉ dưỡng và bể tắm suối."],
    ["suoi-khoang-kim-boi", "Suối khoáng nóng Kim Bôi", "Hòa Bình", "suoi-thac", "Xã Kim Bôi, Hòa Bình cũ (nay Phú Thọ)", 20.67, 105.53, "Vùng khoáng nóng nổi tiếng, nhiều khu tắm khoáng từ bình dân đến nghỉ dưỡng.", { price: "Tắm khoáng khoảng 100.000–500.000đ tùy khu (ước tính, chưa kiểm)" }],
    ["chua-tien-lac-thuy", "Chùa Tiên Lạc Thủy", "Hòa Bình", "chua-thap", "Xã Lạc Thủy, Hòa Bình cũ (nay Phú Thọ)", 20.5, 105.75, "Chùa trong hang núi đá vôi, có suối nước trong. Lễ hội đầu xuân."]
  ],
  "thai-nguyen": [
    ["lang-che-la-bang", "Làng chè La Bằng", "", "lang-nghe", "Xã La Bằng, Đại Từ cũ, Thái Nguyên", 21.680, 105.620, "Vùng chè dưới chân Tam Đảo, có homestay chè và xưởng sao chè thủ công. Ghép với Hồ Núi Cốc."],
    ["thac-mua-roi", "Thác Mưa Rơi", "", "suoi-thac", "Xã Thần Sa, Võ Nhai, Thái Nguyên", 21.75, 106.03, "Thác nước đổ từ vách đá như mưa, nằm trong khu bảo tồn Thần Sa – Phượng Hoàng."]
  ],
  "tuyen-quang": [
    ["lang-det-lanh-lung-tam", "Làng dệt lanh Lùng Tám", "Hà Giang", "lang-nghe", "Xã Lùng Tám, Quản Bạ cũ, Hà Giang cũ (nay Tuyên Quang)", 23.050, 105.130, "Hợp tác xã dệt lanh của người H'Mông: trồng lanh, se sợi, dệt, vẽ sáp ong. Mua vải lanh, khăn tại xưởng; nằm trên đường Quản Bạ – Yên Minh."],
    ["lang-det-tho-cam-lam-binh", "Bản dệt thổ cẩm Thượng Lâm", "", "lang-nghe", "Xã Thượng Lâm, Lâm Bình, Tuyên Quang", 22.470, 105.220, "Bản người Tày, Dao còn dệt thổ cẩm, gần hồ Na Hang. Ở homestay nhà sàn, xem dệt vải buổi tối."],
    ["chua-sung-khanh", "Chùa Sùng Khánh", "Hà Giang", "chua-thap", "Xã Đạo Đức, Vị Xuyên cũ, Hà Giang cũ (nay Tuyên Quang)", 22.68, 104.95, "Chùa thời Trần còn chuông đồng cổ, yên tĩnh bên sông Lô. Ghép trên đường lên TP Hà Giang."]
  ],
  "thanh-hoa": [
    ["lang-coi-nga-son", "Làng cói Nga Sơn", "", "lang-nghe", "Xã Nga Sơn, Thanh Hóa", 20.000, 105.980, "Vùng chiếu cói Nga Sơn nổi tiếng. Xem dệt chiếu, đan túi cói; ghép với Động Từ Thức gần đó."],
    ["lang-duc-dong-tra-dong", "Làng đúc đồng Trà Đông", "", "lang-nghe", "Xã Thiệu Trung, Thiệu Hóa cũ, Thanh Hóa", 19.920, 105.650, "Làng đúc đồng truyền thống: trống đồng, chuông, tượng. Xem rót đồng nếu gặp ngày đúc."],
    ["lang-co-dong-son", "Làng cổ Đông Sơn", "", "diem-nho", "Phường Hàm Rồng, TP Thanh Hóa", 19.830, 105.800, "Làng gắn với nền văn hóa Đông Sơn và trống đồng, còn nhà cổ, giếng cổ, ngõ đá. Ghép với núi Hàm Rồng.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["phu-na", "Phủ Na", "", "chua-thap", "Xã Xuân Du, Như Thanh, Thanh Hóa", 19.6, 105.62, "Quần thể đền thờ Mẫu Thượng Ngàn trên núi Nưa, cảnh rừng núi đẹp."],
    ["den-song-son", "Đền Sòng Sơn", "", "chua-thap", "Phường Bắc Sơn, Bỉm Sơn, Thanh Hóa", 20.08, 105.86, "Đền thờ Mẫu Liễu Hạnh trên đèo Ba Dội, điểm dừng chân trên quốc lộ 1A."]
  ],
  "nghe-an": [
    ["lang-mam-van-phan", "Làng nước mắm Vạn Phần", "", "lang-nghe", "Xã Diễn Châu, Nghệ An", 19.030, 105.620, "Làng làm nước mắm và mắm tôm truyền thống ven biển Diễn Châu. Mua tại nhà làm, xem bể ủ chượp."],
    ["lang-tho-cam-mon-son", "Bản dệt thổ cẩm Môn Sơn", "", "lang-nghe", "Xã Môn Sơn, Con Cuông, Nghệ An", 19.030, 104.880, "Bản người Thái dệt thổ cẩm, sát Vườn quốc gia Pù Mát. Ở homestay, xem dệt vải, ghép với khe Khặng."],
    ["doi-che-thanh-chuong", "Đồi chè Thanh Chương", "", "diem-nho", "Xã Thanh Chương, Nghệ An", 18.730, 105.300, "Đồi chè trải dài nhiều tầng giữa thung lũng, đẹp nhất sáng sớm và lúc hoàng hôn. Đường vào đi xe máy dễ hơn ô tô.", { price: "Miễn phí", hours: "Ban ngày; đẹp nhất sáng sớm" }],
    ["den-ong-hoang-muoi", "Đền Ông Hoàng Mười", "", "chua-thap", "Xã Hưng Thịnh, Hưng Nguyên, Nghệ An", 18.62, 105.72, "Đền thờ Ông Hoàng Mười bên sông Lam, lễ hội lớn tháng 10 âm lịch."],
    ["den-qua-son", "Đền Quả Sơn", "", "chua-thap", "Xã Bồi Sơn, Đô Lương, Nghệ An", 18.9, 105.31, "Đền thờ Uy Minh Vương Lý Nhật Quang, kiến trúc gỗ cổ trên đồi."],
    ["chua-dai-tue", "Chùa Đại Tuệ", "", "chua-thap", "Xã Nam Anh, Nam Đàn, Nghệ An", 18.67, 105.53, "Chùa trên núi Đại Huệ, nhìn toàn cảnh đồng bằng Nam Đàn. Đường lên dốc, có xe điện."]
  ],
  "ha-tinh": [
    ["lang-moc-thai-yen", "Làng mộc Thái Yên", "", "lang-nghe", "Xã Thái Yên, Đức Thọ cũ, Hà Tĩnh", 18.530, 105.620, "Làng mộc truyền thống lớn nhất Hà Tĩnh, làm đồ gỗ dân dụng và mỹ nghệ."],
    ["lang-truong-luu", "Làng Trường Lưu", "", "diem-nho", "Xã Trường Lưu, Can Lộc cũ, Hà Tĩnh", 18.470, 105.680, "Làng văn hóa cổ gắn với Nguyễn Huy Oánh, Nguyễn Huy Tự, còn nhà thờ họ và mộc bản Trường Lưu. Đi bộ 1 giờ quanh làng.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["den-cho-cui", "Đền Chợ Củi", "", "chua-thap", "Xã Xuân Hội, Nghi Xuân, Hà Tĩnh", 18.67, 105.75, "Đền thờ Thánh Mẫu bên cửa sông Lam, điểm hành hương lớn của Hà Tĩnh."],
    ["thac-vu-mon", "Thác Vũ Môn", "", "suoi-thac", "Xã Hương Quang, Vũ Quang, Hà Tĩnh", 18.31, 105.33, "Thác nước trong Vườn quốc gia Vũ Quang, đi bộ đường rừng. Đi mùa khô, hỏi kiểm lâm trước."],
    ["suoi-nong-son-kim", "Suối nước nóng Sơn Kim", "", "suoi-thac", "Xã Sơn Kim, Hương Sơn, Hà Tĩnh", 18.45, 105.18, "Mỏ nước khoáng nóng gần cửa khẩu Cầu Treo, có khu tắm khoáng."]
  ],
  "quang-tri": [
    ["lang-mam-canh-duong", "Làng biển Cảnh Dương", "Quảng Bình", "lang-nghe", "Xã Cảnh Dương, Quảng Trạch cũ, Quảng Bình cũ (nay Quảng Trị)", 17.870, 106.430, "Làng biển cổ với nghề làm nước mắm và lễ hội cầu ngư. Bãi biển vắng, ăn hải sản giá dân địa phương."],
    ["chua-sac-tu-tinh-quang", "Chùa Sắc Tứ Tịnh Quang", "", "chua-thap", "Xã Triệu Phong, Quảng Trị", 16.77, 107.16, "Chùa cổ được vua Minh Mạng ban sắc, kiến trúc gỗ truyền thống."],
    ["suoi-nuoc-nong-bang", "Suối nước nóng Bang", "Quảng Bình", "suoi-thac", "Xã Lệ Thủy, Quảng Bình cũ (nay Quảng Trị)", 17.12, 106.63, "Mạch nước nóng phun lên mặt đất, có khu tắm khoáng và luộc trứng bằng nước suối."]
  ],
  "hue": [
    ["lang-tranh-sinh", "Làng tranh Sình", "", "lang-nghe", "Xã Phú Mậu, Phú Vang cũ, Huế", 16.530, 107.580, "Làng tranh in mộc bản dân gian dùng trong thờ cúng. Có nghệ nhân in và tô màu tranh tại nhà, cho khách tự tô thử."],
    ["lang-hoa-giay-thanh-tien", "Làng hoa giấy Thanh Tiên", "", "lang-nghe", "Xã Phú Mậu, Phú Vang cũ, Huế", 16.520, 107.600, "Làng làm hoa sen giấy, hoa giấy thờ 400 năm tuổi. Mua hoa sen giấy làm quà, có thể tự làm thử dưới hướng dẫn của nghệ nhân."],
    ["lang-non-tay-ho", "Làng nón Tây Hồ", "", "lang-nghe", "Xã Phú Hồ, Phú Vang cũ, Huế", 16.470, 107.640, "Làng làm nón bài thơ Huế. Xem thợ khâu nón và lồng tranh, thơ giữa hai lớp lá."],
    ["lang-gom-phuoc-tich", "Làng cổ Phước Tích", "", "lang-nghe", "Phường Phong Hòa, Phong Điền, Huế", 16.650, 107.370, "Làng gốm cổ ven sông Ô Lâu với nhiều nhà rường cổ. Xem làm gốm nồi niêu, ở homestay nhà rường."],
    ["lang-duc-dong-phuong-duc", "Phường Đúc Huế", "", "lang-nghe", "Phường Phường Đúc, Huế", 16.450, 107.560, "Làng đúc đồng thời Nguyễn, đúc chuông, đỉnh, tượng cho cung đình xưa. Xem lò đúc gia đình."],
    ["lang-kim-hoan-ke-mon", "Làng kim hoàn Kế Môn", "", "lang-nghe", "Xã Điền Môn, Phong Điền, Huế", 16.620, 107.420, "Làng tổ nghề kim hoàn của Huế và miền Nam. Ít khách du lịch, hợp người thích tìm hiểu nghề."],
    ["chua-dieu-de", "Chùa Diệu Đế", "", "chua-thap", "Phường Gia Hội, Huế", 16.47, 107.59, "Quốc tự thời Thiệu Trị bên sông Đông Ba, gần chợ Đông Ba."],
    ["chua-thuyen-ton", "Chùa Thuyền Tôn", "", "chua-thap", "Phường Thủy Xuân, Huế", 16.43, 107.55, "Chùa trên núi Thiên Thai, có tượng Phật lộ thiên và rừng thông yên tĩnh. Ghép với Làng hương Thủy Xuân."],
    ["chua-bao-quoc", "Chùa Báo Quốc", "", "chua-thap", "Phường Phường Đúc, Huế", 16.45, 107.57, "Quốc tự trên đồi Hàm Long, nơi có trường Phật học lâu đời."],
    ["lang-gia-long", "Lăng Gia Long", "", "chua-thap", "Xã Hương Thọ, Huế", 16.37, 107.6, "Lăng vua Gia Long giữa đồi núi, ít khách nhất trong các lăng. Đường đi qua đò hoặc vòng xa.", { price: "Vé khoảng 100.000–150.000đ (ước tính, chưa kiểm)" }],
    ["thien-vien-truc-lam-bach-ma", "Thiền viện Trúc Lâm Bạch Mã", "", "chua-thap", "Xã Lộc Hòa, Phú Lộc, Huế", 16.21, 107.88, "Thiền viện bên hồ Truồi, chân núi Bạch Mã, cảnh hồ núi yên tĩnh."],
    ["thac-do-quyen", "Thác Đỗ Quyên", "", "suoi-thac", "Vườn quốc gia Bạch Mã, Huế", 16.19, 107.86, "Thác cao khoảng 300 m, mùa hoa đỗ quyên nở tháng 2–4. Đi bộ đường rừng, đặt xe vườn quốc gia.", { price: "Vé vườn quốc gia khoảng 60.000đ (ước tính, chưa kiểm)" }],
    ["suoi-voi", "Suối Voi", "", "suoi-thac", "Xã Lộc Tiến, Phú Lộc, Huế", 16.27, 107.83, "Suối nhiều hồ nước trong, tảng đá lớn, tắm mát mùa hè. Cách Huế khoảng 60 km.", { price: "Vé khoảng 10.000–20.000đ (ước tính, chưa kiểm)" }],
    ["doi-thong-thien-an", "Đồi Thiên An", "", "diem-nho", "Phường Thủy Bằng, Huế", 16.42, 107.58, "Đồi thông có hồ Thủy Tiên bỏ hoang và tu viện Thiên An, nơi dã ngoại, chụp ảnh.", { price: "Miễn phí", hours: "Ban ngày" }]
  ],
  "da-nang": [
    ["lang-da-non-nuoc", "Làng đá mỹ nghệ Non Nước", "", "lang-nghe", "Phường Hòa Hải, Ngũ Hành Sơn, Đà Nẵng", 16.003, 108.262, "Làng điêu khắc đá dưới chân Ngũ Hành Sơn. Xem thợ chạm; giá đồ đá chênh nhiều giữa các cửa hàng, nên so giá."],
    ["lang-nuoc-mam-nam-o", "Làng nước mắm Nam Ô", "", "lang-nghe", "Phường Hòa Hiệp Nam, Liên Chiểu, Đà Nẵng", 16.115, 108.130, "Làng nước mắm cá cơm truyền thống ven biển, cạnh rạn Nam Ô. Đi sáng sớm xem ghềnh đá và mua mắm tại nhà làm."],
    ["lang-chieu-cam-ne", "Làng chiếu Cẩm Nê", "", "lang-nghe", "Xã Hòa Tiến, Hòa Vang cũ, Đà Nẵng", 15.980, 108.150, "Làng dệt chiếu và làm bánh tráng Cẩm Lệ. Ăn bánh tráng nướng tại làng."],
    ["lang-moc-kim-bong", "Làng mộc Kim Bồng", "Quảng Nam", "lang-nghe", "Xã Cẩm Kim, đối diện phố cổ Hội An, Quảng Nam cũ (nay Đà Nẵng)", 15.870, 108.320, "Làng mộc đóng ghe và chạm gỗ, đi đò từ Hội An qua. Đạp xe quanh làng nửa buổi, ghép với Làng gốm Thanh Hà."],
    ["lang-lua-ma-chau", "Làng lụa Mã Châu", "Quảng Nam", "lang-nghe", "Xã Duy Xuyên, Quảng Nam cũ (nay Đà Nẵng)", 15.820, 108.250, "Làng dệt lụa tơ tằm truyền thống, gần Mỹ Sơn. Ghép với thánh địa Mỹ Sơn cùng ngày."],
    ["lang-bich-hoa-tam-thanh", "Làng bích họa Tam Thanh", "Quảng Nam", "diem-nho", "Xã Tam Thanh, Tam Kỳ, Quảng Nam cũ (nay Đà Nẵng)", 15.590, 108.510, "Làng chài với tường nhà vẽ bích họa, cạnh bãi biển Tam Thanh. Chụp ảnh buổi sáng, ăn hải sản ở bãi.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-co-loc-yen", "Làng cổ Lộc Yên", "Quảng Nam", "diem-nho", "Xã Tiên Phước, Quảng Nam cũ (nay Đà Nẵng)", 15.470, 108.290, "Làng cổ với ngõ đá, nhà rường gỗ trăm năm giữa vùng đồi. Yên tĩnh, ít khách.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["suoi-luong", "Suối Lương", "", "suoi-thac", "Phường Hòa Hiệp Bắc, Liên Chiểu, Đà Nẵng", 16.18, 108.12, "Suối chân đèo Hải Vân, nhiều quán chòi tắm suối và ăn gà, hải sản.", { price: "Vé khoảng 20.000–30.000đ (ước tính, chưa kiểm)" }],
    ["thap-bang-an", "Tháp Bằng An", "Quảng Nam", "chua-thap", "Phường Điện An, Điện Bàn, Quảng Nam cũ (nay Đà Nẵng)", 15.89, 108.24, "Tháp Chăm hình bát giác duy nhất còn lại, bên quốc lộ 1A."],
    ["thap-khuong-my", "Tháp Khương Mỹ", "Quảng Nam", "chua-thap", "Xã Tam Xuân, Núi Thành, Quảng Nam cũ (nay Đà Nẵng)", 15.51, 108.5, "Cụm ba tháp Chăm thế kỷ 10, hoa văn trang trí tinh xảo."],
    ["ho-phu-ninh", "Hồ Phú Ninh", "Quảng Nam", "diem-nho", "Xã Tam Đại, Phú Ninh, Quảng Nam cũ (nay Đà Nẵng)", 15.48, 108.43, "Hồ lớn giữa đồi rừng với nhiều đảo nhỏ, đi thuyền, cắm trại."]
  ],
  "quang-ngai": [
    ["lang-kon-ko-tu", "Làng Kon Kơ Tu", "Kon Tum", "diem-nho", "Xã Đăk Rơ Wa, ven TP Kon Tum, Kon Tum cũ (nay Quảng Ngãi)", 14.330, 108.060, "Làng Ba Na bên sông Đăk Bla, có nhà rông, homestay, dệt thổ cẩm. Ghép với Làng Kon K'Lor và cầu treo.", { price: "Miễn phí vào làng" }],
    ["suoi-khoang-thach-bich", "Suối khoáng nóng Thạch Bích", "", "suoi-thac", "Xã Thạch Bích, Trà Bồng, Quảng Ngãi", 15.15, 108.58, "Mạch nước khoáng nóng giữa rừng núi Trà Bồng, có khu tắm."],
    ["thap-chanh-lo", "Tháp Chánh Lộ", "", "chua-thap", "Phường Nghĩa Lộ, TP Quảng Ngãi", 15.13, 108.83, "Tháp Chăm thế kỷ 11 giữa thành phố, đã được trùng tu."],
    ["thac-lo-ba", "Thác Lô Ba", "Kon Tum", "suoi-thac", "Xã Măng Đen, Kon Plông, Kon Tum cũ (nay Quảng Ngãi)", 14.62, 108.3, "Thác trong rừng thông Măng Đen, đi bộ ngắn. Ghép với hồ Đăk Ke, Đức Mẹ Măng Đen."]
  ],
  "gia-lai": [
    ["lang-non-ngua-phu-gia", "Làng nón ngựa Phú Gia", "Bình Định", "lang-nghe", "Xã Cát Tường, Phù Cát cũ, Bình Định cũ (nay Gia Lai)", 13.950, 109.080, "Làng làm nón ngựa, loại nón quý xưa dành cho người cưỡi ngựa. Còn ít nghệ nhân, nên hẹn trước."],
    ["lang-ruou-bau-da", "Làng rượu Bàu Đá", "Bình Định", "lang-nghe", "Phường Nhơn Lộc, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.070, "Làng nấu rượu Bàu Đá nổi tiếng Bình Định. Mua tại lò nấu; tránh mua rượu trôi nổi ven đường."],
    ["lang-banh-trang-truong-cuu", "Làng bánh tráng Trường Cửu", "Bình Định", "lang-nghe", "Xã Nhơn Phúc, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.090, "Làng tráng bánh tráng nước dừa, bánh tráng mè. Đi buổi sáng xem tráng và phơi bánh."],
    ["lang-det-phuong-danh", "Làng dệt Phương Danh", "Bình Định", "lang-nghe", "Phường Đập Đá, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.110, "Làng dệt vải, khăn truyền thống ven thành Hoàng Đế. Ghép với tháp Cánh Tiên và nón lá Gò Găng."],
    ["lang-mai-nhon-an", "Làng mai vàng Nhơn An", "Bình Định", "lang-hoa", "Xã Nhơn An, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.100, "Làng trồng mai vàng lớn nhất miền Trung. Đẹp nhất tháng Chạp khi mai được tuốt lá, chuẩn bị Tết."],
    ["thap-duong-long", "Tháp Dương Long", "Bình Định", "chua-thap", "Xã Tây Bình, Tây Sơn, Bình Định cũ (nay Gia Lai)", 13.97, 108.97, "Cụm ba tháp Chăm cao nhất Việt Nam (khoảng 40 m), gọi là tháp Ngà."],
    ["thap-canh-tien", "Tháp Cánh Tiên", "Bình Định", "chua-thap", "Phường Nhơn Hậu, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.89, 109.11, "Tháp Chăm trong lòng thành Đồ Bàn xưa, đẹp lúc hoàng hôn. Ghép với Làng dệt Phương Danh."],
    ["chua-buu-minh", "Chùa Bửu Minh", "", "chua-thap", "Xã Nghĩa Hưng, Chư Păh, Gia Lai", 14.1, 107.94, "Chùa kiến trúc kết hợp nhà rông Tây Nguyên, giữa đồi chè và hồ Biển Hồ."]
  ],
  "dak-lak": [
    ["lang-banh-trang-hoa-da", "Làng bánh tráng Hòa Đa", "Phú Yên", "lang-nghe", "Xã An Mỹ, Tuy An cũ, Phú Yên cũ (nay Đắk Lắk)", 13.250, 109.250, "Làng bánh tráng nổi tiếng Phú Yên, bánh tráng dày, mè. Ghép với Gành Đá Đĩa và đầm Ô Loan."],
    ["thap-yang-prong", "Tháp Yang Prong", "", "chua-thap", "Xã Ea Rốk, Ea Súp, Đắk Lắk", 12.93, 107.68, "Tháp Chăm duy nhất ở Tây Nguyên, nằm giữa rừng khộp. Đường xa, đi mùa khô."],
    ["chua-da-trang", "Chùa Đá Trắng", "Phú Yên", "chua-thap", "Xã Hòa Xuân, Tuy An cũ, Phú Yên cũ (nay Đắk Lắk)", 13.28, 109.22, "Chùa trên núi, có tháp cổ và đường lên bằng bậc đá, nhìn xuống đồng bằng ven biển."],
    ["suoi-khoang-phu-sen", "Suối khoáng nóng Phú Sen", "Phú Yên", "suoi-thac", "Xã Hòa Định Tây, Phú Hòa cũ, Phú Yên cũ (nay Đắk Lắk)", 13.08, 109.13, "Khu tắm khoáng nóng và bùn khoáng gần Tuy Hòa."]
  ],
  "khanh-hoa": [
    ["lang-det-my-nghiep", "Làng dệt thổ cẩm Mỹ Nghiệp", "Ninh Thuận", "lang-nghe", "Xã Phước Dân, Ninh Phước cũ, Ninh Thuận cũ (nay Khánh Hòa)", 11.537, 108.940, "Làng dệt thổ cẩm của người Chăm, gần Làng gốm Bàu Trúc và tháp Po Klong Garai. Xem dệt khung cửi, mua khăn, túi."],
    ["lang-gom-lu-cam", "Làng gốm Lư Cấm", "", "lang-nghe", "Phường Ngọc Hiệp, Nha Trang, Khánh Hòa", 12.280, 109.170, "Làng gốm đất nung lâu đời ven sông Cái, có xưởng cho khách tự nặn thử. Cách trung tâm Nha Trang khoảng 15 phút."],
    ["thap-hoa-lai", "Tháp Hòa Lai", "Ninh Thuận", "chua-thap", "Xã Bắc Phong, Thuận Bắc cũ, Ninh Thuận cũ (nay Khánh Hòa)", 11.68, 109.02, "Cụm tháp Chăm cổ thế kỷ 9 ven quốc lộ 1A, một trong những tháp Chăm sớm nhất."],
    ["thap-po-rome", "Tháp Po Rome", "Ninh Thuận", "chua-thap", "Xã Phước Hữu, Ninh Phước cũ, Ninh Thuận cũ (nay Khánh Hòa)", 11.48, 108.89, "Tháp Chăm trên đồi, thờ vua Po Rome. Ghép với Làng gốm Bàu Trúc."],
    ["thac-ta-gu", "Thác Tà Gụ", "", "suoi-thac", "Xã Khánh Sơn, Khánh Hòa", 12.03, 108.89, "Thác nhiều tầng giữa rừng Khánh Sơn, đi kèm vườn sầu riêng mùa hè."]
  ],
  "lam-dong": [
    ["lang-hoa-van-thanh", "Làng hoa Vạn Thành", "", "lang-hoa", "Phường Lâm Viên – Đà Lạt (khu Vạn Thành cũ)", 11.940, 108.410, "Làng hoa lâu đời nhất Đà Lạt, nhà kính trồng hồng, cúc, cẩm tú cầu. Nhiều vườn mở cửa đón khách chụp ảnh."],
    ["lang-hoa-thai-phien", "Làng hoa Thái Phiên", "", "lang-hoa", "Phường Lâm Viên – Đà Lạt (khu Thái Phiên cũ)", 11.970, 108.460, "Làng hoa phía bắc Đà Lạt, trồng ly, cúc, cẩm chướng; ghép với đồi chè Cầu Đất hoặc Thung lũng Tình Yêu."],
    ["xuong-to-tam-bao-loc", "Xưởng ươm tơ tằm Bảo Lộc", "", "lang-nghe", "Bảo Lộc, Lâm Đồng", 11.550, 107.800, "Bảo Lộc là thủ phủ tơ tằm. Một số xưởng ươm tơ cho khách xem quy trình kéo kén ra sợi, mua lụa tại xưởng."],
    ["chua-linh-an", "Chùa Linh Ẩn", "", "chua-thap", "Xã Nam Ban, Lâm Hà, Lâm Đồng", 11.82, 108.33, "Chùa có tượng Quan Âm lớn, ngay cạnh Thác Voi."],
    ["thac-voi", "Thác Voi", "", "suoi-thac", "Xã Nam Ban, Lâm Hà, Lâm Đồng", 11.82, 108.33, "Thác lớn, hoang sơ cách Đà Lạt khoảng 30 km, đường xuống dốc trơn. Ghép với Chùa Linh Ẩn.", { price: "Vé khoảng 20.000–30.000đ (ước tính, chưa kiểm)" }],
    ["thac-bao-dai", "Thác Bảo Đại", "", "suoi-thac", "Xã Tà Nung, Lâm Đồng", 11.9, 108.32, "Thác giữa rừng trên đèo Tà Nung, có nhà gỗ ngắm thác. Đường đẹp, ghép đi cà phê ở Tà Nung."],
    ["thap-po-dam", "Tháp Pô Đam", "Bình Thuận", "chua-thap", "Xã Phú Lạc, Tuy Phong cũ, Bình Thuận cũ (nay Lâm Đồng)", 11.22, 108.7, "Cụm tháp Chăm cổ thế kỷ 8 dưới chân núi, ít khách."]
  ],
  "tay-ninh": [
    ["lang-banh-trang-trang-bang", "Làng bánh tráng phơi sương Trảng Bàng", "", "lang-nghe", "Phường Trảng Bàng, Tây Ninh", 11.030, 106.360, "Làng làm bánh tráng phơi sương đặc sản. Xem phơi bánh và nướng sương; ăn bánh canh, bánh tráng cuốn thịt luộc tại chỗ."],
    ["thap-chot-mat", "Tháp Chót Mạt", "", "chua-thap", "Xã Tân Phong, Tân Biên, Tây Ninh", 11.22, 106.11, "Tháp gạch cổ thời Óc Eo – Chân Lạp giữa ruộng, ít người biết."],
    ["thap-binh-thanh", "Tháp Bình Thạnh", "", "chua-thap", "Xã Bình Thạnh, Trảng Bàng, Tây Ninh", 11.06, 106.3, "Tháp gạch cổ bên sông Vàm Cỏ Đông, ghép với làng bánh tráng Trảng Bàng."]
  ],
  "tp-ho-chi-minh": [
    ["lang-gom-lai-thieu", "Làng gốm Lái Thiêu – Tân Phước Khánh", "Bình Dương", "lang-nghe", "Thuận An – Tân Uyên, Bình Dương cũ (nay TP.HCM)", 10.950, 106.700, "Vùng gốm sứ lâu đời của Nam Bộ, còn vài lò gốm thủ công cho khách tham quan. Ghép với vườn trái cây Lái Thiêu (mùa măng cụt tháng 5–7)."],
    ["lang-banh-trang-phu-hoa-dong", "Làng bánh tráng Phú Hòa Đông", "", "lang-nghe", "Xã Phú Hòa Đông, Củ Chi, TP.HCM", 11.030, 106.530, "Làng tráng bánh tráng thủ công gần địa đạo Củ Chi. Ghép cùng buổi đi địa đạo."],
    ["lang-mam-phuoc-hai", "Làng chài Phước Hải", "Bà Rịa – Vũng Tàu", "diem-nho", "Xã Phước Hải, Đất Đỏ cũ, Bà Rịa – Vũng Tàu cũ (nay TP.HCM)", 10.400, 107.270, "Làng chài với chợ cá sáng sớm và nghề làm nước mắm, khô cá. Mua hải sản tươi ở chợ lúc 5–7 giờ sáng.", { price: "Miễn phí", hours: "Chợ cá sáng sớm khoảng 5:00–8:00 (ước tính)" }],
    ["chua-vinh-nghiem-sg", "Chùa Vĩnh Nghiêm Sài Gòn", "", "chua-thap", "Đường Nam Kỳ Khởi Nghĩa, Quận 3, TP.HCM", 10.79, 106.683, "Chùa lớn kiến trúc Bắc Bộ giữa Sài Gòn, có tháp 7 tầng. Miễn phí, mở cửa cả ngày."],
    ["chua-giac-lam", "Chùa Giác Lâm", "", "chua-thap", "Đường Lạc Long Quân, Tân Bình, TP.HCM", 10.778, 106.65, "Ngôi chùa cổ nhất Sài Gòn (thế kỷ 18), còn hàng trăm tượng gỗ."],
    ["chua-ngoc-hoang", "Chùa Ngọc Hoàng (Phước Hải Tự)", "", "chua-thap", "Đường Mai Thị Lựu, Quận 1, TP.HCM", 10.792, 106.698, "Chùa đạo giáo hơn trăm năm, nhiều tượng gỗ, cầu duyên, cầu con. Đông vào mùng 1, rằm."],
    ["chua-buu-long", "Chùa Bửu Long", "", "chua-thap", "Phường Long Bình, TP Thủ Đức, TP.HCM", 10.88, 106.84, "Chùa kiến trúc Thái Lan – Myanmar với bảo tháp vàng bên sông Đồng Nai."],
    ["chua-ba-thien-hau-bd", "Chùa Bà Thiên Hậu Thủ Dầu Một", "Bình Dương", "chua-thap", "Phường Phú Cường, Thủ Dầu Một, Bình Dương cũ (nay TP.HCM)", 10.98, 106.65, "Miếu Hoa kiều lớn của Bình Dương, lễ rước kiệu Bà rằm tháng Giêng rất đông."],
    ["chua-nui-chau-thoi", "Chùa Núi Châu Thới", "Bình Dương", "chua-thap", "Phường Bình An, Dĩ An, Bình Dương cũ (nay TP.HCM)", 10.9, 106.8, "Chùa trên núi Châu Thới, leo khoảng 200 bậc, nhìn toàn cảnh Dĩ An, Thủ Đức."]
  ],
  "vinh-long": [
    ["lang-keo-dua-mo-cay", "Lò kẹo dừa Mỏ Cày", "Bến Tre", "lang-nghe", "Mỏ Cày, Bến Tre cũ (nay Vĩnh Long)", 10.130, 106.320, "Vùng làm kẹo dừa thủ công; nhiều lò cho xem nấu, cắt, gói kẹo và thử miễn phí."],
    ["lang-banh-phong-son-doc", "Làng bánh phồng Sơn Đốc", "Bến Tre", "lang-nghe", "Xã Hưng Nhượng, Giồng Trôm cũ, Bến Tre cũ (nay Vĩnh Long)", 10.170, 106.470, "Làng làm bánh phồng nếp nổi tiếng. Lễ hội bánh phồng vào dịp Tết; ngày thường mua bánh tại lò."],
    ["chua-tien-chau", "Chùa Tiên Châu", "", "chua-thap", "Cù lao An Bình, Vĩnh Long", 10.27, 105.95, "Chùa cổ trên cù lao An Bình với kiến trúc gỗ, ghép đi vườn trái cây cù lao."],
    ["chua-vam-ray", "Chùa Vàm Ray", "Trà Vinh", "chua-thap", "Xã Hàm Tân, Trà Cú cũ, Trà Vinh cũ (nay Vĩnh Long)", 9.76, 106.33, "Chùa Khmer dát vàng với tượng Phật nằm lớn. Ăn mặc kín đáo, cởi giày khi vào chánh điện."]
  ],
  "can-tho": [
    ["lang-banh-trang-thuan-hung", "Làng bánh tráng Thuận Hưng", "", "lang-nghe", "Phường Thuận Hưng, Thốt Nốt, Cần Thơ", 10.250, 105.560, "Làng tráng bánh tráng truyền thống ven sông Hậu. Xem tráng, phơi bánh buổi sáng."],
    ["lang-banh-pia-vung-thom", "Lò bánh pía Vũng Thơm", "Sóc Trăng", "lang-nghe", "Xã Vũng Thơm, Châu Thành cũ, Sóc Trăng cũ (nay Cần Thơ)", 9.660, 105.960, "Vùng làm bánh pía Sóc Trăng. Xem làm bánh tại lò, mua bánh mới ra lò làm quà."],
    ["chua-kh-leang", "Chùa Kh'Leang", "Sóc Trăng", "chua-thap", "Phường Sóc Trăng, Sóc Trăng cũ (nay Cần Thơ)", 9.6, 105.97, "Chùa Khmer cổ hơn 400 năm giữa thành phố Sóc Trăng. Ghép với Chùa Dơi, Chùa Đất Sét."],
    ["chua-nam-nha", "Chùa Nam Nhã", "", "chua-thap", "Phường Bình Thủy, Cần Thơ", 10.06, 105.77, "Chùa cổ ven rạch Bình Thủy, gắn với phong trào Duy Tân. Ghép với Nhà cổ Bình Thủy."]
  ],
  "ca-mau": [
    ["dong-muoi-bac-lieu", "Cánh đồng muối Bạc Liêu", "Bạc Liêu", "lang-nghe", "Xã Long Điền Đông, Đông Hải cũ, Bạc Liêu cũ (nay Cà Mau)", 9.150, 105.600, "Cánh đồng làm muối thủ công ven biển. Đẹp nhất mùa nắng tháng 1–4 khi diêm dân cào muối sáng sớm.", { price: "Miễn phí", hours: "Sáng sớm, mùa khô tháng 1–4" }],
    ["thap-vinh-hung", "Tháp cổ Vĩnh Hưng", "Bạc Liêu", "chua-thap", "Xã Vĩnh Lợi, Bạc Liêu cũ (nay Cà Mau)", 9.38, 105.6, "Tháp gạch cổ thời Óc Eo, ngôi tháp cổ nhất miền Tây Nam Bộ còn đứng vững."]
  ],
  "an-giang": [
    ["lang-lua-tan-chau", "Làng lụa Tân Châu", "", "lang-nghe", "Phường Tân Châu, An Giang", 10.800, 105.240, "Quê lụa Lãnh Mỹ A nổi tiếng một thời, nay còn ít khung dệt. Ghép với Làng Chăm Châu Giang qua phà."],
    ["lang-det-van-giao", "Làng dệt thổ cẩm Văn Giáo", "", "lang-nghe", "Xã Văn Giáo, Tịnh Biên cũ, An Giang", 10.550, 104.980, "Làng người Khmer dệt thổ cẩm, sà rông. Ghép với núi Cấm và rừng tràm Trà Sư trong ngày."],
    ["lang-duong-thot-not", "Lò đường thốt nốt Tri Tôn", "", "lang-nghe", "Tri Tôn – Tịnh Biên, An Giang", 10.420, 105.000, "Vùng cây thốt nốt Bảy Núi; nhiều lò nấu đường ven đường cho xem nấu và mua đường, nước thốt nốt. Mùa thu hoạch chính tháng 12–5."],
    ["chua-xa-ton", "Chùa Xà Tón", "", "chua-thap", "Xã Tri Tôn, An Giang", 10.42, 104.99, "Chùa Khmer cổ, còn kinh lá buông (di sản tư liệu). Ghép với Lò đường thốt nốt Tri Tôn."],
    ["chua-phu-dung", "Chùa Phù Dung", "Kiên Giang", "chua-thap", "Phường Hà Tiên, Kiên Giang cũ (nay An Giang)", 10.39, 104.49, "Chùa cổ gắn với chuyện tình Mạc Thiên Tích, dưới chân núi Bình San."],
    ["lang-mac-cuu", "Lăng Mạc Cửu", "Kiên Giang", "chua-thap", "Phường Hà Tiên, Kiên Giang cũ (nay An Giang)", 10.388, 104.485, "Khu lăng mộ họ Mạc trên núi Bình San, người khai mở đất Hà Tiên."],
    ["suoi-da-ban", "Suối Đá Bàn", "Kiên Giang", "suoi-thac", "Đặc khu Phú Quốc, Kiên Giang cũ (nay An Giang)", 10.25, 104.02, "Suối có nhiều tảng đá bằng như bàn, tắm mát mùa mưa (tháng 6–10); mùa khô ít nước."]
  ]
};
(function () {
  if (typeof PROV_DATA === "undefined") return;
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").split(" (")[0].replace(/[^a-z0-9]+/g, " ").trim(); }
  /* nhận diện chủ đề theo tên cho cả địa danh có sẵn */
  var RE_HOA = /^(làng|vườn|thung lũng|cánh đồng|đồi)\s+(hoa|mai vàng|đào|mận|cây cảnh|cây kiểng)|hoa kiểng|cây kiểng/i;
  var RE_NGHE = /^(làng|lò|xưởng)\s+(nghề|gốm|lụa|tranh|hương|rèn|đá|nón|mây|sơn mài|khảm|điêu khắc|chạm|tạc|gỗ|mộc|giấy|chiếu|cói|đúc|dệt|thêu|bánh|rượu|mắm|nước mắm|kẹo|mì|mỳ|bún|tương|trống|quạt|kim hoàn|vàng bạc|chạm bạc|gạch|muối|đường|tò he|giò)/i;
  var RE_CHUA = /^(chùa|đền|tháp|thiền viện|tịnh xá|tu viện|miếu|đình|lăng|văn miếu|văn thánh miếu|nhà thờ|thánh địa|phủ dầy|phủ na|quan âm phật đài)(\s|$)/i;
  var RE_SUOI = /^(suối|thác|ghềnh)(\s|$)/i;
  PROV_DATA.forEach(function (p) {
    var add = LANG_NGHE[p.id] || [];
    var have = {}; p.places.forEach(function (x) { have[fold(x.name)] = 1; have[x.id] = 1; });
    add.forEach(function (r) {
      var id = "ln-" + r[0], nhom = r[3], md = LANG_NGHE_MAC_DINH[nhom] || {}, o = r[8] || {};
      if (have[id] || have[fold(r[1])]) return;
      p.places.push({ id: id, name: r[1], address: r[4], old_prov: r[2] || undefined, cluster: nhom, theme: nhom,
        lat: r[5], lng: r[6], approx: true, dist: null, price: o.price || md.price, hours: o.hours || md.hours,
        duration: o.duration || md.duration, suitable: o.suitable || md.suitable, note: r[7], checked: LANG_NGHE_CHECKED,
        source: "Tổng hợp kiến thức chung về làng nghề, chưa kiểm thực địa, 11/12/2026", sources: [] });
      have[id] = 1;
    });
    p.places.forEach(function (x) {
      if (x.theme) return;
      if (RE_HOA.test(x.name)) x.theme = "lang-hoa";
      else if (RE_NGHE.test(x.name)) x.theme = "lang-nghe";
      else if (RE_CHUA.test(x.name)) x.theme = "chua-thap";
      else if (RE_SUOI.test(x.name)) x.theme = "suoi-thac";
    });
  });
})();
