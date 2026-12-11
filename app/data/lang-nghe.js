/* Làng nghề truyền thống, làng hoa, xưởng thủ công và điểm nhỏ đáng ghé theo từng vùng (đợt 11/12/2026).
   - Chỉ thêm điểm app chưa có; điểm trùng tên với dữ liệu đang có thì tự bỏ khi nạp.
   - Tọa độ là vị trí xấp xỉ cấp xã/thôn (approx), CHƯA đối chiếu bản đồ: check-in tem nới bán kính 2 km.
   - Giá, giờ mở là ước tính theo loại điểm, CHƯA kiểm từng nơi; ghi rõ trong chữ hiển thị.
   - Mọi địa danh (cũ và mới) có tên dạng "Làng gốm…", "Làng hoa…" được gắn x.theme để lọc và tìm theo nhóm.
   Dòng: [mã, tên, tỉnh cũ, nhóm, địa chỉ, lat, lng, ghi chú, {price, hours, duration, suitable} tùy chọn]
   nhóm: lang-nghe (làng nghề, xưởng thủ công) · lang-hoa (làng hoa, vườn cây cảnh) · diem-nho (điểm nhỏ ít người biết) */
var LANG_NGHE_CHECKED = "11/12/2026";
var LANG_NGHE_NHOM = { "lang-nghe": "Làng nghề", "lang-hoa": "Làng hoa", "diem-nho": "Điểm nhỏ đáng ghé" };
var LANG_NGHE_MAC_DINH = {
  "lang-nghe": { price: "Vào làng miễn phí; trải nghiệm tự làm tại xưởng (nếu có) tính riêng, hỏi giá trước (ước tính, chưa kiểm)", hours: "Xưởng thường làm khoảng 7:00–17:00, nghỉ trưa (ước tính, chưa kiểm)", duration: "1–2 giờ", suitable: "Người thích văn hóa, nghề thủ công; gia đình có trẻ nhỏ; chụp ảnh" },
  "lang-hoa": { price: "Vào làng miễn phí; vườn tư có thể thu phí chụp ảnh khoảng 20.000–50.000đ/người (ước tính, chưa kiểm)", hours: "Ban ngày; đẹp nhất sáng sớm và chiều muộn", duration: "1–2 giờ", suitable: "Chụp ảnh, cặp đôi, gia đình; mua hoa, cây cảnh" },
  "diem-nho": { price: "Chưa kiểm được giá vé", hours: "Chưa kiểm được", duration: "1–2 giờ", suitable: "Người thích nơi yên tĩnh, ít khách du lịch" }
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
    ["lang-gio-cha-uoc-le", "Làng giò chả Ước Lễ", "", "lang-nghe", "Xã Tân Ước, Thanh Oai cũ, Hà Nội", 20.877, 105.752, "Làng giò chả nổi tiếng nhất Bắc Bộ. Ghé buổi sáng xem giã giò, mua giò lụa, chả quế tại nhà làm."]
  ],
  "hai-phong": [
    ["lang-tac-tuong-bao-ha", "Làng tạc tượng Bảo Hà", "", "lang-nghe", "Xã Đồng Minh, Vĩnh Bảo cũ, Hải Phòng", 20.684, 106.464, "Làng tạc tượng gỗ và múa rối nước Bảo Hà. Xem thợ tạc tượng thờ; mùa lễ hội tháng Giêng có rối nước."],
    ["lang-hoa-dang-hai", "Làng hoa Đằng Hải", "", "lang-hoa", "Phường Đằng Hải, Hải An, Hải Phòng", 20.835, 106.735, "Vùng trồng hoa, cây cảnh và quất Tết của Hải Phòng. Đẹp nhất tháng 12 đến Tết."],
    ["lang-cham-go-dong-giao", "Làng chạm gỗ Đông Giao", "Hải Dương", "lang-nghe", "Xã Lương Điền, Cẩm Giàng cũ, Hải Dương cũ (nay Hải Phòng)", 20.957, 106.208, "Làng chạm khắc gỗ mỹ nghệ, đồ thờ, đồ nội thất gỗ. Đi cùng Văn miếu Mao Điền gần đó."],
    ["lang-gom-cay", "Làng gốm Cậy", "Hải Dương", "lang-nghe", "Xã Long Xuyên, Bình Giang cũ, Hải Dương cũ (nay Hải Phòng)", 20.860, 106.200, "Làng gốm cổ cùng thời gốm Chu Đậu, nay còn ít lò. Hợp người thích gốm cổ, tìm hiểu nghề."],
    ["lang-co-mo-trach", "Làng tiến sĩ Mộ Trạch", "Hải Dương", "diem-nho", "Xã Tân Hồng, Bình Giang cũ, Hải Dương cũ (nay Hải Phòng)", 20.880, 106.193, "Làng cổ có nhiều tiến sĩ nhất thời phong kiến, còn giếng cổ, ngõ gạch, nhà thờ họ. Đi bộ 1 giờ quanh làng.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-banh-gai-ninh-giang", "Làng bánh gai Ninh Giang", "Hải Dương", "lang-nghe", "Ninh Giang, Hải Dương cũ (nay Hải Phòng)", 20.730, 106.390, "Nơi làm bánh gai đặc sản Hải Dương. Mua bánh mới gói tại lò, để được 3–4 ngày."]
  ],
  "quang-ninh": [
    ["lang-gom-dong-trieu", "Làng gốm Đông Triều", "", "lang-nghe", "Phường Mạo Khê – Hồng Phong, Đông Triều, Quảng Ninh", 21.080, 106.555, "Vùng gốm sứ lâu đời của Quảng Ninh. Một số xưởng cho khách xem làm gốm và tự nặn thử; ghép với Thiền viện Trúc Lâm Yên Tử, Ngọa Vân."]
  ],
  "bac-ninh": [
    ["lang-go-dong-ky", "Làng gỗ Đồng Kỵ", "", "lang-nghe", "Phường Đồng Kỵ, Từ Sơn, Bắc Ninh", 21.140, 105.950, "Làng đồ gỗ mỹ nghệ lớn nhất miền Bắc, phố bán đồ gỗ dài hàng cây số. Ghé xem xưởng chạm, khảm; đi cùng Đền Đô."],
    ["lang-giay-phong-khe", "Làng giấy Phong Khê", "", "lang-nghe", "Phường Phong Khê, TP Bắc Ninh cũ", 21.200, 106.030, "Làng nghề giấy dó cổ, nay chủ yếu làm giấy công nghiệp; vài nhà còn làm giấy dó thủ công cho tranh Đông Hồ."],
    ["lang-may-tre-xuan-lai", "Làng mây tre Xuân Lai", "", "lang-nghe", "Xã Xuân Lai, Gia Bình cũ, Bắc Ninh", 21.050, 106.200, "Làng làm đồ trúc, tre, mây xuất khẩu. Xưởng làm bàn ghế, mành trúc mở cho khách xem."],
    ["lang-ruou-van", "Làng rượu Vân", "Bắc Giang", "lang-nghe", "Xã Vân Hà, Việt Yên cũ, Bắc Giang cũ (nay Bắc Ninh)", 21.270, 106.090, "Làng nấu rượu làng Vân nổi tiếng từ xưa. Mua rượu tại nhà nấu; uống thử vừa phải nếu tự lái xe."],
    ["lang-my-chu", "Làng mỳ Chũ", "Bắc Giang", "lang-nghe", "Phường Chũ, Lục Ngạn cũ, Bắc Giang cũ (nay Bắc Ninh)", 21.370, 106.580, "Làng làm mỳ gạo Chũ. Xem phơi mỳ buổi sáng nắng; mùa vải thiều (tháng 6–7) ghép thăm vườn vải Lục Ngạn."]
  ],
  "hung-yen": [
    ["lang-hoa-xuan-quan", "Làng hoa Xuân Quan", "", "lang-hoa", "Xã Xuân Quan, Văn Giang cũ, Hưng Yên", 20.965, 105.920, "Làng hoa, cây cảnh, quất bên sông Hồng, sát Hà Nội. Đẹp nhất tháng 11 đến Tết khi vào mùa cúc, đào, quất."],
    ["lang-tuong-ban", "Làng tương Bần", "", "lang-nghe", "Phường Bần Yên Nhân, Mỹ Hào, Hưng Yên", 20.930, 106.070, "Nơi làm tương Bần nổi tiếng. Xem chum tương phơi nắng, mua tương tại nhà làm."],
    ["lang-co-nom", "Làng cổ Nôm", "", "diem-nho", "Xã Đại Đồng, Văn Lâm cũ, Hưng Yên", 20.980, 106.050, "Làng cổ với chợ Nôm, cầu đá cổ, chùa Nôm có hàng trăm tượng đất. Yên tĩnh, đẹp ảnh, cách Hà Nội khoảng 1 giờ.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-chieu-hoi", "Làng chiếu Hới", "Thái Bình", "lang-nghe", "Xã Tân Lễ, Hưng Hà cũ, Thái Bình cũ (nay Hưng Yên)", 20.588, 106.160, "Làng dệt chiếu cói lâu đời. Xem dệt chiếu, mua chiếu cói tại nhà làm."],
    ["lang-vang-bac-dong-xam", "Làng chạm bạc Đồng Xâm", "Thái Bình", "lang-nghe", "Xã Hồng Thái, Kiến Xương cũ, Thái Bình cũ (nay Hưng Yên)", 20.400, 106.430, "Làng chạm bạc nổi tiếng nhất miền Bắc. Xem thợ chạm, mua đồ bạc tại xưởng."],
    ["lang-theu-minh-lang", "Làng thêu Minh Lãng", "Thái Bình", "lang-nghe", "Xã Minh Lãng, Vũ Thư cũ, Thái Bình cũ (nay Hưng Yên)", 20.430, 106.270, "Làng thêu tay tranh, khăn, áo dài. Gần Chùa Keo, có thể ghép cùng buổi."],
    ["lang-banh-cay-nguyen", "Làng bánh cáy Nguyễn", "Thái Bình", "lang-nghe", "Xã Nguyên Xá, Đông Hưng cũ, Thái Bình cũ (nay Hưng Yên)", 20.530, 106.330, "Nơi làm bánh cáy đặc sản Thái Bình. Mua bánh tại lò làm, xem công đoạn sên, nén bánh."]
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
    ["lang-go-la-xuyen", "Làng gỗ La Xuyên", "Nam Định", "lang-nghe", "Xã Yên Ninh, Ý Yên cũ, Nam Định cũ (nay Ninh Bình)", 20.330, 106.040, "Làng chạm khắc gỗ mỹ nghệ, đồ thờ. Đi cùng Làng đúc đồng Tống Xá."]
  ],
  "lai-chau": [
    ["ban-vang-pheo", "Bản Vàng Pheo", "", "diem-nho", "Xã Mường So, Phong Thổ, Lai Châu", 22.520, 103.360, "Bản người Thái trắng ở thung lũng Mường So, nhà sàn, dệt thổ cẩm, có homestay. Ghép với suối khoáng nóng Phong Thổ (Vàng Bó).", { price: "Miễn phí vào bản" }]
  ],
  "dien-bien": [
    ["ban-him-lam", "Bản Him Lam", "", "diem-nho", "Phường Him Lam, TP Điện Biên Phủ", 21.385, 103.030, "Bản người Thái ven thành phố với nhà sàn, ẩm thực Thái (cá nướng pa pỉnh tộp, xôi nếp nương) và múa xòe buổi tối theo đoàn.", { price: "Miễn phí vào bản", hours: "Ban ngày; múa xòe buổi tối theo đoàn" }]
  ],
  "lang-son": [
    ["lang-quynh-son", "Làng du lịch cộng đồng Quỳnh Sơn", "", "diem-nho", "Xã Bắc Sơn, Lạng Sơn", 21.900, 106.320, "Làng người Tày với nhà sàn homestay giữa thung lũng lúa Bắc Sơn. Đẹp nhất mùa lúa chín tháng 6 và tháng 9–10; buổi tối có hát then, đàn tính.", { price: "Miễn phí vào làng; homestay tính riêng" }]
  ],
  "dong-nai": [
    ["nha-dai-ta-lai", "Nhà dài Tà Lài", "", "diem-nho", "Xã Tà Lài, Tân Phú, Đồng Nai", 11.380, 107.370, "Nhà dài du lịch cộng đồng của người S'tiêng, Mạ bên rìa Vườn quốc gia Nam Cát Tiên. Ở lại, đạp xe qua làng, xem dệt thổ cẩm và nghe cồng chiêng.", { price: "Chưa kiểm được; lưu trú tính theo đêm" }]
  ],
  "dong-thap": [
    ["lo-banh-phong-tom-sa-giang", "Lò bánh phồng tôm Sa Giang", "", "lang-nghe", "Phường Sa Đéc, Đồng Tháp", 10.300, 105.760, "Sa Đéc nổi tiếng bánh phồng tôm, hủ tiếu và bột gạo. Ghép với Làng hoa kiểng Sa Đéc và Nhà cổ Huỳnh Thủy Lê trong nửa ngày."]
  ],
  "son-la": [
    ["ban-mong", "Bản Mòng", "", "diem-nho", "Phường Chiềng Sinh, ven TP Sơn La", 21.350, 103.920, "Bản Thái có suối khoáng nóng, nhà sàn, cách trung tâm Sơn La khoảng 10 phút. Hợp nghỉ chân và ngâm khoáng."]
  ],
  "lao-cai": [
    ["thung-lung-hoa-bac-ha", "Thung lũng mận Bắc Hà", "", "lang-hoa", "Xã Bắc Hà, Lào Cai", 22.540, 104.290, "Cao nguyên trắng hoa mận khoảng tháng 1–2. Ghép với chợ phiên Bắc Hà sáng Chủ nhật."]
  ],
  "cao-bang": [
    ["lang-giay-ban-tat", "Làng giấy bản Tát", "", "lang-nghe", "Xã Tam Kim, Nguyên Bình cũ, Cao Bằng", 22.550, 105.920, "Bản người Dao Tiền làm giấy bản thủ công từ cây vỏ dó. Hợp kết hợp chuyến Phia Oắc – Phia Đén."]
  ],
  "phu-tho": [
    ["phuong-xoan-an-thai", "Phường Xoan An Thái", "", "diem-nho", "Phường Phượng Lâu (An Thái cũ), Việt Trì, Phú Thọ", 21.330, 105.360, "Một trong 4 phường Xoan gốc, nơi gìn giữ hát Xoan (di sản văn hóa phi vật thể UNESCO). Có thể xem biểu diễn tại đình làng nếu hẹn trước.", { price: "Miễn phí vào đình; xem diễn theo đoàn, hỏi trước" }],
    ["lang-non-sai-nga", "Làng nón Sai Nga", "", "lang-nghe", "Xã Sai Nga, Cẩm Khê cũ, Phú Thọ", 21.400, 105.130, "Làng làm nón lá truyền thống của Phú Thọ. Xem các công đoạn khâu nón tại nhà dân."],
    ["lang-gom-huong-canh", "Làng gốm Hương Canh", "Vĩnh Phúc", "lang-nghe", "Xã Hương Canh, Bình Xuyên cũ, Vĩnh Phúc cũ (nay Phú Thọ)", 21.280, 105.650, "Làng gốm sành nâu lâu đời, nổi tiếng chum, vại, tiểu sành. Còn vài lò thủ công."],
    ["lang-moc-thanh-lang", "Làng mộc Thanh Lãng", "Vĩnh Phúc", "lang-nghe", "Xã Thanh Lãng, Bình Xuyên cũ, Vĩnh Phúc cũ (nay Phú Thọ)", 21.230, 105.660, "Làng mộc gia dụng, đồ gỗ lớn của Vĩnh Phúc. Đường làng là dãy xưởng mộc."]
  ],
  "thai-nguyen": [
    ["lang-che-la-bang", "Làng chè La Bằng", "", "lang-nghe", "Xã La Bằng, Đại Từ cũ, Thái Nguyên", 21.680, 105.620, "Vùng chè dưới chân Tam Đảo, có homestay chè và xưởng sao chè thủ công. Ghép với Hồ Núi Cốc."]
  ],
  "tuyen-quang": [
    ["lang-det-lanh-lung-tam", "Làng dệt lanh Lùng Tám", "Hà Giang", "lang-nghe", "Xã Lùng Tám, Quản Bạ cũ, Hà Giang cũ (nay Tuyên Quang)", 23.050, 105.130, "Hợp tác xã dệt lanh của người H'Mông: trồng lanh, se sợi, dệt, vẽ sáp ong. Mua vải lanh, khăn tại xưởng; nằm trên đường Quản Bạ – Yên Minh."],
    ["lang-det-tho-cam-lam-binh", "Bản dệt thổ cẩm Thượng Lâm", "", "lang-nghe", "Xã Thượng Lâm, Lâm Bình, Tuyên Quang", 22.470, 105.220, "Bản người Tày, Dao còn dệt thổ cẩm, gần hồ Na Hang. Ở homestay nhà sàn, xem dệt vải buổi tối."]
  ],
  "thanh-hoa": [
    ["lang-coi-nga-son", "Làng cói Nga Sơn", "", "lang-nghe", "Xã Nga Sơn, Thanh Hóa", 20.000, 105.980, "Vùng chiếu cói Nga Sơn nổi tiếng. Xem dệt chiếu, đan túi cói; ghép với Động Từ Thức gần đó."],
    ["lang-duc-dong-tra-dong", "Làng đúc đồng Trà Đông", "", "lang-nghe", "Xã Thiệu Trung, Thiệu Hóa cũ, Thanh Hóa", 19.920, 105.650, "Làng đúc đồng truyền thống: trống đồng, chuông, tượng. Xem rót đồng nếu gặp ngày đúc."],
    ["lang-co-dong-son", "Làng cổ Đông Sơn", "", "diem-nho", "Phường Hàm Rồng, TP Thanh Hóa", 19.830, 105.800, "Làng gắn với nền văn hóa Đông Sơn và trống đồng, còn nhà cổ, giếng cổ, ngõ đá. Ghép với núi Hàm Rồng.", { price: "Miễn phí", hours: "Ban ngày" }]
  ],
  "nghe-an": [
    ["lang-mam-van-phan", "Làng nước mắm Vạn Phần", "", "lang-nghe", "Xã Diễn Châu, Nghệ An", 19.030, 105.620, "Làng làm nước mắm và mắm tôm truyền thống ven biển Diễn Châu. Mua tại nhà làm, xem bể ủ chượp."],
    ["lang-tho-cam-mon-son", "Bản dệt thổ cẩm Môn Sơn", "", "lang-nghe", "Xã Môn Sơn, Con Cuông, Nghệ An", 19.030, 104.880, "Bản người Thái dệt thổ cẩm, sát Vườn quốc gia Pù Mát. Ở homestay, xem dệt vải, ghép với khe Khặng."],
    ["doi-che-thanh-chuong", "Đồi chè Thanh Chương", "", "diem-nho", "Xã Thanh Chương, Nghệ An", 18.730, 105.300, "Đồi chè trải dài nhiều tầng giữa thung lũng, đẹp nhất sáng sớm và lúc hoàng hôn. Đường vào đi xe máy dễ hơn ô tô.", { price: "Miễn phí", hours: "Ban ngày; đẹp nhất sáng sớm" }]
  ],
  "ha-tinh": [
    ["lang-moc-thai-yen", "Làng mộc Thái Yên", "", "lang-nghe", "Xã Thái Yên, Đức Thọ cũ, Hà Tĩnh", 18.530, 105.620, "Làng mộc truyền thống lớn nhất Hà Tĩnh, làm đồ gỗ dân dụng và mỹ nghệ."],
    ["lang-truong-luu", "Làng Trường Lưu", "", "diem-nho", "Xã Trường Lưu, Can Lộc cũ, Hà Tĩnh", 18.470, 105.680, "Làng văn hóa cổ gắn với Nguyễn Huy Oánh, Nguyễn Huy Tự, còn nhà thờ họ và mộc bản Trường Lưu. Đi bộ 1 giờ quanh làng.", { price: "Miễn phí", hours: "Ban ngày" }]
  ],
  "quang-tri": [
    ["lang-mam-canh-duong", "Làng biển Cảnh Dương", "Quảng Bình", "lang-nghe", "Xã Cảnh Dương, Quảng Trạch cũ, Quảng Bình cũ (nay Quảng Trị)", 17.870, 106.430, "Làng biển cổ với nghề làm nước mắm và lễ hội cầu ngư. Bãi biển vắng, ăn hải sản giá dân địa phương."]
  ],
  "hue": [
    ["lang-tranh-sinh", "Làng tranh Sình", "", "lang-nghe", "Xã Phú Mậu, Phú Vang cũ, Huế", 16.530, 107.580, "Làng tranh in mộc bản dân gian dùng trong thờ cúng. Có nghệ nhân in và tô màu tranh tại nhà, cho khách tự tô thử."],
    ["lang-hoa-giay-thanh-tien", "Làng hoa giấy Thanh Tiên", "", "lang-nghe", "Xã Phú Mậu, Phú Vang cũ, Huế", 16.520, 107.600, "Làng làm hoa sen giấy, hoa giấy thờ 400 năm tuổi. Mua hoa sen giấy làm quà, có thể tự làm thử dưới hướng dẫn của nghệ nhân."],
    ["lang-non-tay-ho", "Làng nón Tây Hồ", "", "lang-nghe", "Xã Phú Hồ, Phú Vang cũ, Huế", 16.470, 107.640, "Làng làm nón bài thơ Huế. Xem thợ khâu nón và lồng tranh, thơ giữa hai lớp lá."],
    ["lang-gom-phuoc-tich", "Làng cổ Phước Tích", "", "lang-nghe", "Phường Phong Hòa, Phong Điền, Huế", 16.650, 107.370, "Làng gốm cổ ven sông Ô Lâu với nhiều nhà rường cổ. Xem làm gốm nồi niêu, ở homestay nhà rường."],
    ["lang-duc-dong-phuong-duc", "Phường Đúc Huế", "", "lang-nghe", "Phường Phường Đúc, Huế", 16.450, 107.560, "Làng đúc đồng thời Nguyễn, đúc chuông, đỉnh, tượng cho cung đình xưa. Xem lò đúc gia đình."],
    ["lang-kim-hoan-ke-mon", "Làng kim hoàn Kế Môn", "", "lang-nghe", "Xã Điền Môn, Phong Điền, Huế", 16.620, 107.420, "Làng tổ nghề kim hoàn của Huế và miền Nam. Ít khách du lịch, hợp người thích tìm hiểu nghề."]
  ],
  "da-nang": [
    ["lang-da-non-nuoc", "Làng đá mỹ nghệ Non Nước", "", "lang-nghe", "Phường Hòa Hải, Ngũ Hành Sơn, Đà Nẵng", 16.003, 108.262, "Làng điêu khắc đá dưới chân Ngũ Hành Sơn. Xem thợ chạm; giá đồ đá chênh nhiều giữa các cửa hàng, nên so giá."],
    ["lang-nuoc-mam-nam-o", "Làng nước mắm Nam Ô", "", "lang-nghe", "Phường Hòa Hiệp Nam, Liên Chiểu, Đà Nẵng", 16.115, 108.130, "Làng nước mắm cá cơm truyền thống ven biển, cạnh rạn Nam Ô. Đi sáng sớm xem ghềnh đá và mua mắm tại nhà làm."],
    ["lang-chieu-cam-ne", "Làng chiếu Cẩm Nê", "", "lang-nghe", "Xã Hòa Tiến, Hòa Vang cũ, Đà Nẵng", 15.980, 108.150, "Làng dệt chiếu và làm bánh tráng Cẩm Lệ. Ăn bánh tráng nướng tại làng."],
    ["lang-moc-kim-bong", "Làng mộc Kim Bồng", "Quảng Nam", "lang-nghe", "Xã Cẩm Kim, đối diện phố cổ Hội An, Quảng Nam cũ (nay Đà Nẵng)", 15.870, 108.320, "Làng mộc đóng ghe và chạm gỗ, đi đò từ Hội An qua. Đạp xe quanh làng nửa buổi, ghép với Làng gốm Thanh Hà."],
    ["lang-lua-ma-chau", "Làng lụa Mã Châu", "Quảng Nam", "lang-nghe", "Xã Duy Xuyên, Quảng Nam cũ (nay Đà Nẵng)", 15.820, 108.250, "Làng dệt lụa tơ tằm truyền thống, gần Mỹ Sơn. Ghép với thánh địa Mỹ Sơn cùng ngày."],
    ["lang-bich-hoa-tam-thanh", "Làng bích họa Tam Thanh", "Quảng Nam", "diem-nho", "Xã Tam Thanh, Tam Kỳ, Quảng Nam cũ (nay Đà Nẵng)", 15.590, 108.510, "Làng chài với tường nhà vẽ bích họa, cạnh bãi biển Tam Thanh. Chụp ảnh buổi sáng, ăn hải sản ở bãi.", { price: "Miễn phí", hours: "Ban ngày" }],
    ["lang-co-loc-yen", "Làng cổ Lộc Yên", "Quảng Nam", "diem-nho", "Xã Tiên Phước, Quảng Nam cũ (nay Đà Nẵng)", 15.470, 108.290, "Làng cổ với ngõ đá, nhà rường gỗ trăm năm giữa vùng đồi. Yên tĩnh, ít khách.", { price: "Miễn phí", hours: "Ban ngày" }]
  ],
  "quang-ngai": [
    ["lang-kon-ko-tu", "Làng Kon Kơ Tu", "Kon Tum", "diem-nho", "Xã Đăk Rơ Wa, ven TP Kon Tum, Kon Tum cũ (nay Quảng Ngãi)", 14.330, 108.060, "Làng Ba Na bên sông Đăk Bla, có nhà rông, homestay, dệt thổ cẩm. Ghép với Làng Kon K'Lor và cầu treo.", { price: "Miễn phí vào làng" }]
  ],
  "gia-lai": [
    ["lang-non-ngua-phu-gia", "Làng nón ngựa Phú Gia", "Bình Định", "lang-nghe", "Xã Cát Tường, Phù Cát cũ, Bình Định cũ (nay Gia Lai)", 13.950, 109.080, "Làng làm nón ngựa, loại nón quý xưa dành cho người cưỡi ngựa. Còn ít nghệ nhân, nên hẹn trước."],
    ["lang-ruou-bau-da", "Làng rượu Bàu Đá", "Bình Định", "lang-nghe", "Phường Nhơn Lộc, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.070, "Làng nấu rượu Bàu Đá nổi tiếng Bình Định. Mua tại lò nấu; tránh mua rượu trôi nổi ven đường."],
    ["lang-banh-trang-truong-cuu", "Làng bánh tráng Trường Cửu", "Bình Định", "lang-nghe", "Xã Nhơn Phúc, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.090, "Làng tráng bánh tráng nước dừa, bánh tráng mè. Đi buổi sáng xem tráng và phơi bánh."],
    ["lang-det-phuong-danh", "Làng dệt Phương Danh", "Bình Định", "lang-nghe", "Phường Đập Đá, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.110, "Làng dệt vải, khăn truyền thống ven thành Hoàng Đế. Ghép với tháp Cánh Tiên và nón lá Gò Găng."],
    ["lang-mai-nhon-an", "Làng mai vàng Nhơn An", "Bình Định", "lang-hoa", "Xã Nhơn An, An Nhơn, Bình Định cũ (nay Gia Lai)", 13.880, 109.100, "Làng trồng mai vàng lớn nhất miền Trung. Đẹp nhất tháng Chạp khi mai được tuốt lá, chuẩn bị Tết."]
  ],
  "dak-lak": [
    ["lang-banh-trang-hoa-da", "Làng bánh tráng Hòa Đa", "Phú Yên", "lang-nghe", "Xã An Mỹ, Tuy An cũ, Phú Yên cũ (nay Đắk Lắk)", 13.250, 109.250, "Làng bánh tráng nổi tiếng Phú Yên, bánh tráng dày, mè. Ghép với Gành Đá Đĩa và đầm Ô Loan."]
  ],
  "khanh-hoa": [
    ["lang-det-my-nghiep", "Làng dệt thổ cẩm Mỹ Nghiệp", "Ninh Thuận", "lang-nghe", "Xã Phước Dân, Ninh Phước cũ, Ninh Thuận cũ (nay Khánh Hòa)", 11.537, 108.940, "Làng dệt thổ cẩm của người Chăm, gần Làng gốm Bàu Trúc và tháp Po Klong Garai. Xem dệt khung cửi, mua khăn, túi."],
    ["lang-gom-lu-cam", "Làng gốm Lư Cấm", "", "lang-nghe", "Phường Ngọc Hiệp, Nha Trang, Khánh Hòa", 12.280, 109.170, "Làng gốm đất nung lâu đời ven sông Cái, có xưởng cho khách tự nặn thử. Cách trung tâm Nha Trang khoảng 15 phút."]
  ],
  "lam-dong": [
    ["lang-hoa-van-thanh", "Làng hoa Vạn Thành", "", "lang-hoa", "Phường Lâm Viên – Đà Lạt (khu Vạn Thành cũ)", 11.940, 108.410, "Làng hoa lâu đời nhất Đà Lạt, nhà kính trồng hồng, cúc, cẩm tú cầu. Nhiều vườn mở cửa đón khách chụp ảnh."],
    ["lang-hoa-thai-phien", "Làng hoa Thái Phiên", "", "lang-hoa", "Phường Lâm Viên – Đà Lạt (khu Thái Phiên cũ)", 11.970, 108.460, "Làng hoa phía bắc Đà Lạt, trồng ly, cúc, cẩm chướng; ghép với đồi chè Cầu Đất hoặc Thung lũng Tình Yêu."],
    ["xuong-to-tam-bao-loc", "Xưởng ươm tơ tằm Bảo Lộc", "", "lang-nghe", "Bảo Lộc, Lâm Đồng", 11.550, 107.800, "Bảo Lộc là thủ phủ tơ tằm. Một số xưởng ươm tơ cho khách xem quy trình kéo kén ra sợi, mua lụa tại xưởng."]
  ],
  "tay-ninh": [
    ["lang-banh-trang-trang-bang", "Làng bánh tráng phơi sương Trảng Bàng", "", "lang-nghe", "Phường Trảng Bàng, Tây Ninh", 11.030, 106.360, "Làng làm bánh tráng phơi sương đặc sản. Xem phơi bánh và nướng sương; ăn bánh canh, bánh tráng cuốn thịt luộc tại chỗ."]
  ],
  "tp-ho-chi-minh": [
    ["lang-gom-lai-thieu", "Làng gốm Lái Thiêu – Tân Phước Khánh", "Bình Dương", "lang-nghe", "Thuận An – Tân Uyên, Bình Dương cũ (nay TP.HCM)", 10.950, 106.700, "Vùng gốm sứ lâu đời của Nam Bộ, còn vài lò gốm thủ công cho khách tham quan. Ghép với vườn trái cây Lái Thiêu (mùa măng cụt tháng 5–7)."],
    ["lang-banh-trang-phu-hoa-dong", "Làng bánh tráng Phú Hòa Đông", "", "lang-nghe", "Xã Phú Hòa Đông, Củ Chi, TP.HCM", 11.030, 106.530, "Làng tráng bánh tráng thủ công gần địa đạo Củ Chi. Ghép cùng buổi đi địa đạo."],
    ["lang-mam-phuoc-hai", "Làng chài Phước Hải", "Bà Rịa – Vũng Tàu", "diem-nho", "Xã Phước Hải, Đất Đỏ cũ, Bà Rịa – Vũng Tàu cũ (nay TP.HCM)", 10.400, 107.270, "Làng chài với chợ cá sáng sớm và nghề làm nước mắm, khô cá. Mua hải sản tươi ở chợ lúc 5–7 giờ sáng.", { price: "Miễn phí", hours: "Chợ cá sáng sớm khoảng 5:00–8:00 (ước tính)" }]
  ],
  "vinh-long": [
    ["lang-keo-dua-mo-cay", "Lò kẹo dừa Mỏ Cày", "Bến Tre", "lang-nghe", "Mỏ Cày, Bến Tre cũ (nay Vĩnh Long)", 10.130, 106.320, "Vùng làm kẹo dừa thủ công; nhiều lò cho xem nấu, cắt, gói kẹo và thử miễn phí."],
    ["lang-banh-phong-son-doc", "Làng bánh phồng Sơn Đốc", "Bến Tre", "lang-nghe", "Xã Hưng Nhượng, Giồng Trôm cũ, Bến Tre cũ (nay Vĩnh Long)", 10.170, 106.470, "Làng làm bánh phồng nếp nổi tiếng. Lễ hội bánh phồng vào dịp Tết; ngày thường mua bánh tại lò."]
  ],
  "can-tho": [
    ["lang-banh-trang-thuan-hung", "Làng bánh tráng Thuận Hưng", "", "lang-nghe", "Phường Thuận Hưng, Thốt Nốt, Cần Thơ", 10.250, 105.560, "Làng tráng bánh tráng truyền thống ven sông Hậu. Xem tráng, phơi bánh buổi sáng."],
    ["lang-banh-pia-vung-thom", "Lò bánh pía Vũng Thơm", "Sóc Trăng", "lang-nghe", "Xã Vũng Thơm, Châu Thành cũ, Sóc Trăng cũ (nay Cần Thơ)", 9.660, 105.960, "Vùng làm bánh pía Sóc Trăng. Xem làm bánh tại lò, mua bánh mới ra lò làm quà."]
  ],
  "ca-mau": [
    ["dong-muoi-bac-lieu", "Cánh đồng muối Bạc Liêu", "Bạc Liêu", "lang-nghe", "Xã Long Điền Đông, Đông Hải cũ, Bạc Liêu cũ (nay Cà Mau)", 9.150, 105.600, "Cánh đồng làm muối thủ công ven biển. Đẹp nhất mùa nắng tháng 1–4 khi diêm dân cào muối sáng sớm.", { price: "Miễn phí", hours: "Sáng sớm, mùa khô tháng 1–4" }]
  ],
  "an-giang": [
    ["lang-lua-tan-chau", "Làng lụa Tân Châu", "", "lang-nghe", "Phường Tân Châu, An Giang", 10.800, 105.240, "Quê lụa Lãnh Mỹ A nổi tiếng một thời, nay còn ít khung dệt. Ghép với Làng Chăm Châu Giang qua phà."],
    ["lang-det-van-giao", "Làng dệt thổ cẩm Văn Giáo", "", "lang-nghe", "Xã Văn Giáo, Tịnh Biên cũ, An Giang", 10.550, 104.980, "Làng người Khmer dệt thổ cẩm, sà rông. Ghép với núi Cấm và rừng tràm Trà Sư trong ngày."],
    ["lang-duong-thot-not", "Lò đường thốt nốt Tri Tôn", "", "lang-nghe", "Tri Tôn – Tịnh Biên, An Giang", 10.420, 105.000, "Vùng cây thốt nốt Bảy Núi; nhiều lò nấu đường ven đường cho xem nấu và mua đường, nước thốt nốt. Mùa thu hoạch chính tháng 12–5."]
  ]
};
(function () {
  if (typeof PROV_DATA === "undefined") return;
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").split(" (")[0].replace(/[^a-z0-9]+/g, " ").trim(); }
  /* nhận diện chủ đề theo tên cho cả địa danh có sẵn */
  var RE_HOA = /^(làng|vườn|thung lũng|cánh đồng|đồi)\s+(hoa|mai vàng|đào|mận|cây cảnh|cây kiểng)|hoa kiểng|cây kiểng/i;
  var RE_NGHE = /^(làng|lò|xưởng)\s+(nghề|gốm|lụa|tranh|hương|rèn|đá|nón|mây|sơn mài|khảm|điêu khắc|chạm|tạc|gỗ|mộc|giấy|chiếu|cói|đúc|dệt|thêu|bánh|rượu|mắm|nước mắm|kẹo|mì|mỳ|bún|tương|trống|quạt|kim hoàn|vàng bạc|chạm bạc|gạch|muối|đường|tò he|giò)/i;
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
    });
  });
})();
