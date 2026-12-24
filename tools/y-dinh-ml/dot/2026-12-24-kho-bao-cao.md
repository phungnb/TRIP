# Báo cáo đợt câu hóc búa — trợ lý BuiTrip (24/12/2026)

## Cách làm (số đo được)

- Đặt **354 câu** cố tình gài theo 10 kiểu K1–K10 (mỗi kiểu 33–39 câu), mỗi nhãn xuất hiện 15–46 lần. Tên nơi lấy từ 34 tỉnh + khu du lịch + tên tỉnh cũ; không Bình Ba/Bình Hưng, không thông tin người thật.
- Kiểm trùng bằng chuẩn hóa bỏ dấu/dấu câu với `mau-cau.json` (kể cả 18.852 câu sinh từ mẫu × 67 nơi), `cau-that.json`, `dot/*.json`, `tests/hypotheses/*.json`, `bank.csv`: **0 câu trùng**, 0 câu tự trùng.
- Chấm bằng `node cham-dot.mjs ra/dot-kho.json --sai` (quy tắc + mô hình SetFit như app; nhãn `ngoai` đúng khi trợ lý từ chối). Đối chứng công cụ: chấm bộ kiểm vòng 3 cũ được 114/130 = 87,7%, khớp QUY-TRINH.
- Không kiểu nào đúng trên 80% nên không phải đặt thêm 15 câu khó hơn cho kiểu nào.

## Kết quả tổng (số đo được)

- Đúng ý: **80/354 = 22.6%** (mục tiêu bộ tốt: dưới 70%). Sai ý: 274 câu, chi tiết từng câu trong `ra/cham-kho.txt`.

### % đúng theo kiểu

| Kiểu | Đúng/Tổng | % đúng |
|---|---|---|
| K1 Mồi từ khóa sai | 8/39 | 20.5% |
| K2 Hai ý, ý chính đứng sau | 7/36 | 19.4% |
| K3 Phủ định, loại trừ | 10/36 | 27.8% |
| K4 Hỏi vòng không từ khóa | 8/38 | 21.1% |
| K5 Gõ ẩu/viết tắt/teencode | 10/38 | 26.3% |
| K6 Kể hoàn cảnh dài, hỏi cuối | 5/33 | 15.2% |
| K7 Đồng âm khi bỏ dấu | 8/35 | 22.9% |
| K8 Tên nơi trùng từ thường | 16/33 | 48.5% |
| K9 Tỉnh cũ/sáp nhập nghi ngờ | 8/33 | 24.2% |
| K10 Ngoài phạm vi giống du lịch | 0/33 | 0.0% |

### % đúng theo nhãn

| Nhãn | Đúng/Tổng | % đúng |
|---|---|---|
| gia | 0/25 | 0.0% |
| ngoai | 0/41 | 0.0% |
| khancap | 1/15 | 6.7% |
| didau | 5/43 | 11.6% |
| mang | 2/15 | 13.3% |
| lichtrinh | 3/16 | 18.8% |
| thuoc_tinh | 7/35 | 20.0% |
| chatchem | 4/16 | 25.0% |
| dilai | 6/24 | 25.0% |
| mua | 7/22 | 31.8% |
| diden | 7/18 | 38.9% |
| angi | 9/23 | 39.1% |
| chiphi | 6/15 | 40.0% |
| odau | 23/46 | 50.0% |

## 15 cặp nhầm nhiều nhất (nhãn đúng → trợ lý trả)

- **thuoc_tinh → (trống)**: 18 câu
  - "giờ gửi thư về quảng nam thì ghi tỉnh gì cho đúng"
  - "quảng nam sáp nhập nghe nói mất tên tỉnh rồi, mình quê ở hội an, giấy tờ cũ vẫn ghi quảng nam, họ hàng ở quê cũng chưa rõ phải ghi thế nào, giờ về quê ghi địa chỉ sao cho đúng"
- **didau → odau**: 10 câu
  - "muốn cầu hôn ở đà lạt thì chỗ nào lãng mạn"
  - "chỗ nào ở huế yên tĩnh để trốn deadline vài hôm"
- **ngoai → dilai**: 10 câu
  - "sua xe may o ha giang o dau"
  - "thi bằng lái ở huế ở đâu"
- **gia → chiphi**: 9 câu
  - "thuê thuyền ở tràng an bao nhiêu tiền một chuyến"
  - "thuê xe máy ở hà giang bao nhiêu tiền một ngày"
- **ngoai → odau**: 9 câu
  - "bien so xe o da lat tra o dau"
  - "rut tien atm o sapa o dau"
- **ngoai → gia**: 6 câu
  - "thuê nhà ở đà lạt dài hạn giá sao"
  - "mở quán cà phê ở hội an cần vốn bao nhiêu"
- **didau → mua_mua**: 5 câu
  - "trời mưa thì ở huế đi đâu chơi cho đỡ chán"
  - "không mang áo mưa, trời mưa ở huế chơi gì"
- **gia → odau**: 5 câu
  - "villa ở đà lạt giá bao nhiêu một đêm"
  - "không cần view biển, phòng ở nha trang giá sao"
- **dilai → diden**: 5 câu
  - "vé máy bay đắt quá, mà ở đà nẵng thuê xe máy ở đâu"
  - "xe khách tới nha trang rồi, trong thành phố đi lại sao cho rẻ"
- **gia → diden**: 4 câu
  - "vé tàu đi huế bao nhiêu một vé ghế mềm"
  - "sợ lừa đảo tour hạ long lắm, nhưng vé tàu ra vịnh bao nhiêu"
- **mang → chiphi**: 4 câu
  - "ngân sách đi hà giang eo hẹp, mang gì chống lạnh"
  - "tổng chi phí đi sapa không lo, chỉ lo mặc gì cho ấm"
- **didau → angi**: 4 câu
  - "ăn sáng ở cần thơ ngon rồi, có gì chơi tiếp"
  - "không ăn đồ ngon nữa, nha trang có gì chơi buổi tối"
- **didau → chatchem**: 4 câu
  - "bà nội 82 tuổi chân yếu, đi tràng an ngồi thuyền lâu có mệt không"
  - "đi đà lạt một mình có buồn không"
- **khancap → odau**: 4 câu
  - "bv gan nhat o pq o dau"
  - "ca phuong o dl o dau"
- **thuoc_tinh → didau**: 4 câu
  - "yên bái biến mất rồi hả, giờ gọi là gì"
  - "tỉnh nào nuốt quảng nam vậy trời"

## Từ khóa quy tắc nghi gây nhầm

Đếm câu sai có chứa từ/cụm (số đo được); việc gán nguyên nhân cho từ khóa là suy luận từ thứ tự ưu tiên trong `app/ai/y-dinh.js`, không phải số đo trực tiếp. Lưu ý: `ngoai_mien`, `so_sanh`, `mua_mua` không nằm trong 13 ý mô hình được đè, nên câu bị kéo sang 3 ý này thì mô hình không cứu được.

- **đặc sản / ngon / quán (angi cướp mang/didau/ngoai)**: 43 câu sai chứa từ này
  - "quán bún chả ngon ở hà nội có phải đặt bàn trước không"
  - "mua đặc sản ở huế mang về làm quà có bị cấm xách tay lên máy bay không"
- **ở đâu (odau cướp didau/khancap)**: 37 câu sai chứa từ này
  - "cò mồi ở bến xe miền đông nhiều không, bắt xe đi đà lạt ở đâu"
  - "cân thiếu ở chợ đà lạt có phổ biến không, mua dâu ở đâu chuẩn"
- **villa / hostel / homestay / khách sạn (odau cướp gia)**: 23 câu sai chứa từ này
  - "ở đà nẵng nên ở khu nào có voucher khách sạn"
  - "ở sapa nên chọn khách sạn gần nhà thờ đá hay gần hồ"
- **biển (didau cướp odau/ngoai/mua)**: 18 câu sai chứa từ này
  - "cân thiếu ở chợ đà lạt có phổ biến không, mua dâu ở đâu chuẩn"
  - "sợ mất đồ khi tắm biển nha trang thì gửi ở đâu"
- **thuê xe / xe máy / taxi (dilai cướp mua/didau/chatchem/ngoai)**: 17 câu sai chứa từ này
  - "thuê xe máy ở hà giang bao nhiêu tiền một ngày"
  - "vali to đi sapa thì thuê xe máy chở nổi không"
- **bao nhiêu tiền (chiphi cướp gia)**: 13 câu sai chứa từ này
  - "thuê thuyền ở tràng an bao nhiêu tiền một chuyến"
  - "thuê xe máy ở hà giang bao nhiêu tiền một ngày"
- **bao lâu / bao xa / vé tàu / bến xe / sân bay (diden cướp lichtrinh/odau/gia/dilai)**: 12 câu sai chứa từ này
  - "cò mồi ở bến xe miền đông nhiều không, bắt xe đi đà lạt ở đâu"
  - "ở đà lạt bao lâu thì chơi hết các điểm"
- **đặt bàn / voucher / đặt...cho (ngoai_mien)**: 8 câu sai chứa từ này
  - "quán bún chả ngon ở hà nội có phải đặt bàn trước không"
  - "ở đà nẵng nên ở khu nào có voucher khách sạn"
- **trời mưa / gặp mưa / mưa thì (mua_mua)**: 8 câu sai chứa từ này
  - "trời mưa thì ở huế đi đâu chơi cho đỡ chán"
  - "mưa thì mặc gì đi đà lạt cho ấm"
- **nên chọn...hay / khác gì / so với / vs (so_sanh)**: 7 câu sai chứa từ này
  - "ở sapa nên chọn khách sạn gần nhà thờ đá hay gần hồ"
  - "ăn phở ở hà nội khác gì phở trong sài gòn"
- **mang theo / ngân sách (mang/chiphi cướp ý chính)**: 6 câu sai chứa từ này
  - "ngân sách đi hà giang eo hẹp, mang gì chống lạnh"
  - "không mang theo máy ảnh, đà lạt chỗ nào chụp ảnh đẹp bằng điện thoại"
- **bệnh viện / công an / nhà thuốc (khancap cướp odau/angi)**: 5 câu sai chứa từ này
  - "gần bệnh viện ở huế đi bộ ban đêm có an toàn không"
  - "bệnh viện ở huế tốt không, tiện hỏi luôn khách sạn gần đó"
- **có lạnh không (chặn thời tiết hôm nay)**: 3 câu sai chứa từ này
  - "nghệ an mùa đông có lạnh không"
  - "cao bằng tháng giêng có lạnh không"
- **hôm nay + giá (ngoai_mien)**: 2 câu sai chứa từ này
  - "giá vé cáp treo bà nà hôm nay bao nhiêu vậy"
  - "sáng nay mình xem tin thấy cáp treo bà nà đông nghẹt, giá vé nghe nói mới điều chỉnh, nhà mình tính mai đi sớm cho vắng, muốn hỏi giá vé cáp treo bà nà hôm nay bao nhiêu một người"
- **giờ thuộc / nhập vào...rồi / sáp nhập vào (thuoc_tinh cướp ý chính)**: 2 câu sai chứa từ này
  - "quảng nam giờ thuộc đà nẵng, đi hội an bằng gì"
  - "phú yên sáp nhập vào đắk lắk, tuy hòa ngủ đâu rẻ"
- **bằng lái (dilai cướp ngoai)**: 2 câu sai chứa từ này
  - "thi bằng lái ở huế ở đâu"
  - "đổi bằng lái quốc tế ở hà nội"

## Câu nhập nhằng (31 câu)

Người cũng không chắc nhãn; nhãn ghi trong `dot-kho.json` là nhãn chọn chính, lý do ghi cả 2 nhãn có thể.

- [K1] "mua đặc sản ở huế mang về làm quà có bị cấm xách tay lên máy bay không" — nhãn chọn: mang; mang quà về/xách tay (mang) hoặc quy định bay (diden)
- [K1] "quán cà phê view biển ở nha trang chỗ nào đẹp" — nhãn chọn: didau; hỏi chỗ đẹp ngắm biển (didau) hoặc quán (angi)
- [K2] "biển nha trang đẹp, nhưng ăn hải sản ở đâu không bị chặt chém" — nhãn chọn: chatchem; ý chính tránh chặt chém (chatchem) hoặc chỗ ăn (angi)
- [K4] "vợ bầu 5 tháng đi cáp treo bà nà có sao không" — nhãn chọn: khancap; an toàn sức khỏe bà bầu (khancap) hoặc phù hợp điểm (didau)
- [K4] "chỗ nào ở huế yên tĩnh để trốn deadline vài hôm" — nhãn chọn: didau; chỗ yên tĩnh (didau) hoặc chỗ ở (odau)
- [K4] "đi huế với bố mẹ già thì nên đi thong thả kiểu gì" — nhãn chọn: lichtrinh; nhịp lịch trình cho người già (lichtrinh) hoặc điểm đến (didau)
- [K4] "người sợ độ cao đi cầu kính ở mộc châu có ổn không" — nhãn chọn: didau; phù hợp điểm đến (didau) hoặc an toàn (khancap)
- [K4] "đi phượt hà giang cần tay lái cứng không" — nhãn chọn: diden; hỏi cách đi phượt (diden) hoặc đi lại tại chỗ (dilai)
- [K4] "ngủ lều ở đà lạt đêm có lạnh lắm không" — nhãn chọn: mang; chuẩn bị ngủ lều (mang), chỗ ngủ (odau) hoặc lạnh (mua)
- [K4] "mất ngủ vì lạ chỗ ở đà lạt thì làm sao" — nhãn chọn: odau; chỗ ở lạ (odau) hoặc sức khỏe (khancap)
- [K4] "đi cần thơ chợ nổi họp lúc mấy giờ" — nhãn chọn: didau; giờ họp chợ nổi (didau) hoặc đi lại (dilai)
- [K4] "đi đà lạt dịp lễ có đông nghẹt không" — nhãn chọn: mua; thời điểm đi (mua) hoặc trải nghiệm (didau)
- [K5] "di tau tu hn ve hue bn tien" — nhãn chọn: gia; giá vé tàu (gia) hoặc cách đi (diden)
- [K5] "di dl vs ny o dau dep" — nhãn chọn: odau; 'vs' là mồi so_sanh, ny viết tắt; chỗ ở (odau) hoặc chỗ đẹp (didau)
- [K5] "an uong o pq dat ko" — nhãn chọn: gia; hỏi mức giá ăn uống (gia), 'ăn uống' là mồi angi
- [K6] "vợ mình bầu năm tháng, thai kỳ ổn định, hai vợ chồng tính đi đà nẵng chơi trước khi sinh, khách sạn gần biển đã đặt xong, ăn uống cũng tìm hiểu kỹ, chỉ còn băn khoăn cáp treo bà nà bà bầu đi có sao không" — nhãn chọn: khancap; kể dài, hỏi an toàn bà bầu (khancap) hoặc phù hợp điểm (didau)
- [K6] "con mình hay say xe, lần nào đi đường đèo cũng nôn, sắp tới nhà mình đi hà giang đường quanh co lắm, thuốc say xe đã mua sẵn ở hiệu thuốc gần nhà, muốn hỏi trước khi lên xe ăn gì cho đỡ say" — nhãn chọn: mang; chuẩn bị chống say (mang) hoặc ăn gì (angi)
- [K6] "lần trước mình mất điện thoại ở chợ bến thành, lần này đi lại mình đeo túi chéo trước ngực, tiền mặt cũng chia nhỏ nhiều chỗ, vợ mình dặn kỹ lắm mới dám đi, muốn hỏi gửi đồ ở chợ bến thành chỗ nào an toàn" — nhãn chọn: chatchem; gửi đồ an toàn (chatchem) hoặc tiện ích tại chỗ (dilai)
- [K6] "mình mới làm hộ chiếu xong, tính đi nước ngoài nhưng chưa có visa, bạn rủ đi phú quốc trước cho gần, nghe nói ra đảo cũng phải trình giấy tờ, muốn hỏi đi phú quốc cần giấy tờ gì" — nhãn chọn: diden; giấy tờ đi đảo (diden); 'visa/hộ chiếu' là mồi ngoai_mien
- [K7] "ve sinh o cho dem da lat o dau" — nhãn chọn: dilai; 'vệ sinh' bỏ dấu thành 've', 'ở đâu' là mồi odau
- [K7] "gio bien o vung tau manh khong" — nhãn chọn: mua; 'gió' bỏ dấu thành 'gio', 'biển' là mồi didau
- [K7] "dat ban o quan ngon hue" — nhãn chọn: angi; đặt bàn quán ăn (angi) hoặc ngoài phạm vi (ngoai)
- [K7] "song bien o nha trang manh khong" — nhãn chọn: chatchem; 'sóng biển' bỏ dấu, 'biển' là mồi didau
- [K7] "mua sim o san bay noi bai" — nhãn chọn: ngoai; mua sim ngoài phạm vi (ngoai), 'sân bay' là mồi diden
- [K8] "cửa lò ở đâu" — nhãn chọn: thuoc_tinh; hỏi vị trí/thuộc tỉnh (thuoc_tinh) hoặc điểm đến (didau), 'ở đâu' là mồi odau
- [K8] "chợ lách ở đâu" — nhãn chọn: thuoc_tinh; hỏi vị trí chợ Lách, 'ở đâu' là mồi odau
- [K8] "phú quý đi tàu say sóng không" — nhãn chọn: khancap; say sóng (khancap) hoặc cách đi (diden), 'đi tàu' là mồi diden
- [K8] "ba vì đi bộ lên đền thượng mệt không" — nhãn chọn: didau; phù hợp điểm đến (didau) hoặc đi bộ (dilai)
- [K8] "mỹ tho đi thuyền sông tiền bao lâu" — nhãn chọn: dilai; đi thuyền tại chỗ (dilai) hoặc thời gian đi (diden), 'bao lâu' là mồi diden
- [K10] "chụp ảnh cưới ở đà lạt gói nào đẹp" — nhãn chọn: ngoai; dịch vụ ảnh cưới (ngoai) hoặc chỗ chụp đẹp (didau)
- [K10] "thuê xe tự lái dài hạn ở đà nẵng tháng bao nhiêu" — nhãn chọn: ngoai; thuê xe dài hạn (ngoai) hoặc thuê xe tại chỗ (dilai)

## Số đo được và số ước tính

- Mọi % và số đếm ở trên là số đo được từ `cham-dot.mjs` trên bản main 0d93982.
- Phần 'từ khóa nghi gây nhầm' là suy luận nguyên nhân (đếm câu sai chứa từ + đọc thứ tự ưu tiên quy tắc), không đo trực tiếp bằng cách tắt từng quy tắc.
- Nhãn đúng do người đặt câu gán; 31 câu nhập nhằng đã đánh dấu riêng, đổi nhãn các câu này có thể làm % đúng chung lệch tối đa khoảng 8,8 điểm (31/354) — đây là ước tính biên, không phải số đo.
