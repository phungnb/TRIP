/* BuiTrip AI — bước 3: đoán ý định.
   Thêm 1 loại câu hỏi: thêm 1 dòng vào INTENTS (thứ tự là độ ưu tiên) + 1 nhánh trả lời trong tra-loi.js + câu thử trong tests. */
(function (A) {
  var INTENTS = [
    /* đang đau, cần cấp cứu: xét trước mọi ý khác, kể cả ngoài phạm vi ("sắp đi đổi ngoại tệ mà đau bụng nôn ói, gọi cấp cứu ở đâu") */
    /* gõ không dấu "hay bị lừa bán đắt không": không phải "bán đất" */
    ["chatchem", /\blua ban dat (khong|ko|k|lam|hon|qua)\b/],
    ["khancap", /\bgoi cap cuu (o dau|dau|so nao|the nao)\b|\bnon oi (du|lien tuc|qua)\b/],
    ["thuoc_tinh", /\b(nay thuoc|thuoc tinh moi nao|nam o tinh nao|thuoc tinh (thanh )?nao|thuoc tinh gi|thuoc ve tinh|sap nhap vao|nhap vao tinh nao|gio la tinh nao|bay gio la tinh|tinh moi la|tinh moi cua|cua tinh nao|nhap vao dau|xoa ten (tren|khoi) ban do|doi thanh tinh (nao|gi)|truc thuoc|gio thuoc|mat ten|xoa so|gio con ten tren|(nam )?o huyen nao tinh nao|gio (con )?thuoc .{2,25} hay (chuyen|cat|nhap) (ve|sang|vao)|gio goi la|gio ve dau|ve dau roi|con khong hay mat|dia chi moi|ghi dia chi|ghi tinh|gio ai quan ly|sap nhap ve tinh nao|sap nhap ve dau|gio gop (voi|vao)|la cua tinh|chia nam xe bay|gio .{2,30} con thuoc|sap nhap doi ten|doi ten (huyen |tinh )+(gi|nao|chua)|(nhap|gop) (ve|sang|vao|voi) tinh (nao|gi)|dia gioi tinh nao|con nam o (tinh )?(?!(khu|cho|pho|duong|noi)\b)([a-z ]{2,20} )?cu (khong|ko|k|hay)|thuoc (khu vuc|vung|dia phuong) nao .{0,10}sap nhap|(gom|nhap|gop|sap nhap) (chung )?(voi|vao|sang|ve) (tinh nao|dau|ai (chua|roi|vay))|gom ve dau|gio doi ten thanh (cai )?gi|con nguyen (ten )?(khong )?hay (bi )?(chia|xoa|sap nhap)|doi chu (ve|sang) tinh nao|nam (nham )?vao tinh nao|(ve|sang) tinh nao quan ly|gio (no )?(nam )?o (cum )?tinh nao(?! (co|dep|ngon|la))|gio bi chia ve (dau|tinh nao)|sap nhap .{0,60}\bo (cum )?tinh nao|tinh (.{2,25} )?(gio|h) la (gi|tinh gi|tinh nao)|ban do hanh chinh .{0,60}(nam o|thuoc|ve) (dau|goc nao|tinh nao))\b|\bgio la ([a-z ]{2,25} )?(that|ha|a|that khong)\b|\bnhap vao( [a-z ]{1,30})? (roi|dung khong|chua|phai khong)\b|\bsap nhap vao [a-z ]{0,30}(luon )?roi thuc hu\b/],
    ["ngoai_mien", /\b(tim viec|viec lam|ban nha|mua nha|mua dat|ban dat|hoc lai xe|sua dien thoai|ship hang|gui hang|lam ho chieu|dai han|xin viec|tam tru|cat toc|ban online|ship toan quoc|hoc boi|dang kiem|thi thuc|dat tiec|thue loa|ban lai|hoc lai|dat nen|bien so(?! (nhat|bi|rang|bao|mua|song|nguoi|dong|lanh|con|chat|gap|say)\b)|di nuoc ngoai|ra nuoc ngoai|du lich nuoc ngoai|tuyen dung|tuyen nhan vien|dang tuyen|nha tro (sinh vien|cong nhan)|du hoc(?! sinh)|hoc bong|dang ky ket hon|giay phep (xay dung|kinh doanh)|tuyen (huong dan vien|nhan su|lao dong|le tan|pha che)|sim .{0,20}(han quoc|nhat ban|thai lan|trung quoc|nuoc ngoai)|(kiem|trang trai) .{0,12}hoc phi|thue tro|thue nha (nguyen can|theo thang)|thoi tiet hom nay|hom nay troi|troi hom nay|du bao thoi tiet|ngay mai troi|ty gia (do|usd|ngoai te|hom nay|euro|yen|won|bao nhieu)|ty gia$|chung khoan|bong da|xo so|dat phong giup|dat phong ho|dat ve giup|dat ve ho|book giup|dat giup|viet code|lap trinh|lam bai tho|viet bai tho|giai toan|gia vang|lai suat|ma giam gia|voucher|cach nau|cong thuc nau|ke chuyen|chuyen cuoi|visa|ho chieu nuoc ngoai|may gio chay|lich chay|gio xe chay|lich ban phao hoa|phao hoa nam nay|hotline)\b|\b(hom nay|bay gio|luc nay)\b.*\bgia\b(?! (ca )?(phai chang|re|binh dan|mem|tot)\b)|\bgia\b.*\b(hom nay|bay gio|luc nay)\b|\b(dat|book)\b.*\b(cho minh|cho toi|cho em|giup)\b|\b(dat|book)\b(?:(?!\b(quanh|gan|ven|view|bo|canh|huong|nhin|ra|tren|mat) ho\b).)*\bho\b|\b(so dien thoai|sdt|so dt)\b.*\b(khach san|nha nghi|homestay|resort|nha hang|quan|nha xe|hang xe|hang bay|tour)\b/],
    /* mua bán đất, sang nhượng, đổi ngoại tệ, đi làm nước ngoài, mở quán kinh doanh */
    ["ngoai_mien", /\b(dat (ray|tho cu)|sang nhuong|di lam .{0,10}nuoc ngoai|doi (tien (te )?)?(euro|usd|ngoai te|do la|do uc|do my)|doi tien .{2,12} (sang|ra) tien viet)\b|\bmo (cai |mot )?(quan|nha hang|homestay|khach san|cua hang|tiem)\b.*\b(thu tuc|giay phep|luat)\b|\bthi (cong chuc|vien chuc)\b/],
    /* đổi won, yên; xuất cảnh; tuyển cộng tác viên */
    ["ngoai_mien", /\b(doi (tien )?(won|yen nhat|nhan dan te|bat thai)|xuat canh (sang|di)|thu tuc xuat canh|tuyen cong tac vien)\b/],
    /* mua mảnh đất, thuê mặt bằng; đổi tiền ở đâu; sang Lào, Campuchia (không phải Lào Cai) */
    ["ngoai_mien", /\b((may|nhung|cac|vai) lo dat (nen|mat tien|goc|vuon|dang ban|gan)|mua (manh|mieng|lo|nha) dat|mua (ray|biet thu|can ho|chung cu)|(1|mot|moi) met vuong|gia dat (nen|mat tien|nong nghiep|tho cu)|thue mat bang|doi tien (o dau|(o )?(.{2,20} )?(cho|tiem) nao))\b/],
    /* đổi "sang tiền Việt", "tiền Yên", "tiền Baht" */
    ["ngoai_mien", /\bdoi (.{2,30} )?(sang|ra|ve) tien viet\b|\bdoi (tien|dong) (yen|baht|bat thai|won)\b/, /\b(ga|qua|len|ngon) doi\b/],
    /* xin việc, tuyển người, làm thời vụ */
    ["ngoai_mien", /\b(xin (di |vao )?lam|tuyen (nguoi|nhan cong|sinh vien)|(viec|khach san|nhan vien|phuc vu) thoi vu|thoi vu .{0,12}theo (ngay|thang)|luong lau)\b/, /\bxin lam (quen|phien)\b/],
    /* ở hẳn, thuê ở theo tháng ("bỏ việc đi Đà Lạt chơi 3 ngày" vẫn là du lịch) */
    ["ngoai_mien", /\b((di|visa|thu tuc|xin|muon) dinh cu|dinh cu (o )?nuoc ngoai|sinh song lau dai|co dinh lau dai|phong tro .{0,60}(1|mot|moi|theo) thang)\b/],
    /* đi du lịch nước ngoài */
    ["ngoai_mien", /\b(di|sang|bay) ((du lich|choi|tour) )*(han quoc|nhat ban|dai loan|singapore|hong kong|malaysia|indonesia|chau au)\b|\btour (du lich )?(thai lan|campuchia|trung quoc|han quoc|nhat ban)\b|\bve may bay .{0,30}\b(di|sang) (han quoc|nhat ban|dai loan|singapore|hong kong|thai lan)\b/, /\b(khach|giong|nhu(?! the nao))\b/],
    ["ngoai_mien", /\b((sang|qua)( ben)? (lao(?! (cai|bao|xao))|campuchia|thai lan|trung quoc)|qua bien gioi)\b/, /\b(cua khau|cot moc|gan|ngam|nhin|giap)\b/],
    /* "vé máy bay đi Mỹ, đi Nhật": đi nước ngoài (không phải Mỹ Tho, Mỹ Khê, Mỹ Sơn...) */
    ["ngoai_mien", /\b(ve may bay|bay) (thang )?(di|sang|qua) (my(?= (o|tai|gia|hang|bao|het|mat)\b|$)|nhat( ban)?\b(?! (dinh|le|ky))|han quoc|singapore?|thai lan|dai loan|hong kong|phap(?! van)|chau au)\b/],
    /* bảo hiểm xã hội, thẻ tín dụng, sổ đỏ nhà đất: việc hành chính, ngân hàng */
    ["ngoai_mien", /\b(bao hiem xa hoi|mua bao hiem y te|mo the tin dung|so do nha dat)\b/],
    /* làm căn cước là việc hành chính; mất căn cước khi đang đi là khẩn cấp */
    ["ngoai_mien", /\b(lam|cap|doi) (the )?(can cuoc|cccd)\b/, /\b(mat (vi|bop|the|do|giay to|can cuoc|cccd)|bi mat|roi|trom|mang)\b/],
    /* tuyển phụ bếp, trả lương bao nhiêu, xin vô xưởng; xuất khẩu nông sản; đất đang sốt giá */
    ["ngoai_mien", /\b(tuyen (phu (bep|quan|ho|viec|xe)|tho (chup|lam|may|nau|moc|son|xay|hinh|anh)|dau bep|bep|shipper|bao ve|tap vu|thu ngan|phuc vu)|tra luong( [a-z]+)? (bao nhieu|nhieu|the nao|theo|cao)|xin (vo|vao) (xuong|cong ty|nha may))\b/, /\btham quan\b/],
    ["ngoai_mien", /\b(xuat|nhap) khau\b.*\b(thu tuc|kiem dich|giay to|giay phep|hai quan)\b|\bdat (nen |mat tien |doc |ven )(.{2,40} )?(dang )?(sot|len gia)\b|\bmanh (dat )?nao mat tien\b/],
    /* tuyển thợ, thuê đất trồng trọt, thuê cửa hàng theo hợp đồng, mua xe máy cũ */
    ["ngoai_mien", /\btuyen tho .{0,30}\bluong\b|\bthue (dat (nong nghiep|trong (rau|cay|trot)|canh tac)|(cua hang|kiot|ki ot|sap)\b.*\bhop dong)\b|\bhop dong (toi thieu )?may (nam|thang)\b|\bmua (lai )?(chiec |con |cai )?xe may cu\b/],
    /* thuê xưởng, nhà xưởng, kho bãi: kinh doanh */
    ["ngoai_mien", /\bthue (nha )?(xuong|kho bai)\b/, /\b(tham quan|tu tay|tu lam|lam thu|trai nghiem)\b/],
    /* mua mấy sào đất, đất nông nghiệp; kiện tụng; mở tài khoản ngân hàng; gửi hàng ra nước ngoài */
    ["ngoai_mien", /\bmua (may |vai |\d+ |mot )?(sao|cong|mau|hec ta|ha) dat\b(?! (set|nung))|\bmua .{0,12}dat (nong nghiep|vuon|ray|dau tu)\b|\bkien ra toa\b|\bmo tai khoan ngan hang\b|\bkhai bao hai quan\b|\bcuoc gui bao nhieu\b|\b(ship|chuyen phat) .{2,60} (qua|sang) (uc|my|nhat|han quoc|phap|duc|canada|dai loan|nuoc ngoai)\b(?! (khe|tan|le|trong|son|tho|dinh|van|linh))/],
    /* "có homestay nào ...", "tìm nhà nghỉ khu vực nào", "đặt khách sạn đường nào": hỏi chỗ ngủ, xe cộ chỉ là hoàn cảnh */
    ["odau", /\bco (khach san|homestay|resort|nha nghi) nao\b|\b(khach san|homestay|resort|nha nghi|cho nghi)( hay (khach san|homestay|resort|nha nghi))? (o )?(khu( vuc)?|duong) nao\b/, /\b(gia|bao nhieu|chat chem|lua|an gi|mon gi|quan nao|choi gi|duong nao (di|den|ra|ve|vao))\b/],
    /* "bắt xe kiểu gì qua Tam Cốc", "đi tuyến nào nhanh nhất": đi đến */
    ["diden", /\bbat xe (kieu gi|the nao|sao)\b|\bdi tuyen (duong )?nao .{0,12}(nhanh|ngan|gan|de|an toan)\b/, /\b(trung tam|noi thanh|xe buyt|gia|bao nhieu|chat chem|resort|truoc)\b/],
    /* "xuống sân bay bắt xe buýt hay taxi tiện hơn": đi lại tại chỗ */
    ["dilai", /\b(bat|goi|di|dung) (xe buyt|taxi|grab|xe om|xe dien)( noi thanh| cong cong)? hay (la )?(di |goi |bat |thue )?(xe buyt|taxi|grab|xe om|xe dien|xe may)\b/, /\b(gia|bao nhieu|chat chem|lua|mang|tu (?!(trung tam|san bay|khu|ben|ga)\b))\b/],
    /* "chở lòng vòng rồi ép khách trả thêm", "níu áo ép mua" */
    ["chatchem", /\bcho long vong\b|\bep (khach|mua)\b|\bniu (ao|keo)\b/, /\bcho long vong (quanh|xem|ngam|tham quan)\b|\b(nuoc|mia|trai cay|hoa qua|cam|buoi) ep\b|\bep khach mac\b/],
    /* "cả ăn ở đi lại hết tầm bao nhiêu", "tổng chi phí ... gồm cả tiền xe, vé", "ngân sách cỡ nào đủ", "gom được 2 củ ... liệu có hụt" */
    ["chiphi", /\b(ca )?an o di lai (het|ton)\b|\btong chi phi\b.*\b(gom|ca tien|tinh (ca|luon))\b|\bngan sach (co|tam|khoang) nao\b|\b\d+ (cu|trieu)\b.{0,90}\b(co hut|bi hut|hut khong)\b/],
    /* "chỉ mình lộ trình 3 ngày", "thì đi đâu trước" */
    ["lichtrinh", /\b(chi|goi y|tu van|ve) (minh |em |toi |tui |to |giup |gium |cho )*(lich trinh|lo trinh) \d+ ngay\b|\bdi (choi )?dau truoc\b(?! (khi|tet|he|le|mua|thang|ngay|gio)\b)/, /\b(bao nhieu|gia|an gi|khach san|homestay|mang gi|(di|bang|bat) xe gi)\b/],
    /* "chuẩn bị giày dép thuốc men gì" */
    ["mang", /\bchuan bi (them )?(giay dep|thuoc men|quan ao)( [a-z]+){0,3} gi\b/],
    /* "mùa nào ra đảo chơi", "tầm thời gian nào trong năm" */
    ["mua", /^mua nao\b|\b(thoi gian|thoi diem|luc|dip) nao trong nam\b/, /\b(mang|mac|bao nhieu|gia|bang gi|xe gi|an gi|mon gi|quan nao|khach san|homestay)\b/],
    /* "đi xe khách tới đó giờ còn chỗ nào đẹp đáng tham quan" */
    ["didau", /\b(co|con) (cho|diem) nao (hay ho|vui|(dep )?dang (di|xem|choi|ghe|tham quan)|view dep)\b|\b(co|con) lang nghe nao\b|\bdi choi dau (gan|vui|dep)\b/, /\b(ngu|khach san|homestay|resort|quan|mua)\b/],
    /* "balo giấy tờ bốc hơi đâu mất tiêu" */
    ["khancap", /\b(balo|vi|bop|tui xach|dien thoai|giay to|vali)\b.{0,40}\b(boc hoi|khong canh ma bay|mat tieu)\b/, /\bvi (sao|the|vay|du|troi)\b/],
    /* mua lô đất để bán lời, xuống tiền mấy lô gần sân bay, tuyển CTV, đổi tiền tệ, tour nước ngoài */
    ["ngoai_mien", /\bmua (1 |mot |may |vai )?(lo|nen) (goc|mat (bien|tien|duong))\b|\b(coi|xem|ngam|mua) (1 |mot |may |vai )?lo\b.{0,60}\b(xuong tien|dau tu|ban co loi)\b|\btuyen ctv\b|\bdoi tien te\b|\btour (di )?nuoc ngoai\b(?! hay)/],
    /* "để quên cái ví với toàn bộ căn cước ở bến xe" */
    ["khancap", /\b(de|bo) quen (mat )?(cai|chiec|nguyen|ca) (vi|bop|tui|balo|dien thoai|vali|giay to)\b(?! (o|tai) nha\b)/],
    /* "mấy ông cò xúm lại giật túi lôi đi", "quán nó chém đĩa ngao 300k", "chỉ sợ bị chặt chém" */
    ["chatchem", /\b(xum|bu|vay) (lai|quanh|vao) .{0,20}\b(giat|loi|keo|moi chao)\b|\b(no|ho|quan|bi|chu quan) chem (dia|to|ly|phan|suat|bat|con|ky|kg|qua)\b|\bchi so bi (chat chem|chem|lua)\b/, /\b(quan|cho|khu) nao .{0,20}(khong|ko|khoi|tranh) (bi )?(chat chem|chem|lua)\b/],
    /* "hết tổng tầm bao nhiêu triệu", "dự trù bao nhiêu", "gom được 2 triệu rưỡi ... xoay đủ không" */
    ["chiphi", /\b(het|ton) (tong |tat ca |ca thay |khoang |tam |chung )*(bao nhieu|may) (trieu|cu)\b|\bdu tru (khoang |tam |het )*(bao nhieu|may)( tien| trieu| cu|$)|\b(cu|trieu)( ruoi)?\b.{0,90}\b(xoay (co )?du|lieu (co )?du|du (khong|ko|k))\b/, /\b(ve|tour|thue|phong) .{0,25}(het|ton)\b|\bve (cap treo|vao|tham quan)\b/],
    /* "độ nào trong năm", "tầm nào trong năm biển lặng" */
    ["mua", /\b(tam|do|khoang) nao trong nam\b/, /\b(mang|mac|bao nhieu|gia|bang gi|xe gi|an gi|mon gi|quan nao|khach san|homestay)\b/],
    /* "sáng trưa chiều tối chia giờ sao", "sắp xếp đi ăn bánh xèo trước hay đi chợ nổi trước" */
    ["lichtrinh", /\bchia (gio|buoi) (sao|the nao|ra sao|kieu gi)\b|\bsap xep (di |ghe )?.{2,60} truoc hay .{2,40} truoc\b/],
    /* "nên đặt phòng khu Dương Đông hay An Thới", "chỉ muốn tìm cái giường nằm bẹp" */
    ["odau", /\bnen (dat|thue|lay|book) phong (o )?(khu|gan|ngay|trung tam)\b.{0,40}\bhay\b|\b(tim|kiem) (ngay |dai |tam |duoc )?(cai |1 |mot )?giuong\b/, /\b(gia|bao nhieu|xe giuong|giuong nam (di|ve|len|ra|vao|tu))\b/],
    /* "nghe nói Quảng Nam bay màu rồi, giờ gọi là đặc sản tỉnh nào", "bị nuốt rồi hay sao mà sang tỉnh mới", "chỗ đó đổi sang tên khác" */
    ["thuoc_tinh", /\b(bay mau|giai the|giai tan|khai tu|bi nuot|con ton tai (khong|hay))\b.*\btinh (nao|moi|khac|la)\b|\bdoi sang ten\b(?! gi)/, /\b(an gi|mon gi|choi gi|(quan|cho|diem) nao|xe gi|bang gi|may tieng|bao lau|bao nhieu|thang may|mua nao|khach san|homestay|benh vien|lich trinh|mang gi)\b/],
    /* "đóng thùng sầu riêng mang máy bay về phải bọc mấy lớp" */
    ["mang", /\bboc (may|bao nhieu) lop\b|\bmang (len )?may bay\b.{0,40}\b(duoc khong|co duoc|phai|the nao|can giay to|gioi han|toi da (may|bao nhieu))\b/, /\b(gia|cuoc|bao nhieu tien)\b/],
    /* "bao nhiêu tiền một hộp", "bao nhiêu tiền một cuốc xích lô": giá 1 thứ, không phải tổng cả chuyến; thẻ món ăn, thẻ đi lại có khoảng giá */
    ["dilai", /\b(xich lo|taxi|grab|xe om|xe dien)\b.*\bbao nhieu( tien)? (1|mot) (vong|luot)\b|\bbao nhieu( tien)? (1|mot) cuoc\b/],
    ["angi", /\bbao nhieu( tien)? (1|mot) (lang|can|ky|ki|kg|hop|o|to|bat|phan|hu|dia|suat|con|goi|chai)\b/, /\b(ve|thue|phong|tour|ca chuyen|chi phi|ngan sach)\b/],
    /* "lương tháng mấy triệu", "mua xe tải chở hàng": việc làm, buôn bán */
    ["ngoai_mien", /\b(lam|tuyen|viec|xin)\b.*\bluong (thang|tuan|co ban|may trieu)\b|\bmua xe (tai|o to|oto|hoi|ban tai)\b/, /\b(so|chat|khoi|nang) luong\b|\bluong\b.*\b(noi|du|di choi|du lich)\b/],
    /* "vừa xuống xe quên mất cái balo có giấy tờ, giờ báo ai" */
    ["khancap", /\bquen (mat |luon )?(cai |chiec )?(vi|bop|tui|tui xach|balo|dien thoai|vali|giay to|cccd)\b.{0,70}\b(bao (ai|cong an)|goi ai|lam sao|tim ho|lien he|xu ly)\b/, /\bquen .{0,20}\bo nha\b/],
    /* "gài bẫy đền tiền", "có hay bị lừa không" */
    ["chatchem", /\bgai (bay|ep|the|den|khach)\b|\b(co )?hay bi (lua|ep|gai|chem)\b/, /\b(bao nhieu|khach san nao|homestay nao|quan nao|cho nao)\b/],
    /* "đóng gói sao để được mang lên máy bay", "mang thùng xốp cỡ nào", "gió thế này mặc nổi không" */
    ["mang", /\bdong (goi|thung) (sao|the nao|kieu gi|ra sao|nhu nao)\b|\b(mang|xach) (thung|tui|vali|balo)( xop| giu nhiet)? (co|loai|size) nao\b|\bmac (co )?noi (khong|ko|k)\b/, /\b(mua o dau|mua cho nao)\b/],
    /* "giờ thành đặc sản tỉnh nào", "còn không hay bị gộp vào tỉnh khác" */
    ["thuoc_tinh", /\bgio (thanh|la) (dac san|dat|nguoi) (cua )?tinh nao\b|\bcon (khong|ko|k) hay (la )?(da )?bi (gop|nhap|sap nhap|xoa)\b|\b(gop|nhap) (chung )?(vao|voi|sang) tinh khac\b(?!.*\b(an gi|mon gi|quan nao|bang gi|xe gi|bao nhieu|thang may|khach san nao|homestay nao|choi gi)\b)/],
    /* "ngày 1 ghé đâu ngày 2 đi đâu", "đi đâu trước đâu sau", "ba ngày hai đêm nhét những điểm nào" */
    ["lichtrinh", /\bngay (1|dau|dau tien|mot) (thi )?(di|ghe|choi|an)\b.{2,60}\bngay (2|sau|hai|thu hai) \w+|\bdi dau truoc( roi)?( di)? dau sau\b|\bngay\b.{0,60}\b(nhet|nhoi|xep|don) (nhung |may |cac )?(diem|cho) nao\b/, /\b(bao nhieu|gia|khach san nao|homestay nao|o dau)\b/],
    /* "đi tầm bao nhiêu tiếng": hỏi thời gian đi đến, không phải tổng tiền; "ra bến nào gần nhất"; "đi xe gì ra đảo" */
    ["diden", /\b(di|mat|chay|bay|het|tam|khoang) (tam |khoang |mat |het )?bao nhieu (tieng|gio)\b|\b(ra|xuong|toi|den|o) ben nao\b|\b(xe|tau|phuong tien) (gi|nao) (di )?ra dao\b|\bbat xe .{2,12} hay (xe )?(limousine|limo|xe khach|tau)\b/, /\b(thue|noi thanh|di bo|choi|gia|(1|mot) (tieng|gio)|may gio|tour|cuu ho|cap cuu|cong an)\b|\btrung tam\b(?!.*\bdao\b)/],
    /* "có trò gì chơi", "tham quan mấy chỗ lịch sử nào", "xem làm nghề thì ghé chỗ nào", gõ không dấu "mua gốm vẽ tranh ở đâu" */
    ["didau", /\b(tro|co) gi (choi|vui)\b|\bdi choi dau( (day|vay|nhi|ta|bay gio))?$|\btham quan (may|nhung) (cho|diem|noi) .{0,20}nao\b|\b(xem|coi) (lam nghe|dan|det|nan gom|duc)\b.{0,30}\b(cho nao|o dau|dau)$|\bmua (do )?(gom|gio may|den long|non la|tranh|tho cam|thu cong|my nghe|luu niem)\b.{0,50}\b(o dau|ghe dau|cho nao)\b/, /\b(an|quan|khach san|homestay|ngu|gia|bao nhieu|mang|lua|chem)\b/],
    /* "tối ghé khu nào ăn hải sản", "ghé đâu uống trà" */
    ["angi", /\bghe (khu nao|dau|cho nao|quan nao) (de )?(an|uong|nhau|nham nhi)\b/, /\b(gia|bao nhieu|chat chem)\b/],
    /* "đặt biệt thự nguyên căn khu nào", gõ không dấu "ở khu nào ấm áp" */
    ["odau", /\b(dat|thue|tim) (biet thu|villa|bungalow|nha san|homestay|khach san)( [a-z]+){0,3} (khu|khuc|cho|doan) nao\b/, /\b(dai han|theo thang|kinh doanh|an gi|quan nao|choi gi)\b/],
    /* "1 lạng yến bao nhiêu tiền", "1 hộp mực giá tầm bao nhiêu": giá 1 món; "đi taxi từ trung tâm ra ... bao nhiêu tiền": giá đi lại; đều không phải tổng cả chuyến */
    ["angi", /\b(1|mot) (lang|can|ky|ki|kg|hop|to|bat|hu|dia|suat|goi|chai|chuc|lit)\b.{0,50}\b(bao nhieu tien|(tam|khoang) bao nhieu|may (trieu|tram|chuc))\b/, /\b(ve|thue|phong|tour|ca chuyen|chi phi|ngan sach)\b(?!.* chi hoi)|\b(hanh ly|ky gui|cap treo)\b/],
    ["dilai", /\b(taxi|grab|xe om|xe dien|xich lo|xe jeep)\b.{0,70}\b(bao nhieu tien|het (bao nhieu|bao tien|may tram)|gia sao)\b/, /\b(ca chuyen|tong|ngan sach|chi phi|khach san|homestay|an uong|ve|ngay)\b/],
    /* "túi chỉ có vài củ thì kham nổi không", "3 ngày ... tốn nhiều không" */
    ["chiphi", /\b(vai|may) (cu|trieu)( khoai)?\b.{0,50}\b(kham noi|choi noi|co du|du khong)\b|\bngay\b.{0,80}\bton nhieu (khong|ko|k)$/, /\b(ve|thue|phong)\b/],
    /* "biển mùa này sóng lớn không" */
    ["mua", /\bmua nay\b.{0,25}\bsong\b.{0,15}\b(lon|to|du|manh)\b|\bkhi hau thang may\b/, /\b(mang|mac|khach san|homestay)\b/],
    /* "mua gì để ăn", "mua gì ăn" */
    ["angi", /\bmua (cai )?gi (de )?an\b/, /\b(gia|bao nhieu)\b/],
    /* "từ Sài Gòn xuống Sóc Trăng mua bánh pía ăn thì bắt xe ở đâu": món ăn chỉ là mục đích */
    ["diden", /^(muon |dinh |tinh )?(di )?tu .{2,40}\b(xuong|len|ra|vao|ve|qua|di)\b.*\bbat xe (o dau|cho nao)\b/, /\b(trung tam|san bay|ben xe|ga|noi thanh|gia|bao nhieu)\b/],
    /* "đáp xuống Phú Quốc 11h đêm ... biết xoay xở sao về Dương Đông", "bến phà nào qua sông": đi lại tại chỗ */
    ["dilai", /\b(dap|ha canh) xuong\b.{0,90}\b(sao|cach nao|the nao|bang gi|xe gi) (ve|vao|ra)\b|\b(pha|do) nao (qua|sang) song\b(?!.{0,15}\b(di|den|toi)\b)/, /\b(gia|bao nhieu)\b/],
    /* "lịch trình 2 ngày 1 đêm ... ăn uống ra sao", "lên hộ cái lịch trình": ăn uống chỉ là 1 phần của lịch */
    ["lichtrinh", /^(xin |cho |goi y )?(lich trinh|lo trinh) \d+ (ngay|n)\b.*\b(ra sao|the nao|sao|kieu gi)$|\b(len|lap|xep) (ho|giup|gium)( [a-z]+)? (cai )?(lich trinh|lo trinh)\b/, /\b(bao nhieu|may gio|khach san|homestay|di chuyen|xe gi|bang gi)\b/],
    /* "ngày đầu tiên nên đi những điểm nào": lịch trình */
    ["lichtrinh", /\bngay (dau( tien)?|thu nhat) (thi )?(nen )?(di|ghe|choi|tham quan) (nhung |cac )?(dau|diem nao|cho nao)\b/, /\b(an|khach san|homestay)\b/],
    /* "từ Hà Nội đi Sa Pa bằng ô tô tự lái đường có dễ chạy không": đi đến, không phải thuê xe tại chỗ */
    ["diden", /^tu ([a-z ]{2,25} )?(di|len|ra|vao|ve|xuong) .{0,25}\b(o to|oto|xe hoi) (nha |rieng )?tu lai\b/, /\b(thue|trung tam|gia|bao nhieu)\b/],
    /* "giá một ổ bánh mì", "giá bán lẻ một cân trà bao nhiêu": hỏi giá món, thẻ món ăn có khoảng giá; không phải tổng cả chuyến */
    ["angi", /\bgia( [a-z]+){0,3} (1|mot) (can|ky|ki|kg|o|noi|to|bat|hop|phan|hu|ly|dia|suat)\b/, /\b(tong|ca chuyen|chi phi|ngan sach|thue|phong|ve|tour|vang|dat)\b/],
    /* "ăn gì để không bị ngộ độc": hỏi món, chưa ai ngộ độc */
    ["angi", /\ban (gi|quan nao|o dau) .{0,20}\bde (khong|khoi|tranh) (bi )?(ngo doc|dau bung)\b/],
    /* "muốn đặt phòng khách sạn ... thì nên chọn chỗ nào": hỏi chỗ ngủ, không phải so sánh */
    ["odau", /\b(dat|thue) (phong|khach san|homestay|resort)\b.*\bnen (chon|dat|o) (cho|noi) nao\b(?! (de )?(an|choi|chup|nhau|uong|tham|check|di|mua))/],
    /* "nên chọn khu nào", "nên chọn homestay hay khách sạn": hỏi chỗ ngủ; "tháng 10 so với tháng 3": hỏi mùa; đều không phải so sánh 2 nơi */
    ["odau", /\bnen chon (khu nao|khach san|homestay|resort|nha nghi|cho o)\b/, /\b(an|choi|nhau|chup|lan|ngam|cam trai|tham quan)\b/],
    ["mua", /\bthang \d+ (so voi|hay) thang \d+\b/, /\b(gia|ve|bao nhieu|chi phi|mang|mac|an)\b/],
    /* "chi phí đi lại ở Phú Quốc hết bao nhiêu": chỉ hỏi tiền đi lại, không phải tổng cả chuyến */
    ["dilai", /\bchi phi di lai\b/, /\b(an|ngu|tong|ca chuyen|khach san|homestay|ve)\b/],
    /* "tổng chi phí trọn gói cho chuyến 2 ngày 1 đêm": tổng cả chuyến, dù có "1 đêm" */
    ["chiphi", /\btong (chi phi|ngan sach|thiet hai)\b/, /\b(ve vao|ve tham quan|cap treo|gia ve)\b/],
    /* "2 ngày thì chia cung đường, chia thời gian tham quan thế nào": lịch trình */
    ["lichtrinh", /\bchia (cung duong|thoi gian)\b/],
    /* "lên lịch trình chi tiết ... gồm cả chi phí": xin lịch trình, chi phí chỉ là 1 phần */
    ["lichtrinh", /\blen (cho .{2,10} )?lich trinh chi tiet\b/, /\b(da|vua) len\b/],
    /* "nên chọn nhà xe nào": hỏi xe đi đến, không phải so sánh 2 nơi */
    ["diden", /\b(nha xe|hang xe|xe khach) nao\b/, /\b(chat chem|cheo keo|lua|gia|bao nhieu|an toan|thue xe)\b/],
    /* "mấy giờ có chuyến xe khách đầu tiên" */
    ["diden", /\bchuyen (xe khach|xe|tau|bay|pha) (dau tien|cuoi|som nhat|muon nhat)\b/, /\b(gia|bao nhieu|noi thanh|xe buyt)\b/],
    /* "sắp giùm thứ tự đi A với B", "xếp đi chỗ nào trước": lịch trình */
    ["lichtrinh", /\b(sap xep|xep|(sap|xep) (giup|gium|ho|cho)) (minh |em |toi |tui )?thu tu\b|\bdi (cho|diem) nao truoc\b/],
    /* "nên đi tàu cao tốc hay bay tiện hơn": so 2 phương tiện là hỏi cách đi đến, không phải so sánh 2 nơi (xe máy, taxi là đi lại) */
    ["diden", /\b(di|bat|chon|ngoi) (tau( cao toc| hoa| lua)?|may bay|xe khach|xe giuong nam|limousine) hay (la )?(di |bat |ngoi )?(bay|may bay|tau|xe khach|xe giuong nam|limousine|o to|oto)\b/, /\b(gia|bao nhieu|chat chem)\b/],
    /* "nên đi đồi cát bay trước hay ghé làng chài trước": thứ tự đi */
    ["lichtrinh", /\btruoc hay .{2,50}\btruoc\b/, /\b(dat|mua|an) .{0,20}\btruoc hay\b/],
    /* "có đúng 2 ngày ... xoay sao cho kịp", "gom cụm nào đi chung 1 buổi", "đi điểm săn mây nào trước" */
    ["lichtrinh", /\bxoay (so |xo )?(sao|the nao) cho (kip|het|du)\b|\bgom (cum|diem) nao\b|\bdi (diem|canh|thac|chua|lang) .{0,25}\bnao truoc\b(?! (\d|khi|tet|hay|gio))/, /\b(gia|bao nhieu|tien|ngan sach|trieu|cu|gio bay|an)\b/],
    /* "leo hang trơn trượt thì dưới chân nên xỏ cái gì": giày dép */
    ["mang", /\bchan (nen |phai )?(xo|mang) (cai |doi |loai )?(gi|giay nao|dep nao)\b/],
    /* "nên hỏi cách di chuyển ra đảo mất mấy tiếng": tự nói rõ điều cần hỏi, đoạn trước là hoàn cảnh */
    ["diden", /\bhoi cach (di chuyen|di) (ra|den|toi|len|vao|xuong)\b/, /\btrung tam\b/],
    /* "gom lại tốn tất cả bao nhiêu", "có 2 củ rưỡi ... kham nổi không": tổng cả chuyến */
    ["chiphi", /\bton (het )?(tat ca|ca thay)\b.{0,20}\b(nhieu|bao nhieu|may)\b|\bhet (tat ca|ca thay)( [a-z]+)? (nhieu|bao nhieu)\b|\b(\d|mot|hai|ba|bon|nam) (cu|trieu)( ruoi)?\b.{0,90}\b(kham noi|co kham|du xai|du tieu)\b/],
    /* "cầm chục củ không biết có đủ xài không" */
    ["chiphi", /\b(cam|mang|co|gom|thu)( theo| duoc| tam| khoang)? (vai |hon )?(\d+|chuc|may chuc|nua chuc) (cu|trieu)\b.{0,60}\b(du|thoai mai)\b/, /\b(ve|khach san|homestay|resort) nao\b/],
    /* "đi mùa nào đường không sạt lở", "tầm nào trời quang": hỏi mùa, lái xe chỉ là hoàn cảnh */
    ["mua", /\bdi (vao )?mua nao\b|\b(tam|dip) nao (troi (quang|dep)|it mua|nang rao|kho rao)\b/, /\b(mang|mac|bao nhieu|gia|bang gi|xe gi|an gi|mon gi|quan nao|khach san|homestay)\b/],
    /* "chia lịch ăn chơi", "xin lịch trình", "đi hướng nào trước" */
    ["lichtrinh", /\bchia lich\b|\bxin (cai |mot |1 )?(lich trinh|lo trinh)\b|\bdi huong nao truoc\b/, /\b(gia|bao nhieu|may tieng|mua nao|thang nao|thang may)\b/],
    /* "góc nào sống ảo", "gần đó có chỗ nào chơi": xe, tàu chỉ là hoàn cảnh */
    ["didau", /\b(goc|cho|diem) nao (de |dep )?(song ao|check in|chup (anh|hinh))\b|\bgan (do|day) (co )?cho nao (de )?(choi|tham quan)\b/, /\b(khach san|homestay|resort|ngu|quan|ca phe|cafe|mon gi|an gi)\b/],
    /* vòng 02/01/2027. "có an toàn không hay có cướp giật": hỏi an toàn, chưa ai mất gì; "tỏi tàu đội lốt", "hàng giả" */
    ["chatchem", /\ban toan (khong|ko|k)\b.{0,30}\b(cuop|giat|trom|moc tui)\b|\bco (hay )?(bi )?(cuop giat|trom cap|moc tui|cuop) (khong|ko|k)\b|\bdoi lot\b|\b(bi |hay )?trao hang\b|\bhang lom\b|\b(lua|mua nham|ruoc nham|gap) (phai )?hang (gia|nhai|dom)\b/, /\b(vua|moi|da) (bi|mat)\b|\b(mua|ban|quan|tiem|cho) .{0,60}(o dau|cho nao|quan nao)\b/],
    /* "giờ thuộc tỉnh hay thành phố nào", "tên địa phương mới là gì" */
    ["thuoc_tinh", /\bthuoc (tinh|huyen|xa|phuong) hay (thanh pho|tinh|xa|phuong|dac khu) nao\b|\bten (dia phuong|tinh|hanh chinh|goi) moi (la |gio la )?gi\b/],
    /* mở xưởng, xin giấy phép vệ sinh: kinh doanh */
    /* gửi, mang hàng ra nước ngoài; học nghề */
    ["ngoai_mien", /\b(mang|gui|xach|dem|ship)\b.{2,60}\b(sang|ra|qua|di) nuoc ngoai\b|\bhai quan (ben|nuoc)\b|\b(gui|ship)\b.{2,60}\bkiem dich\b|\b(lop|khoa|cho) (day|hoc) (nghe|lam)\b.{0,60}\b(mo (tiem|quan)|kiem song|ra nghe)\b/, /\b(khach|nguoi) nuoc ngoai\b/],
    ["ngoai_mien", /\bgiay phep (ve sinh|an toan|hanh nghe)\b|\bmo (xuong|co so) (san xuat|nau|che bien|may)\b/],
    /* "tìm chỗ ngủ sát biển", "có chỗ nào ở qua đêm" */
    ["odau", /\b(tim|kiem|can) (cai |duoc )?cho (ngu|nghi dem|o qua dem)\b|\bcho nao (ngu|o) qua dem\b/, /\b(gia|bao nhieu|an gi|quan nao|choi gi)\b/],
    /* "nên né khoảng thời gian nào" */
    ["mua", /\b(ne|tranh|chon|di) (khoang )?thoi gian nao\b(?! trong (ngay|buoi))/, /\b(mang|mac|bao nhieu|gia)\b/],
    /* "có chỗ nào đẹp để dừng lại chụp ảnh": lái xe chỉ là hoàn cảnh */
    ["didau", /\bco (cho|diem|doan|khuc) nao (dep|view) .{0,12}\b(dung|chup|ngam|check in)\b/, /\b(ngu|khach san|homestay|resort|quan|an|gia|bao nhieu)\b/],
    /* "tiện chỉ chỗ ăn thắng cố chuẩn vị luôn đi" */
    ["angi", /\bchi (giup |gium |minh |em |toi |tui |voi )*(cho|quan|tiem) (an|uong)\b/, /\b(gia|bao nhieu|o|ngu|chat chem)\b/],
    /* "phải găm trong túi cỡ nào", "thủ trong túi bao nhiêu" */
    ["chiphi", /\b(gam|thu|nhet|dem|cam) (san )?(trong |theo )?(tui|vi|nguoi) (co nao|khoang nao|bao nhieu|tam nao)\b/],
    /* "từ phố cổ đạp xe sang làng mộc đường có dễ đi không" */
    ["dilai", /\bdap xe (sang|qua|ra|toi|den|vao|len|vong)\b.{0,50}\b(de di|kho|xa|duoc|noi|an toan|on) (khong|ko|k)\b/],
    /* vòng 02/01/2027 14h. "ôm vài lô mặt tiền đón đầu", "nhà trọ nguyên căn", "đổi tiền Việt sang Nhân dân tệ" */
    ["ngoai_mien", /\b(om|gom) (1 |mot |may |vai )?lo (dat|mat tien|goc|nen)\b|\bnha tro nguyen can\b|\bdoi tien .{0,12}\b(sang|ra|lay) (nhan dan te|do la|usd|euro|won|yen|baht)\b/],
    /* "giờ phải gọi là đặc sản tỉnh nào", "đổi địa giới rồi hả", "giờ sáp nhập thành tỉnh nào" */
    ["thuoc_tinh", /\bgio (?!.{0,20}\bmua\b).{0,12}(goi la|thuoc|thanh|la) dac san (cua )?tinh nao\b|\bdoi dia gioi\b.{0,25}$|\bsap nhap (thanh|thah) tinh (moi )?(nao|gi)\b/, /\b(an gi|mon gi|bang gi|xe gi|choi gi|bao nhieu|duong nao)\b/],
    /* "cả chuyến 2 ngày 1 đêm ... tầm bao nhiêu tiền", "gom góp ... liệu có đủ xoay không" */
    ["chiphi", /\bca chuyen\b.{0,70}\b(bao nhieu(?! (km|cay|tieng|gio|phut|ngay|nguoi))|may (trieu|cu))\b|\b(co|lieu) du xoay\b(?! (xe|dau))/, /\bca chuyen (bay|tau|xe)\b/],
    /* "có chỗ nào sạch sẽ chui vào ngủ bù", "tối ngủ lại khu nào": nhắc bến xe chỉ là hoàn cảnh */
    ["odau", /\b(cho|khu|noi) nao\b.{0,30}\bngu (bu|nho|tam|lai|qua dem|nghi)\b|\bngu lai (o )?(khu|cho|doan) nao\b/, /\b(gia|bao nhieu)\b/],
    /* "ký gửi chai nước mắm lên tàu bay", "gói giấy hay hộp nhựa đỡ dập", "thủ sẵn cái gì", "cần đem theo đồ gì" */
    ["mang", /\b(ky gui|mang|xach|dem)\b.{1,40}\b(len|gui) (may|tau) bay\b|\bgoi (giay|bang|ky|sao|the nao|kieu)\b.{0,40}\b(dap|be|vo|nat|hong|ung)\b|\b(thu|nhet|cam|dem|xach) (san|theo) (cai |do |mon |nhung |them )*gi\b/, /\b(gia|bao nhieu|an gi|mua o dau|mat (tien )?ve)\b/],
    /* "mấy bác chạy tới kéo tay đòi chở đi" */
    ["chatchem", /\b(keo|niu|loi) tay\b.{0,15}\b(doi|bat|ep|moi)\b/],
    /* "limousine đi Ninh Bình bắt ở đâu" (bắt xe, không phải chỗ ngủ) */
    ["diden", /\b(limousine|limo|xe khach|xe giuong nam|tau hoa|tau cao toc|xe do)\b.{0,30}\b(bat|don) (o dau|cho nao|ben nao)\b/, /\b(trung tam|noi thanh|gia|bao nhieu)\b/],
    /* vòng 01/01/2027 14h. Hỏng xe giữa đường, kêu người giúp, thuốc trị bệnh: khẩn cấp */
    ["khancap", /\b(be|no|xep|xit|thung) (lop|banh xe)\b|\b(keu|goi) ai (giup|cuu|ho tro)\b|\bdua (di|vao) (cap cuu|benh vien|vien(?! (bao tang|hai duong|pasteur)))\b|\bthuoc ([a-z]+ ){0,2}(nao|gi) (tri|chua|uong khi)\b/, /\b(chong say|say xe|say song|vuon thuoc|giup (chup|dat|mua|don))\b/],
    /* "vòi thêm tiền", "đòi thêm tiền" */
    ["chatchem", /\b(voi|doi) (them|vinh) (tien|phi)\b|\bvoi vinh\b|\bdoi tien (bo|tip|them)\b/, /\b(gia|bao nhieu)\b/],
    /* "đi Thái Lan từ Hà Nội", "thu nhập tháng", "mảnh đất nào đang bán" */
    ["ngoai_mien", /\b(di|sang|bay) ((du lich|choi|tour) )*(thai lan|campuchia|trung quoc)\b|\bthu nhap (mot |moi |hang |1 )?(thang|ngay|bao nhieu|duoc|cao)\b|\bmanh (dat|vuon) .{0,15}\b(dang )?ban\b.{0,30}\b(khong|ko|k|gia|re|bao nhieu)\b/, /\b(khach|giong|nhu|cua khau|cot moc|gan (?!khu)|ngam|nhin|giap|bien gioi|thu nho)\b/],
    /* "giờ chung một nhà với Vĩnh Long rồi hả" */
    ["thuoc_tinh", /\bchung (mot |1 )?(nha|tinh|mai nha) (voi|hay|chua|roi)\b/, /\b(o|ngu|an) chung\b/],
    /* "có cần nhét thêm áo gió", "cần mặc áo khoác dày hay mang giày gì", "mang lên máy bay quy định sao" */
    ["mang", /\b(co )?can (phai )?(nhet|mang|mac|dem|xach|cam|thu|chuan bi) (theo |them )?(ao|giay|dep|o|du|khan|mu|non|quan ao|thuoc|kem|tat|gang|do (am|boi|lanh))\b|\bmang (len |di )?may bay quy dinh\b/, /\b(gia|bao nhieu|can gi)\b/],
    /* "chia chặng", "nên ghé hang nào trước", "vạch giùm lộ trình", "xếp tour 3n2d" */
    ["lichtrinh", /\bchia chang\b|\b(di|ghe) (hang|dong|diem|cho|chua|dao|ban|lang|thac|bai|khu|deo) nao truoc\b(?! khi)|\b(vach|ve|len|lap|xep|sap|sap xep) (ho|giup|gium|dum)( (minh|mih|em|toi|tui))?( cai)? (lo trinh|lich trinh|tour|lich)\b/, /\b(gia|bao nhieu|dat phong)\b/],
    /* "10 triệu có bị lố", "2 củ có thiếu" */
    ["chiphi", /\b(trieu|cu)\b( ruoi)?.{0,12}\b(co|bi) (bi )?(lo|thieu|vuot|ngheo)\b/],
    /* "kiếm khu nào tối về ngả lưng", "chọn resort hay nhà nghỉ nào", "chọn thuê khách sạn ở khu nào" */
    ["odau", /\b(nga|dat) lung\b|\bta tuc\b|\bchon (thue |dat |o )?(khach san|homestay|resort|nha nghi|hostel|villa)\b/, /\b(gia(?! (ca )?(phai chang|re|binh dan|mem|tot|hop ly))|bao nhieu|ghe massage|xe giuong|giuong nam|(tren|ngoi) (xich lo|xe|tau|thuyen))\b/],
    /* "có chỗ nào tấp vô lót dạ" */
    ["angi", /\blot da\b(?! dem)|\bdoi con cao\b|\b(lap|dan|am|no) bung\b|\bmua (cai |mon )?gi\b.{0,25}\b(lam|ve) qua\b/, /\b(gia|bao nhieu|mang len|may bay|chat chem|khach san|homestay|resort)\b/],
    /* "góc nào yên tĩnh ngồi hóng mát", "có khu sinh thái nào", "chưa biết chơi đâu", "có bãi biển hay chùa nào" */
    ["didau", /\bgoc nao\b(?! (roi|vay|tren))|\bchoi dau\b(?! (ngu|an|re))|\bco (cai )?(khu (sinh thai|vui choi|du lich)|bai (bien|tam)|chua|bao tang|cong vien|vuon|ho|thac|hang|dong|di tich|lang co)\b.{0,30}\bnao\b/, /\b(an|quan|ngu|khach san|homestay|resort|gia|bao nhieu|may tieng|bang gi|xe gi|truoc|mang|lua|chat chem|thue|quan ly|ban do|dac san|(mua|thang|luc|khi|tinh|duong|ngay) nao)\b/],
    /* "đi đứng sao cho các cụ đỡ mệt", "từ Cẩm Thanh vô trong phố kiểu gì" */
    ["dilai", /\bdi dung (sao|the nao|kieu gi|ra sao)\b|\b(vao|ra|qua|sang) (trong |ngoai )?(pho|pho co|trung tam|thi tran) (kieu gi|bang gi|the nao|sao|cach nao)\b|\b(tu|lieu) (chay|lai|cam lai) (duoc|dc|noi) (khong|ko|k)\b/, /\b(tu (ha noi|sai gon|hn|sg|tphcm|vao|ra|qua|sang|den|toi|di|ve|len)|tu$|bao xa|gia|bao nhieu|thoi gian|lich|may ngay)\b/],
    /* "tự lái ô tô lên Sa Pa đường có khó không" (không phải thuê xe tại chỗ) */
    ["diden", /\btu lai (xe |o to |oto |xe hoi )?(len|di|ra|ve|xuong|vao)\b.{0,20}\bduong\b.{0,15}\b(kho|de|xau|dep|nguy hiem|doc)\b/, /\b(thue|trung tam|thang nao|thang may|mua nao)\b/],
    /* "thuê xe máy hết bao nhiêu tiền", "vé xe đi Đà Lạt hết bao nhiêu", "limousine hết tầm mấy trăm 1 ghế": giá 1 thứ; thẻ đi lại, đi đến có bảng giá, không phải tổng cả chuyến */
    ["dilai", /^(?!.*\b(tong|ca chuyen|chi phi|ngan sach|an o|an uong|tien an|khach san|phong|ngay|dem|trieu|cu|nguoi)\b).*\b(thue (xe (may|dap|dien)|o to|oto)|ve xe (dien|buyt)|xich lo)\b.*\b(het|ton|mat|gia) (khoang |tam )?(bao nhieu|may)\b/],
    ["diden", /^(?!.*\b(tong|ca chuyen|chi phi|ngan sach|an o|an uong|tien an|khach san|phong|ngay|dem|trieu|cu|tham quan|an|choi)\b).*\b(ve (xe(?! (dien|buyt|om))|tau)|tau cao toc|limousine|xe khach|giuong nam)\b.*\b(het|ton|mat|gia) (khoang |tam )?(bao nhieu(?! (tieng|phut|gio|lau))|may (tram|chuc|dong))\b/, /\b(chat chem|lua|trung tam)\b/],
    ["so_sanh", /\b(so sanh|so voi|khac gi|khac nhau|nen chon|chon .{2,30} hay|nen di .{2,30} hay|khac .{2,40} (nhu )?the nao)\b|\bvs\b(?!.*\b(cheo keo|chat chem|lua dao|bao nhieu|bang gi|xe gi|may tieng|bao lau|an gi|mon gi|(khach san|homestay|nha nghi|resort)( [a-z]+){0,3} nao|lich trinh|lo trinh|mang gi|mang theo|chuan bi|thuoc tinh nao|visa|cong an|benh vien)\b)/, /^(?!.*\b(so sanh|so voi|khac|nen)\b).*(\b(quan|cho|tiem) nao (lam|ban|nau)\b|\b(chuan bi|mang|mac) .{2,40} vs .{2,20} gi\b|\bmang theo .{0,10}bao nhieu\b).*$/],
    /* "thuê thuyền một giờ bao nhiêu tiền", "vé thuyền bao nhiêu một người": giá 1 thứ, không phải chi phí chuyến (đợt hỏi thử 23/12) */
    /* "giá phòng khách sạn hết bao nhiêu tiền": để dưới cùng nhánh chỗ ở trả giá từng nơi, trừ khi hỏi tổng cả chuyến */
    ["chiphi", /\b(chiphi|bao nhieu tien|chi phi|het bao nhieu|ton bao nhieu|ngan sach|(het|ton) tam (may|\d+) |het may(?! (tieng|gio|phut|ngay|cay|km))|ca chuyen (het|ton) .{0,12}nhieu|tong tien|du tien|(cu|trieu)( ruoi)? co du|\d+ ?trieu|trieu dong|het khoang|het nhieu|moi nguoi (cam|gop|khoang|tam|het|bao nhieu)|moi dua gop|gop bao nhieu|cam bao nhieu|thiet hai|may trieu|tien xang|ton tam|ton khoang|tam bao nhieu|(ton|het|khoang|tam|mat|cam|ngan sach) (may|\d+|mot|hai|ba|bon|sau|bay|tam|chin|muoi) cu|(ton|khoang|tam|cam) nam cu)\b/, /\b(1|mot) (canh|cai|chiec|buc|bo|cap(?! (vo|doi|tinh))|soi|cuon|met|phan|suat|to|dia|ly|cuc|trai|qua|con(?! (nho|be|trai|gai)))\b.{0,50}\b(bao nhieu|may (tien|tram|chuc))\b|\b(mot gio|mot luot|ve thuyen|ve cap treo|cap treo .{0,25}ve|ve .{0,20}tham quan|bao nhieu mot nguoi|cay so|km|ve pha|tour .{0,30}gia(?! dinh)|ve vao|gia ve|ve tham quan|mot chuyen|1 chuyen|(tho|chu xuong|nguoi ta) thu (phi )?bao nhieu|mot dem|1 dem|mot ngay|1 ngay|khu hoi|mot ve|(1|mot) chieu|bao nhieu (tien )?ve$|ve bao nhieu( tien)?$)\b|^(?!.*\b(tong|ca chuyen|chi phi|an uong|tien an)\b).*\bgia (phong|khach san|homestay|resort)\b|^(?!.*\b(tong|ca chuyen|chi phi|ngan sach|an o|an uong|tien an|khach san|phong|\d+ ngay)\b).*\bve may bay\b/],
    /* "đi dạo nửa đêm có sao không", "ban đêm có an toàn không": hỏi an toàn */
    ["chatchem", /\b(ban dem|nua dem|dem khuya|toi khuya|di mot minh)\b.{0,20}\b(co sao khong|co an toan khong|an toan khong|nguy hiem khong)\b/, /\b(cap cuu|bi dau|dau bung|sot)\b/],
    /* "đi từ Sài Gòn ra Hà Nội mùa nào để tránh mưa": hỏi mùa, đi chỉ là hoàn cảnh */
    ["mua", /\b(thang nao|thang may|mua nao)\b.{0,12}\b(tranh (duoc )?(mua|bao)|it mua|do mua|bien em)\b/, /\b(mang|mac|bao nhieu|gia|bang gi|xe gi)\b/],
    /* "ăn gì để chống say sóng": hỏi cách phòng say, không phải hỏi món (hỏi mua thuốc say xe vẫn là khẩn cấp, y tế) */
    ["mang", /\b(chong|khong|khoi|do|tranh|bot) (bi )?say (xe|song|tau)\b/, /\b(thuoc|di bang gi|di xe gi|di duong nao)\b/],
    /* "mất đồ đạc thì kêu ai", "cái ví rơi xuống vực": khẩn cấp, không phải hỏi đồ mang theo */
    ["khancap", /\bmat (het )?(do dac|hanh ly|vali|va li)\b(?! (khong|ko|k|tien|phi)\b)|\bcai (vi|bop) (bi )?roi\b/],
    /* "vạch lịch trình đi thế nào": lịch trình, không phải đường đi */
    ["lichtrinh", /\b(vach|len|lap|xep) (giup |ho )?(lich trinh|lo trinh)\b/, /\b(gia|bao nhieu|may gio|may tieng|thang nao|thang may|mua nao|(da|de|dang|khi|vua) (vach|len|lap|xep) (lich trinh|lo trinh))\b/],
    /* "nên đặt nhà nghỉ khu nào cho đỡ bị hét giá", "đặt phòng khách sạn khu vực nào tiện" */
    ["odau", /\b(dat|thue|chon) (phong )?(nha nghi|khach san|homestay|resort|phong) (o )?khu (vuc )?nao\b/],
    /* "đồ đạc nhiều nên cần tìm homestay nào": hỏi chỗ ngủ, đồ đạc là hoàn cảnh */
    ["odau", /^(can |muon |dang )?tim (homestay|khach san|resort|nha nghi)\b/, /\b(duong|an gi|mon gi|quan nao)\b/],
    ["odau", /\bcan tim (homestay|khach san|resort|nha nghi)\b/],
    ["odau", /\b(mua|dat|thue) phong (resort|khach san|homestay)\b.*\bkhu nao\b/],
    /* "mua quà gì biếu": đặc sản làm quà */
    ["angi", /\bmua (dac san |do )?(gi )?(ve )?(lam )?qua (gi|bieu)\b|\bqua gi (bieu|mang ve)\b/, /\b(gia|bao nhieu|chat chem)\b/],
    ["mang", /\ban mac .{0,25}(the nao|sao|kieu gi|gi)\b/],
    ["mang", /\b(mac trang phuc|mang (them )?thuoc(?! say)|mang gi|mang theo|chuan bi gi|chuan bi nhung gi|can chuan bi|chuan bi (do|quan ao) .{0,30} gi|do dac|hanh ly|soan do|mac gi|mac quan ao .{0,12}(gi|nao|sao)|mac do gi|mac (vay|dam|ao) gi(?!.*\b(mon|an) gi\b)|mang giay|mang dep|giay gi|mac mau gi|mac do mau|mau gi len hinh|vali|va li|tui ngu|kem chong nang|mang chan|mang ao mua|mang mu|ao mua loai|mang do|can mang|doi non|doi mu|ao phao|chay nang|mang quan ao|mang ao|quan (cai )?gi len nguoi|trang phuc (gi|nao|sao|the nao)|hanh trang|mac (sao|the nao))\b/, /\b(that lac|bi mat|lam qua)\b/],
    /* "ăn hải sản quán nào không bị chặt chém": hỏi quán, chặt chém chỉ là điều kiện chọn */
    ["angi", /\b(an gi|mon gi|quan( [a-z]+){0,5} nao)\b.*\b(khong|ko|k|do|khoi|tranh) (bi |so |lo )*(chat chem|chem|lua|hot gia)|\bchat chem\b.*\bnen (vao|an|ghe|chon) .{0,20}quan .{0,20}nao\b/],
    /* "ăn ghẹ chỗ nào tươi ngon mà không bị cân thiếu": hỏi quán */
    ["angi", /\ban .{0,25}\b(cho|quan|hang) nao (tuoi |re )?(ngon|tuoi|re)\b/, /\b(ngu|khach san|homestay|an toan)\b/],
    /* "thuê xe máy đi ăn quán nào ngon": hỏi quán, xe chỉ là cách đi */
    ["angi", /\bdi an (o )?quan nao\b/],
    /* bị móc túi mất giấy tờ, cần báo công an: khẩn cấp, xét trước chặt chém */
    ["khancap", /\bmoc tui\b.*\b(mat (het |sach |luon )?(ca )?(giay to|vi|bop|dien thoai|can cuoc|cccd)|cong an|(keu|goi|bao) (ai|dau|cho ai))\b/, /\b(so|co hay|co bi|hay bi|de bi|phong|tranh)( [a-z]+)? (bi )?moc tui\b|\bhay moc tui\b/],
    /* chặt chém, an toàn: xét trước đi lại, khẩn cấp ("thuê xe sợ bị giữ giấy tờ", "sợ bị móc túi") */
    ["chatchem", /\b(chem gia|bi chem|co bi chem|chat gia|noi thach|doi gia|nang gia|gia tren troi|lua khach|taxi du|giu giay to|doi tien|doi them tien|ep buoc|thu phi vo ly|thu qua gia|tinh gia cao|tinh gia ngay le|bao gia mot dang|moc tui|deo bam|cheo keo|can dieu|thuc te khac|ban hang rong|co moi|voi vinh (them|tien|khach)|tinh them phi|khong niem yet|can thieu|bi di vong|chay vong veo|(tinh|bao|het) gia ao(?! (dai|mua|khoac|am|quan))|giu coc|bat den (tien|loi|oan|vo ly)|giu (cccd|can cuoc|ho chieu)|(taxi|grab|xe om|quan|tour|cho) .{0,20}co lua (khong|ko)|dang tin (khong|ko)|gia cat co|chem dep)\b/],
    /* "hay bị lừa đảo ở đâu", "khu nào hay bị chặt chém", "an toàn khi đi Phú Quốc" */
    ["chatchem", /\bbi (lua dao|lua|chat chem|chem) (nhieu )?(o dau|cho nao|khu nao)\b|\b(khu|cho) nao (hay |de |thuong )?bi (chat chem|chem|lua)\b/],
    /* "chỗ nào ngủ ngon", "đi khám bệnh ở đâu" */
    ["khancap", /\b(di |cho |noi )kham benh\b|\bkham benh o dau\b/],
    ["odau", /\b(cho|khu) nao (de )?ngu\b/],
    ["chatchem", /\ban toan khi (di|den|toi|du lich)\b/, /\b(bang|xe|duong|tau|hang|cho|khu|mang) (gi|nao)\b/],
    /* "từ bến xe đi các vườn hoa bắt xe gì", "xe buýt nội thành bắt ở đâu": đi trong vùng */
    ["dilai", /\btu ben xe .{0,15}\bdi (cac|may) (?!(tinh|huyen)\b)|\bxe buyt noi thanh\b|\bdi (chuyen|lai) (trong )?noi thanh\b/, /\b(bao xa|may km|may tieng|bao nhieu)\b/],
    /* "từ sân bay về trung tâm bắt xe gì": đi trong vùng */
    ["dilai", /\b(san bay|ben xe)\b.{0,30}\bve (thang )?(trung tam|thi tran)\b|\btu san bay (vao|ra|len|den|toi) (thang )?trung tam\b|\btu ben xe .{0,25}\b(ve|len|ra|vao|qua) (thang )?pho co\b|\btu (ben xe|ga|nha ga|ga tau|san bay) .{0,25}\b(ve|len|ra|vao|qua|den|toi) (thang )?(resort|khach san|homestay)\b(?! nao)/, /\b(bao xa|may km|bao nhieu|gia|noi bai)\b/],
    /* "đi từ cầu Rồng ra Ngũ Hành Sơn thuê xe máy ở đâu" */
    ["dilai", /\bthue xe (may |dap |dien |tu lai )?(o dau|cho nao)\b/, /\b(chat chem|lua|gia|bao nhieu|thu tuc|cong an)\b/],
    /* "đứng ở bến xe muốn ra hồ thì bắt xe ôm nào": đi trong vùng */
    ["dilai", /\bbat (con )?xe om\b/, /\b(chat chem|bi chem|lua|gia|bao nhieu)\b/],
    /* "đi từ Hà Nội mất mấy tiếng", "bắt xe ở bến nào": đi đến, dù câu có nhắc khách sạn */
    ["diden", /^tu ([a-z ]{2,25} )?(ve|len|xuong|ra|vao|den) (the nao|kieu gi|bang cach nao)$/, /\btrung tam\b/],
    ["diden", /\bdi tu .{0,30}\bmat (may|bao nhieu) (tieng|gio)\b|\b(bat|don) (xe|tau|pha) o ben nao\b/, /\btrung tam\b/],
    /* "đi bộ quanh Tràng An mất bao lâu": đi trong vùng */
    ["dilai", /\bdi bo (quanh|vong quanh|trong)\b.{0,30}\b(bao lau|may tieng|bao xa|may km)\b/],
    /* "thuê xe máy ở bến xe đi lại thế nào": bến xe chỉ là chỗ thuê */
    ["dilai", /\bthue xe (may|dap|dien)\b.{0,25}\bdi lai\b/, /\b(gia|bao nhieu|chat chem)\b/],
    /* đi lại tại chỗ, cụm rõ: xét trước khẩn cấp ("thuê xe cần bằng lái không, công an hay bắt không") và trước đi đến ("xe buýt ra sân bay") */
    ["dilai", /^o (?:[a-z ]{1,30} )?di [a-z ]{2,40}\b(bang gi|bang xe|bang thuyen)\b/, /\b(tu|di (sai gon|sg|hcm|tp hcm|tphcm|ha noi|da nang|hue|vung tau|da lat|nha trang|phu quoc|sa pa|sapa|hoi an|ha long|con dao|mien tay))\b/],
    /* "từ trung tâm ra bãi biển bằng gì": đi trong vùng; "từ trung tâm Hà Nội đến Sa Pa" (tên tỉnh, khu đã bị bỏ, sau "đến" không còn nơi) là đi đến */
    ["dilai", /\btu trung tam\b.*\b(ra|den|toi|qua|sang|vao|len|xuong) (?!(mat|bang|bao|het|di|the|nhu|xe|co|la|thi|nhanh)\b)[a-z]/, /\b(bao xa|may km|bao nhieu km|bao nhieu cay)\b/],
    ["dilai", /\b(bang lai|gplx|giay phep lai xe|thue o to|thue oto|tu lai|ra san bay|co grab|grab chua|di lai bang gi|xich lo|xanh sm|metro|thue xe dap|di lai tren|di lai trong|qua ben kia|sang ben kia|cuoc bo|vay (cai )?xe gi)\b|\btu san bay .{0,25}ve (cai |khu )?(resort|khach san|homestay)\b/],
    /* "di chuyển thế nào ở Phú Quốc": tên nơi đã bị bỏ, còn "ở" là hỏi đi lại tại chỗ */
    ["dilai", /\bdi chuyen (the nao|sao|ra sao|kieu gi|bang gi) (o|trong|quanh|tren)\b/, /\b(tu|den|toi|ra|len|ve|xuong)\b/],
    /* "thuê thuyền một giờ bao nhiêu tiền" là hỏi giá thuyền */
    ["dilai", /\b(thue cano|thue ca no|thue thuyen)\b/, /\b(bao nhieu|gia sao|gia bao)\b/],
    ["khancap", /\b(khan cap|cap cuu|cong an|benh vien|duong day nong|so dien thoai|mat do|mat vi|mat giay to|mat (the )?(can cuoc|cccd)|bi trom|tram y te|co so y te|y te gan|cuu ho|tai nan|bi thuong|te xe|nga xe|ngo doc|cho can|phong dai|tiem phong|tre lac|bi lac|mat ho chieu|mat dien thoai|mat dt|mat the|mat balo|mat may anh|(vi tien|cai vi|bop|giay to|dien thoai|balo|hanh ly|vali) (de|bo) quen|(de|bo) quen (vi|bop|giay to|dien thoai|balo|hanh ly|vali)(?! o nha)|(khi|bi) lac (o|trong|nhau)|di lac .{0,30}(goi ai|keu ai|lam sao)|mat tui|that lac|bi ngat|ngat xiu|say nang|chuot rut|lat thuyen|duoi nuoc|roi xuong nuoc|dau rang|nha khoa|goi 115|ran can|bi ran|om nang|kham o dau|gap bao(?! (bien|lu|khong|ko|k)\b)|mat bop|lac duong|bi sot|thuoc say xe|mua thuoc|hieu thuoc|nha thuoc|trinh bao|cuop giat|bi cuop|thuoc (nao|gi) (tri|chua)|thung lop|(hong|hu) doc duong|goi ai cuu|moc sach|bi moc vi|trat (chan|khop|co chan)|bong gan|gay (tay|chan|xuong)|sot cao|kho tho|dot quy|bi om|om dau|gap nan|keu cuu|so cuu|nga khuyu|xay xam|kham chua benh)\b/],
    /* hỏi chỗ ăn, chỗ mua đặc sản: "cao lầu ăn ở đâu", "bánh tráng mua ở đâu" không phải hỏi chỗ ngủ */
    ["angi", /\b(an o dau|ban o dau|mua o dau|an dau ngon|con ban khong|cho nao chuan vi)\b|(^| )an (?!choi)[a-z ]{1,25} o dau\b/, /\b(ve|sim|the|an toan)\b/],
    /* hỏi chỗ ngủ, cụm rõ: xét trước đi đến, đi lại ("ở khu nào đi bộ ra chợ đêm tiện") */
    ["didau", /\b(co met khong|co buon khong|lam gi cho vui|nghe o dau|ngam hoang hon|ngam binh minh)\b|\bdi choi .{0,25}o dau dep\b/, /\b(khach san|homestay|resort|ngu)\b/],
    ["odau", /\b(khach san|homestay|resort|villa) nao\b/, /\b(an gi|quan nao|mon gi|gan (khach san|homestay|resort) nao)\b/],
    ["odau", /\b(cho ngu nao|o khu nao|nen ngu|ngu trong|ngu gan|cho nghi|nghi qua dem|nghi chang|o dau tien|o dau gan|hostel|glamping|villa|nen o|chon khu nao|khach san gan|ngu khu)\b|(^| )o (khu|pho|ban|gan) .{2,30} hay (o |gan |khu |trung tam)/, /\b(an|uong|nhau|choi|chup|ngam|tam|mua|check in)\b.{0,25} o (khu|pho|ban|gan) /],
    /* "giá vé chuẩn là bao nhiêu để không bị lừa": hỏi giá, không bị lừa chỉ là mục đích */
    ["chatchem", /\b(chat chem|lua dao|bi lua|cam bay|hét gia|het gia|co an toan khong|an toan khong)\b/, /\bgia .{0,40}\bbao nhieu .{0,10}de (khong|khoi|tranh) bi (lua|chem|chat chem)\b|\bbao nhieu\b.{0,30}\b(keo|khoi|de (khong|khoi|tranh)) .{0,15}bi (lua|chem|chat chem|het gia|ho)\b/],
    /* cả vế chỉ hỏi một điều là tháng nào ("tháng nào biển êm để mua vé tàu ra đảo"): tàu, vé chỉ là hoàn cảnh */
    ["mua", /\b(thang nao|thang may|mua nao)\b/, /\b(gi|bao lau|bao xa|may tieng|may gio|may ngay|dau|bao nhieu|the nao|sao|khu nao|quan nao|xe nao|tau nao|cho nao)\b/],
    /* "gần bến xe có đặc sản gì ăn sáng", "thèm cái gì nóng hổi": hỏi món */
    ["angi", /\bco quan (?!(tro|net|karaoke)\b)(?:(?!\b(khach san|homestay|resort)\b)[a-z ]){2,50} nao\b|\bco (dac san|mon|do an|quan an) (gi|nao)\b|\bthem (cai |mon |do )?gi (nong|cay|ngot|man|la)\b/, /\b(gia|bao nhieu|chat chem|mang|bi (dau|ngo doc))\b/],
    /* "tìm quán nước ép ở trung tâm": hỏi quán */
    ["angi", /\btim quan\b(?! (tro|net|karaoke|li|ly)\b)/, /\b(gia|bao nhieu|khach san|homestay|chat chem|xe gi|bang gi)\b/],
    /* đang đói, hỏi vòng: "xuống sân bay nửa đêm đói hoa mắt thì đi đâu" */
    ["angi", /\b(doi (bung|meo|hoa mat|la nguoi|ra ruot|ra hong|run nguoi|xiu)|bung doi|nhet bung|bung reo|reo bung|gam nham)\b/, /\b(ngat|xiu|thue|taxi|grab|ve|bang gi|may tieng|bao xa|mang|khach san|homestay|ngu)\b/],
    /* "xuống bến 4h sáng quanh đó có quán phở nào mở không", "nước mắm mang về làm quà mua hãng nào" */
    ["angi", /\bquan (pho|bun|com|chao|mi|lau|nuong|hu tieu|banh [a-z]+) nao\b|\blam qua\b.{0,20}\b(hang|loai|mon|tiem|thu) nao\b/, /\b(bao nhieu|gia|chat chem)\b/],
    /* "tối muộn rồi còn cách nào qua Bến Tre" */
    ["diden", /\bcon cach nao .{0,12}\b(ra|qua|len|toi|den|ve|vao|xuong)\b/, /\btrung tam\b/],
    ["hub", /\b(co san bay|san bay nao|san bay gan|co ga tau|co ga|ga tau nao|ga nao gan)\b/],
    /* "ở Đà Lạt bao lâu thì chơi hết các điểm": hỏi số ngày */
    ["lichtrinh", /\bbao lau (thi |la )?(choi|di|tham quan) het\b/],
    ["diden", /\b(may tieng|di tau|bao nhieu (cay so|cay|km)|cay so|bao xa|deo doc|duong co deo|bay thang(?! canh)|noi chuyen|di bang gi|bang gi|may bay|xe khach|tau hoa|tau hoả|tau lua|ve xe|ve may bay|ve tau(?! (di )?tham quan)|san bay|ben xe|nha ga|ga tau|tu ha noi|tu sai gon|tu hcm|tu tp hcm|tu tphcm|tu da nang|di den|toi bang|mat bao lau|bao lau|het bao nhieu (phut|tieng|gio)|bat xe (tuyen|khach|o dau)|xe giuong nam|di tu|duong di|cach di|bang cach nao|di the nao|tau cao toc|ca no|ra dao|duong len|duong ra|duong vao)\b/],
    /* "từ hà nội về đà nẵng đi xe gì", "đi xe gì lên mộc châu" (tên nơi đã bị bỏ trước khi so) */
    ["diden", /\b(tu|len|ve|xuong|den|toi|vao|ra)\b.*\b(di|bat) xe gi\b|\b(di|bat) xe gi (tu|len|ve|xuong|den|toi|vao|ra)\b|\b(di|bat) xe nao (len|xuong|den|toi|vao|ra|ve)\b|\bdi chuyen (ve|len|xuong|den|toi)$|\bdi chuyen (the nao|sao|kieu gi) tu\b|\b(bat|bang) xe gi\b|\bbat xe nao\b(?! (di (cac|may)|ra|qua|sang|trong|quanh)\b)|\b(cung )?duong nao .{0,15}(nhanh|ngan|do|de)\b/, /\bdi lai\b|\b(thue|trong|trung tam|quanh|tren dao|noi thanh)\b/],
    ["dilai", /\b(thue xe|xe may|taxi|grab|di lai|xe buyt|xe dien|di bo|di chuyen giua|di chuyen trong|xe om)\b/],
    ["angi", /\b(an gi|an vat|an chay|mon chay|do chay|quan chay|mon|quan an|quan nao|quan (binh dan|nhau)|quan( (?!(mua|thang|luc|khi|gio|duong|huyen|tinh|dao|cho|khu|diem|noi|khach|homestay|bai|canh|co|ao)\b)[a-z]+){1,3} nao|quan ngon|dac san|an sang|an toi|nha hang|an uong|ngon)\b/, /\btham quan\b|^(?!.*\b(quan|an gi|mon (gi|nao))\b).*\bgia ve\b/],
    /* "chụp ảnh ở đâu đẹp", "chỗ đẹp ở X": hỏi chỗ chơi, không phải chỗ ngủ (lộ ra khi đo mô hình ý định 23/12) */
    ["didau", /\b(chup (anh|hinh) (o dau|dep)|o dau dep .{0,15}chup (anh|hinh)|(ra|ghe) dau (de )?(choi|dao|ngam|hong)|cho nao dep|cho dep|canh dep|song ao o dau|check in o dau|choi o dau|cho nao (di )?choi|ghe dau(?! (truoc|an|ngu|nghi|mua))|di dao (bo )?(bien|pho|ho) .{0,15}o dau|con cho nao|con dau|choi (o )?khu nao|may (cai )?hang dong|cho nao .{0,15}(kham pha|hong gio)|tham quan (nhung |cac )?(dia danh|dia diem) nao|ngoi chua|(la|vieng|tham) chua nao|diem tham quan)\b/],
    /* "xem múa rối nước ở đâu", "có chỗ nào mát mẻ cho tụi nhỏ chạy nhảy" */
    ["didau", /\bxem (mua(?! (ve|do|qua|dac|sim|xe|hang)\b)|hat|dien|trinh dien|bieu dien|don ca|nhac|le hoi|lam)\b.{0,30}\bo dau\b|\b(co|con) lang (nghe|gom|lua|tranh|det|ren|non|chai|co|may|moc|duc)\b.{0,60}\bnao\b|\blang nghe\b.{0,40}\b(ghe|den|toi) (cho|nha) nao (vua )?(xem|coi)\b|\bco (cai )?cho nao\b.{0,30}\b(chay nhay|vui choi|de ghe|dao choi)\b/, /\b(ngu|thue phong|dat phong|an|hai san|mua lua)\b/],
    /* "chợ đêm Đà Lạt ở đâu": hỏi vị trí chỗ chơi */
    ["didau", /\b(cho dem|pho di bo)\b.{0,15}\bo dau\b/, /\b(khach san|homestay|resort|nha nghi|ngu|an)\b/],
    ["odau", /\b(o dau|khach san|homestay|dat phong|thue phong|phong o|nha nghi|cho o|ngu o|ngu dau|luu tru)\b/],
    ["mua", /\b(hay gap bao|gap bao bien|mua nuoc|vao luc nao|no ro|no luc nao|thoi diem|mua hoa|no khi nao|mua mua|may thang|it mua|mua nhieu|thu hoach|mua nao|thang nao|thang may|thoi tiet|lanh khong|nong khong|thang \d+|mua dep|khi nao dep|luc nao dep|di luc nao|di khi nao)\b/],
    ["lichtrinh", /\b(lo trinh|plan|hanh trinh|lich trinh|may ngay|ngay dem|\dn\dd|\d ngay|(di|ghe) dau truoc|sap xep .{2,40} ngay nao truoc|ke hoach|lichtrinh|suon thoi gian|(lich|thoi gian|diem|phai) .{0,25}sap xep (the nao|sao|kieu gi)|phai sap xep the nao)\b/, /\bgia (cong )?thue\b|\bgia .{0,20}huong dan vien\b/],
    ["didau", /\b(choi gi|co gi choi|co gi|di dau|tham quan|dia danh|diem|check in|song ao|di tich|bien|thac|nui)\b/],
    /* "ở chơi 5 ngày, chọn khu nào sát biển" */
    ["odau", /\bo choi\b.{0,40}\bchon khu nao\b/, /\b(gia|bao nhieu)\b/],
    /* "kiếm ít đồ quê về biếu mẹ", "tay lái yếu chẳng dám tự cầm vô lăng": không có từ hỏi rõ, xét sau cùng */
    ["dilai", /\btay lai (yeu|non)\b|\b(cam vo lang)\b/],
    ["angi", /\b(mua|kiem|chon|lay)\b.{0,40}\b(ve |lam qua )(bieu|tang)\b/, /\b(gia|bao nhieu|mang|goi|boc|xe|bay|lua|ao|gom|non|tranh|tho cam|khan|den long|luu niem|thu cong)\b/],
    /* "resort" đứng một mình mới là hỏi chỗ ở: "Cần Thơ Eco Resort mùa nào đẹp" là hỏi mùa của 1 địa danh */
    ["odau", /\bresort\b/]
  ];
  var MUA_RE = INTENTS.filter(function (x) { return x[0] === "mua"; }).pop()[1]; /* dòng mùa chung, nằm cuối bảng */
  /* "mưa" và "mùa" bỏ dấu đều thành "mua": xét mưa trên chữ có dấu, gõ không dấu thì cần cụm rõ nghĩa */
  /* "áo mưa", "mùa mưa", "tháng 8 mưa nhiều không", "ít mưa": hỏi đồ mang, hỏi mùa, không phải đang mưa đi đâu */
  /* "tháng mấy đi săn mây mà không bị mưa": hỏi mùa, không phải đang mưa */
  /* "nôn mửa thì", "vào mùa thì": gõ đủ dấu thì "mửa", "mùa" không phải "mưa" */
  function rainy(q, f) { if (A.marked(q)) f = A.fold(A.low(q).replace(/(^|\s)(mửa|mùa(?! mưa))(?=\s|$)/g, "$1_")) === f ? f : f.replace(/\bnon mua\b/g, "non"); return !/\b(thang may|thang nao|mua nao|thang \d+ .*co mua|mua (nay|he|dong|xuan|thu) .*co mua (khong|ko)|khong bi mua)\b/.test(f) && (/(^|\s)mưa(\s|$)/.test(A.low(q).replace(/áo mưa|mùa mưa|tháng mưa|ít mưa|(không|ko|chẳng) (bị |có )?mưa(?! gì)|mưa nhiều|mưa kéo dài|lượng mưa|có (hay )?mưa (lũ|bão)/g, "")) && !/\b(mua mua|it mua|mua nhieu)\b/.test(f) || (!A.marked(q) || /mưa/.test(A.low(q)) || !/\bkhi mua (?!(di|thi|o|nen|lam|choi)\b)/.test(f)) && /\b(troi mua|khi mua|mua thi|neu mua|gap mua)\b/.test(f)); }
  /* bỏ tên tỉnh, khu khỏi câu trước khi đoán ý: "Lai Châu" không thành "đi lại", "Bến Tre" không thành "bến xe" */
  var NAMES = null;
  function noNames(f, q) {
    if (!NAMES) {
      var L = [], add = function (n) { L.push({ f: A.fold(n), l: String(n).toLowerCase() }); };
      (typeof PROV_DATA !== "undefined" ? PROV_DATA : []).forEach(function (p) { add(p.name); });
      if (typeof SAP_NHAP !== "undefined") Object.keys(SAP_NHAP).forEach(function (k) { SAP_NHAP[k].forEach(add); });
      (typeof KHU_VUC !== "undefined" ? KHU_VUC : []).forEach(function (a) { add(a.name); });
      NAMES = L.filter(function (n) { return n.f.indexOf(" ") > 0; }).sort(function (a, b) { return b.f.length - a.f.length; });
    }
    /* gõ có dấu: chỉ bỏ tên viết đúng dấu ("hỏi ăn" không phải "Hội An") */
    var ql = q && A.marked(q) ? String(q).toLowerCase() : "";
    var g = " " + f + " ";
    /* gõ không dấu "toi nay hoi an gi": "hỏi ăn gì" / "Hội An ăn gì" đều hỏi món, giữ chữ "an" */
    if (!ql) g = g.replace(/ hoi an (?=(gi (ngon|re|cho|vay|ma|day|bay gio)|mon) )/g, " an ");
    NAMES.forEach(function (n) { if (!ql || ql.indexOf(n.l) >= 0) g = g.split(" " + n.f + " ").join(" "); });
    return g.trim();
  }
  /* Câu nhiều vế ("đà lạt lạnh nhỉ, mà ở đó thuê xe máy ở đâu", "không hỏi chi phí, chỉ hỏi lịch trình", kể hoàn cảnh dài rồi hỏi ở cuối):
     ý chính thường ở vế cuối; vế phủ định ("không hỏi X", "X biết rồi", "X không quan trọng") không phải điều cần hỏi. */
  var VE_BO = /\b((khong|ko|k|hong|hok) (hoi|can|lo|quan tam|quan trong|tinh|so)|bo qua|dep (vu|chuyen)|chang hoi|(dung|khoi|khoi can) (gioi thieu|huong dan|tu van|goi y|chi|ke|hoi|nhac|bay|bao gia|liet ke)|chang so|dung noi|biet roi|tinh ky roi|xong roi(?! gio)|da dat|dat xong|lo xong|da tra)\b|^hoi de\b/;
  /* gõ liền không dấu phẩy: "k hỏi thuê xe giá sao nha xếp giùm lộ trình", "đừng chỉ đường nữa hỏi giá", "k quan tâm giá chỉ hỏi tháng nào": chèn dấu phẩy sau vế phủ định */
  var BO_DAU = /((?:^|[\s,.])(?:không|khong|ko|k|hong|đừng|dung|khỏi|khoi)\s(?:cần\s|can\s)?(?:hỏi|hoi|quan tâm|quan tam|chỉ|chi|tư vấn|tu van|gợi ý|goi y|giới thiệu|gioi thieu|hướng dẫn|huong dan|nhắc|nhac)\s[^,;.!?]{2,90}?)\s((?:nữa|nua(?!\s(?:dem|ngay|buoi|gio))|nha(?!\s(?:trang|nghi|nghỉ|hang|xe|tho|san|rong|khach|co|ga|dan|vuon)(?:\s|$))|nhé|nhe)(?:\s(?:nha|nhé|nhe))?|(?:đâu|dau(?!\s(?:tien|nam|thang|mam|hu|xanh|tu|bung|dau|tay)(?:\s|$)))(?:\s(?:nha|nhé|nhe))?)\s+(?=\S+\s+\S+\s+\S+)/i;
  var BO_CHI = /((?:^|[\s,.])(?:không|khong|ko|k|đừng|dung|bỏ qua|bo qua)\s[^,;.!?]{2,90}?)\s((?:mà\s|ma\s)?(?:chỉ|chi)\s(?:hỏi|hoi|cần hỏi|can hoi|cần biết|can biet|muốn hỏi|muon hoi|muốn biết|muon biet)\s)/i;
  function chamPhay(q) {
    var m = q.match(BO_DAU);
    if (m && /(?:đâu|dau)/i.test(m[2]) && /(^|\s)(ở|o|đi|di|chỗ|cho|ăn|an|ghé|ghe|nằm|nam|về|ve|tới|toi|đến|den|ra|chơi|choi)$/i.test(m[1])) m = null;
    if (m) q = q.slice(0, m.index) + m[1] + ", " + q.slice(m.index + m[0].length);
    return q.replace(BO_CHI, "$1, $2");
  }
  function cacVe(q) { return chamPhay(String(q)).replace(/(^|\s)tp\.(?=\S)/gi, "$1TP ").split(/[,;.!?…]+|\s(?:nhưng|nhung)\s/i).map(function (s) { return s.trim(); }).filter(function (s) { return A.fold(s).split(" ").length >= 2; }); }
  /* vế có từ hỏi */
  var HOI = /\b(gi|dau|nao|sao|bao nhieu|khong|ko|chua|may|the nao|lam sao|bao lau|ha|hong|a)\s*$|\b(gi|dau|nao|bao nhieu|the nao|lam sao|bao lau|thang may|may (tieng|gio)|hay la)\b/;
  /* từ nối báo ý chính nằm ở vế sau: "đi xe nào vậy, tới nơi rồi thì chơi ở đâu" */
  var NOI = /^(ma|voi lai|cho hoi|cho minh hoi|(thoi )?chot (lai )?(cho )?hoi|thoi cho hoi|(san |nhan )?tien hoi|toi noi|den noi|(ra|len|den|toi|vao|xuong|ve|o|tren) (do|day|toi noi|dao)|xuong san bay)\b/;
  /* Kể dài rồi mới hỏi: vế cuối mở đầu bằng "rồi không biết", "xong rồi", "sẵn tiện hỏi luôn", "rốt cuộc", "mà"... là điều cần hỏi */
  var NOI_CUOI = /^(roi|xong roi|voi lai|san (tien|hoi)|rot cuoc|tinh ra|ma)\b/;
  function gonDuoi(f) { return f.replace(/( (vay|the|nhi|ha|ta|a|bui ?trip))+$/, ""); }
  /* phần đáng hỏi của câu: vế cuối (câu kể dài) hoặc câu đã bỏ vế phủ định; không tách được thì cả câu */
  /* đang có người đau, tai nạn thì đọc cả câu, không cắt mất phần kể (thẻ khẩn cấp quan trọng hơn) */
  var DANG_NGUY = /\b(dang|vua|moi|be|con|vo|chong|me|bo|ba|ong|minh|em|ban) .{0,15}bi (ngo doc|trung thuc|sot|tai nan|te xe|nga|thuong|gay|ran can|ngat|co giat|say nang|duoi nuoc)\b/;
  /* "không hiểu sao cứ gợi ý khách sạn, tôi chỉ cần biết từ Nha Trang bắt xe gì ra Phú Yên": người hỏi tự nói rõ vế cần hỏi */
  var CHI_HOI = /(^|\s)(chỉ|chi) (cần |can |muốn |muon )?(hỏi|hoi|biết|biet)(\s+(là|la|thôi|thoi))?\s+|(^|\s)(tóm lại|tom lai|rốt cuộc|rot cuoc|hỏi rõ|hoi ro)(\s+(là|la|thì|thi))?\s+/i;
  function trongTam(q) {
    var V = cacVe(q); if (V.length < 2 || DANG_NGUY.test(A.fold(q))) return q;
    for (var i = V.length - 1; i > 0; i--) {
      var m = V[i].match(CHI_HOI); if (!m || /\b(khong|ko|k)$/.test(A.fold(V[i].slice(0, m.index)))) continue;
      var t = [V[i].slice(m.index + m[0].length)].concat(V.slice(i + 1)).join(", ");
      if (motVe(t) || A.wantCua(t).indexOf("price") >= 0) return t;
      break;
    }
    var c = V[V.length - 1], fc = gonDuoi(A.fold(c));
    if (A.fold(q).split(" ").length >= 25 && NOI_CUOI.test(fc) && HOI.test(fc) && (motVe(c) || A.wantCua(c).indexOf("price") >= 0)) return c;
    var song = V.filter(function (v) { return !VE_BO.test(A.fold(v)); });
    return song.length && song.length < V.length ? song.join(", ") : q;
  }
  A.cacVe = cacVe; A.VE_BO = VE_BO; A.trongTam = trongTam;
  /* câu hỏi cuối của đoạn kể dài nhiều câu; không có thì rỗng */
  function cauCuoi(q) {
    var C = String(q).split(/[.!?…]+\s+/).map(function (s) { return s.trim(); }).filter(Boolean), c = C[C.length - 1];
    return C.length > 1 && A.fold(q).split(" ").length >= 25 && HOI.test(A.fold(c)) ? c : "";
  }
  /* vế cuối của câu kể dài (từ 25 chữ), chỉ khi tự nó là câu hỏi và ra ý; không có thì rỗng */
  function veCuoi(q) {
    var V = cacVe(q), f = A.fold(q); if (V.length < 2 || f.split(" ").length < 25 || DANG_NGUY.test(f)) return "";
    var c = V[V.length - 1], fc = gonDuoi(A.fold(c)); if (VE_BO.test(fc) || !(HOI.test(fc) || /\bnen (chon|dat|o)\b.* hay /.test(fc))) return "";
    /* có vế nào là chuyện khẩn cấp thì không bỏ phần kể ("vừa té xe chảy máu, ..., quanh đây có quán nào bán bông băng") */
    if (V.some(function (v) { return motVe(v) === "khancap"; })) return "";
    var y = motVe(c);
    return y && y !== "so_sanh" && y !== "mua_mua" ? c : "";
  }
  A.intentOf = function (q0) {
    var q = trongTam(q0);
    /* kể hoàn cảnh dài rồi mới hỏi: câu cuối có từ hỏi và ra ý thì lấy câu cuối */
    var cc = cauCuoi(q);
    if (cc) { var yc = A.intentOf(cc); if (yc) return yc; }
    var V = cacVe(q);
    /* kể từ 25 chữ trở lên, vế cuối có từ hỏi và tự nó ra ý: vế cuối là điều cần hỏi ("..., ở Quảng Trị có làng nghề hay điểm tham quan nào hay") */
    var vc = veCuoi(q);
    if (vc) return motVe(vc);
    if (V.length > 1) {
      var song = V.filter(function (v) { return !VE_BO.test(A.fold(v)); });
      /* "xin lịch trình 2 ngày, với lại vé vào phố cổ bao nhiêu": vế cuối hỏi giá 1 thứ, không có ý nhưng có trường giá */
      var cuoi = song[song.length - 1] || "";
      if (NOI.test(A.fold(cuoi)) && HOI.test(A.fold(cuoi)) && !motVe(cuoi) && A.wantOf(cuoi).indexOf("price") >= 0) return "";
      /* nhiều vế cùng là câu hỏi ("ăn gì, chơi ở đâu"): giữ cách cũ, ý đứng trước, chỉ bỏ vế phủ định */
      var hoi = song.filter(function (v) { return HOI.test(A.fold(v)) && motVe(v); });
      if (hoi.length > 1 && NOI.test(A.fold(hoi[hoi.length - 1]))) return motVe(hoi[hoi.length - 1]);
      /* "Quảng Bình giờ nhập chung với tỉnh nào, dưới Phong Nha có chỗ nào chụp ảnh đẹp": tỉnh mới chỉ là câu mở đầu, vế sau mới là điều cần hỏi */
      if (hoi.length > 1 && motVe(hoi[0]) === "thuoc_tinh" && !/\bnam o dau\b/.test(A.fold(hoi[hoi.length - 1]))) return motVe(hoi[hoi.length - 1]);
      if (hoi.length > 1) return motVe(song.join(", "));
      /* "Lý Sơn giờ thuộc tỉnh nào rồi nhỉ? Tính đặt phòng khách sạn mà sợ hết chỗ": vế cuối chỉ kể dự định, câu hỏi nằm ở vế trước */
      if (hoi.length === 1 && hoi[0] !== cuoi && /^(tinh(?! (ra|luon|ca|them|gop))|dinh|dang (tinh|dinh))\b/.test(A.fold(cuoi)) && !HOI.test(A.fold(cuoi))) return motVe(hoi[0]);
      /* "một tô bún tốn bao nhiêu tiền vậy, hỏi trước để biết đường rút tiền mặt mang theo": vế cuối chỉ nói lý do hỏi */
      if (hoi.length === 1 && hoi[0] !== cuoi && /^(hoi (truoc|cho|de)|de (biet|con|minh|toi|tui|em|t)|chu (ko|k|khong|ngan|nay|gio)|dat qua|so |ngan |cho (biet|do))\b/.test(A.fold(cuoi)) && !HOI.test(A.fold(cuoi))) return motVe(hoi[0]);
      /* "biển Mũi Né có thác hay hang động gì không, nghe nói khách sạn ở đó chặt chém lắm": vế cuối chỉ là lời đồn, lời lo, không có từ hỏi */
      if (hoi.length === 1 && hoi[0] !== cuoi && hoi[0] === song[song.length - 2] && /^(nghe (noi|don|bao|dau)|thay (bao|noi|don)|so bi|chi so)\b/.test(A.fold(cuoi)) && !HOI.test(A.fold(cuoi))) return motVe(hoi[0]);
      for (var j = song.length - 1; j >= 0; j--) {
        var y = motVe(song[j]);
        /* "tháng mấy đỡ mưa, cảnh đẹp nhất": vế tả cảnh không có từ hỏi thì nhường vế hỏi */
        if (y === "didau" && hoi.length === 1 && !HOI.test(A.fold(song[j]))) return motVe(hoi[0]);
        /* "An Giang mưa gió bão bùng, vé phà qua cù lao bao nhiêu": vế cuối hỏi giá 1 thứ, vế trước chỉ than trời, than chặt chém */
        if (/^(mua|mua_mua|chatchem|ngoai_mien)$/.test(y) && j < song.length - 1 && !hoi.length && HOI.test(A.fold(cuoi)) && A.wantCua(cuoi).indexOf("price") >= 0) return "";
        if (y) return y;
      }
    }
    return motVe(q);
  };
  var GIU_THI = ["khancap", "ngoai_mien", "mua_mua"], GIU_SAU = ["so_sanh", "mua_mua", "ngoai_mien", "chiphi"];
  var KE_XE = /^(dilai|diden|didau|angi|odau)$/, KE_SAU = /^(mua|odau|angi|didau|lichtrinh|thuoc_tinh|khancap|mang|chatchem|dilai|diden)$/;
  function motVe(q) {
    /* "hải phòng bị nhập vào tỉnh khác chưa mà đòi hỏi mùa nào đẹp": điều cần hỏi ở sau chữ "mà" */
    var mm = String(q).match(/\s(chưa|chua|rồi|roi|không|khong|hả|ha|nào|nao|đâu|dau)\s+(mà|ma)\s+(.+)$/i);
    /* "Sa Pa giờ thuộc tỉnh nào mà bắt xe ... mất mấy tiếng": chữ "nào", "đâu" phải thuộc chính câu hỏi tỉnh */
    if (mm && /^(nào|nao|đâu|dau)$/i.test(mm[1]) && !/\b(tinh nao|vao dau)( nua)?( dau)?$/.test(A.fold(String(q).slice(0, mm.index + mm[1].length + 1)))) mm = null;
    if (mm && /\b(nhap|gop|giai the|giai tan|xoa so|mat ten|doi ten|thuoc tinh|o tinh nao)\b/.test(A.fold(String(q).slice(0, mm.index + mm[1].length + 1))) && HOI.test(A.fold(mm[3]))) { var ym = motVe(mm[3]); if (ym) return ym; }
    /* giọng miền Nam "vô" = "vào" (trừ vô cùng, vô tư, vô lý...); "xe bus" = "xe buýt" (câu có "từ ..." thì để nhánh đi đến xét) */
    if (A.marked(q)) q = String(q).replace(/(^|\s)vô(?=\s+(?!(cùng|tư|tình|lý(?! sơn)|lí|số|vàn|ích|vị|hạn|địch|cực|duyên|can|gia|tận|đối|tội|hình|tâm|danh|nghĩa|dụng)(\s|$|[?.,!])))/gi, "$1vào");
    /* "xuống Hà Tiên đi ăn khuya thì nên đặt khách sạn đường nào": phần sau chữ "thì" cuối cùng tự nó là câu hỏi ra ý thì đó là điều cần hỏi, phần trước là hoàn cảnh */
    var mt = String(q).match(/^(.+)\s(?:thì|thi)\s+(.+)$/i);
    if (mt && A.fold(mt[1]).split(" ").length >= 4 && A.fold(mt[2]).split(" ").length >= 4 && HOI.test(A.fold(mt[2])) && !DANG_NGUY.test(A.fold(q))) { var yd = motVe(mt[1]), yt = motVe(mt[2]); if (yt && GIU_THI.indexOf(yd) < 0 && GIU_SAU.indexOf(yt) < 0 && !(yt === "diden" && /\btrung tam\b|\b(ga|san bay|ben xe)\b.*\bve\b/.test(A.fold(mt[1]))) && !(yt === "didau" && /\bdoi (bung|meo|hoa mat|la|ra|run|xiu)\b/.test(A.fold(mt[1]))) && !(yt === "odau" && (/^(bat|thue|don|mua|goi) (xe )?o\b/.test(A.fold(mt[2])) || !/\b(khach san|homestay|resort|nha nghi|cho nghi|ngu|phong|nen o|o khu|luu tru|hostel|villa)\b/.test(A.fold(mt[2])))) && !(yt === "didau" && /\blich\b/.test(A.fold(mt[2])))) return yt; }
    /* "gọi grab ra Cửa Lò mát lắm, tối ghé khu nào ăn", "lên Bắc Kạn bắt xe ôm dễ ợt cơ mà mùa nào nước hồ xanh": phần trước chữ "mà", "rồi", "xong" chỉ kể (không có từ hỏi), phần sau tự nó là câu hỏi ra ý */
    var mk = String(q).match(/^(.+?)\s(?:cơ mà|nhưng mà|mà|co ma|ma|xong|rồi|roi)\s+(.+)$/i);
    if (mk && A.fold(mk[1]).split(" ").length >= 5 && A.fold(mk[2]).split(" ").length >= 5 && !HOI.test(A.fold(mk[1])) && HOI.test(A.fold(mk[2])) && !DANG_NGUY.test(A.fold(q)) && !/\bbi (te|nga|thuong|dau|sot|ngat|gay|can)\b/.test(A.fold(mk[1]))) { var kd = motVe(mk[1]), kt = motVe(mk[2]); if (KE_XE.test(kd) && KE_SAU.test(kt)) return kt; }
    var f = noNames(A.fold(q), q); if (!/(^| )tu /.test(f)) f = f.replace(/\bxe bus\b/g, "xe buyt");
    /* thời tiết theo ngày (giữ dấu để không lẫn "mưa" với "mùa") */
    var ql = String(q).toLowerCase();
    var hoiDo = /(mặc|chuẩn bị|mang( theo| thêm)? (áo|đồ|giày|dép|ô|dù))\s(.{0,40}\s)?(gì|nào)(\s|$|[?.,!])/.test(ql); /* "tuần sau lên Sa Pa trời lạnh thì mang áo gì": hỏi đồ */
    /* "tối nay ngủ ở Mộc Châu trời lạnh, có quán lẩu nào mở khuya": trời chỉ là hoàn cảnh, hỏi quán */
    if (/(^|\s)(quán|món|tiệm)\s(.{0,20}\s)?(nào|gì)(\s|$|[?.,!])/.test(ql)) hoiDo = true;
    if (!hoiDo && !/tháng\s*\d/.test(ql) && /(hôm nay|ngày mai|(^|\s)mai\s|tuần này|tuần sau|bây giờ|lúc này|tối nay|cuối tuần này|mấy nay|dạo này|mấy hôm nay|cập nhật)/.test(ql) && /(mưa|nắng|sương mù|lạnh|rét|nóng|bão|thời tiết|trời)/.test(ql) || !/tháng\s*\d/.test(ql) && !/mùa (này|hè|đông|xuân|thu)(\s|$|[?.,!])/.test(ql) && /(có mưa|có bão|có nắng|có sương mù)\s+(không|ko)\b/.test(ql)) return "ngoai_mien";
    /* "bận đồ thế nào" (chỉ xét gõ có dấu: "bán đồ", "bản đồ" bỏ dấu cũng là "ban do") */
    if (/(^|\s)bận (đồ|quần áo|váy|áo)\s.{0,25}(thế nào|sao|kiểu gì|gì)(\s|$|[?.,!])/.test(ql)) return "mang";
    /* "vé số" (xổ số) khác "vé Sở chỉ huy", "vé sở thú" */
    if (A.marked(q) ? /(^|\s)vé số(?! lượng)(\s|$|[?.,!])/.test(ql) : /\bve so\b(?! (thu|luong|chi))/.test(f)) return "ngoai_mien";
    /* "đồng hới giờ ở đâu" (sau sáp nhập); chỉ xét gõ có dấu vì "Eo Gió", "Cần Giờ", "điện gió" ở đâu là hỏi vị trí */
    if (/(^|\s)giờ ở đâu( rồi| vậy| thế| nhỉ| hả)?[\s?.!]*$/.test(ql) && !/(cần|mấy|mở|đóng) giờ ở đâu/.test(ql)) return "thuoc_tinh";
    if (rainy(q, f) && !/\b(thuoc|so sanh|mac gi|mang gi|mac do|mac quan ao|mang giay|(di chuyen|di lai) .{0,40}(bang|the nao|kieu gi)|thue xe .{0,20}(o dau|cho nao)|taxi hay|grab hay|(cong an|benh vien|cap cuu|cuu ho) .{0,40}(o dau|nao|so may)|mua gi an|mua gi .{0,10}an (dem|khuya))\b/.test(f)) return "mua_mua";
    f = f.replace(/\bvs (?=(tre (con|em|nho|e)|be|ban (be|gai|trai)|nguoi yeu|gia dinh|vo|chong|ong ba|bo me|con (nho|gai|trai)|hoi ban)\b)/g, "voi "); /* "chơi vs trẻ con đi taxi hay xe ôm tiện hơn": đi cùng ai, không phải so sánh */
    f = f.replace(/\bvs\b(?!.*\b(hon|cai nao|ben nao|cho nao|dau dep|di dau|khac)\b)(?=(?: \S+){4,})/g, "voi"); /* "2 vợ chồng vs bé", "thác Dải Yếm vs đồi chè": "vs" là "với"; "Sa Pa vs Đà Lạt" ngắn, hoặc có "hơn", "cái nào" mới là so sánh */
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i][1].test(f) && !(INTENTS[i][2] && INTENTS[i][2].test(f))) {
      /* "phượt Hà Giang bằng xe máy mùa nào đẹp": xe máy chỉ là cách đi, câu hỏi là mùa */
      if (INTENTS[i][0] === "dilai" && !/\b(thue xe|di lai|taxi|grab|xe buyt)\b/.test(f) && MUA_RE.test(f)) return "mua";
      return INTENTS[i][0];
    }
    return "";
  }
  /* Trường người hỏi cần cho 1 địa danh: giá, giờ, mùa */
  A.noNames = noNames;
  /* ý đọc từ câu hỏi cuối thì giá, giờ, mùa cũng đọc từ câu đó ("mua vé số trúng thì đi Phú Quốc. Các điểm chụp ảnh đẹp ở đâu?" không hỏi giá vé) */
  A.wantOf = function (q) {
    var t = trongTam(q), c = cauCuoi(t);
    return A.wantCua(c && A.intentOf(c) ? c : veCuoi(t) || t);
  };
  A.wantCua = function (q) {
    var f = noNames(A.fold(q), q).replace(/\b(bang|lanh) gia\b(?! (bao (?!nhieu do)|ve|phong|tien))|\bgia (lanh|ret|buot)\b|\bvang ve\b|\b(quoc|tham) gia\b|\bgia (dinh|vi)\b|\b(cho|diem|noi|khu) .{0,30}mien phi\b|\b(mien phi )?(khong|ko|k) (mat|ton) (tien )?ve\b/g, " "), w = []; /* "băng giá", "miễn phí không mất tiền vé" không phải hỏi giá; "vườn quốc gia", "gia đình" không phải "giá" */
    /* gõ có dấu: "về" không phải "vé", "tiện" không phải "tiền", "già" không phải "giá" ("bắt xe gì về Đà Lạt", "ở khu nào tiện" không hỏi giá) */
    var fg = f;
    if (A.marked(q)) String(q).toLowerCase().split(/[\s,.?!;:]+/).forEach(function (t) {
      var ft = A.fold(t);
      if (/^(ve|tien|gia|phi)$/.test(ft) && !/^(vé|ve|tiền|tien|giá|gia|phí|phi)$/.test(t)) fg = (" " + fg + " ").replace(" " + ft + " ", " ").trim();
    });
    else {
      fg = fg.replace(/\bdi chuyen ve\b/g, " ");
      /* gõ không dấu "ve Thai Binh mua he choi dau": "về" + tên nơi ở đầu câu, không có chữ nào khác về tiền */
      if (/^ve /.test(A.fold(q)) && noNames(A.fold(q).slice(3)) !== A.fold(q).slice(3) && !/\b(ve .*\bve|gia|tien|bao nhieu|het may|may (tram|chuc|k|nghin|ngan))\b/.test(fg)) fg = fg.replace(/^ve\b/, " ");
    }
    if (/\b(gia|ve|bao nhieu(?! (km|cay|phut|tieng|gio|ngay|nguoi))|tien|phi|chi phi|may (chuc|tram) (nghin|ngan|k))\b/.test(fg) && !/\b(ve may bay|ve tau(?! (di )?tham quan)|ve xe)\b/.test(f)) w.push("price");
    if (/\b(gio|mo cua|dong cua)\b/.test(f) && !/\bmay gio bay\b/.test(f)) w.push("hours");
    if (/\b(thang may|thang nao|mua nao|khi nao|luc nao|mua dep|thoi diem)\b/.test(f) && !rainy(q, f)) w.push("season");
    return w;
  };
  /* Phương tiện và nơi đi người hỏi nêu */
  A.modeOf = function (q) {
    var f = A.fold(q);
    if (/\b(may bay|ve may bay|san bay|bay thang(?! canh))\b/.test(f)) return "bay";
    if (/\b(tau hoa|tau lua|ga tau|nha ga|ve tau(?! (di )?tham quan)|duong sat)\b/.test(f)) return "tau";
    if (/\b(xe khach|ben xe|ve xe|limousine|xe giuong nam)\b/.test(f)) return "xe";
    if (/\b(tau cao toc|ca no|ra dao)\b/.test(f) || /(^|\s)(phà|cảng)(\s|$)/.test(A.low(q))) return "thuy";
    return "";
  };
  A.fromOf = function (q) {
    var f = A.fold(q);
    if (/\btu (ha noi|hn)\b/.test(f)) return "hn";
    if (/\btu (sai gon|sg|hcm|tp hcm|tphcm|ho chi minh|thanh pho ho chi minh)\b/.test(f)) return "sg";
    if (/\btu da nang\b/.test(f)) return "dn";
    return "";
  };
  A.daysOf = function (q) {
    var f = A.fold(q), m = f.match(/\b(\d)\s*n\s*(\d)\s*d\b/) || f.match(/\b(\d)\s*ngay\s*(\d)\s*dem\b/);
    if (m) return m[1] + "N" + m[2] + "Đ";
    m = f.match(/\b(\d)\s*ngay\b/); if (m) return m[1] + "N" + Math.max(0, m[1] - 1) + "Đ";
    return "";
  };
  /* "3 triệu", "3tr", "3,5 triệu", "500k" -> số đồng */
  A.budgetOf = function (q) {
    var f = String(q || "").toLowerCase().replace(/,/g, "."), m = f.match(/(\d+(?:\.\d+)?)\s*(triệu|trieu|tr)\b/);
    if (m) return Math.round(parseFloat(m[1]) * 1e6);
    m = f.match(/(\d+)\s*k\b/); if (m) return +m[1] * 1000;
    return 0;
  };
  /* Câu hỏi tiếp nối câu trước ("thế vé trẻ em thì sao", "còn chỗ ở", "đi từ đó mất bao lâu") */
  A.followCue = function (q) {
    var l = A.low(q), f = A.fold(q);
    return /^(thế|thế còn|còn|vậy|vậy còn|thì|rồi)\s/.test(l) || /(^|\s)(đó|đấy|ở đó|từ đó|chỗ đó|nơi đó|ở đấy)(\s|$|\?)/.test(l) || /^(the|con|vay)\s/.test(f) && !A.marked(q);
  };
})(BTAI);
