# Dạy lớp ý định học máy của trợ lý BuiTrip

Trợ lý trả lời bằng 3 lớp. Chỉ lớp 2 là học máy, và nó chỉ đoán **người hỏi muốn gì**, không sinh chữ:

1. Tìm nơi (thuc-the.js): câu hỏi nói về tỉnh, khu, địa danh nào. Quy tắc, không học máy.
2. Đoán ý định: quy tắc (y-dinh.js) + mô hình (y-dinh-ml.js). Mô hình chỉ được dùng khi quy tắc không ra ý định, hoặc khi mô hình chắc ≥ 0,9.
3. Trả lời (tra-loi.js): lấy giá, giờ, cách đi, chỗ ở từ dữ liệu app. Không học máy, nên mô hình sai cũng không thể bịa số.

Mô hình: multilingual-e5-small, cắt từ vựng còn 25.002 token (30 MB, nén 19 MB), đóng băng. Phần học là **đầu phân loại** (`app/ai/ml/dau.json`, ~40 KB): mỗi lần dạy lại chỉ đổi tệp này, không đổi mô hình.

## Bộ quy tắc: cái gì được dạy, cái gì không

| | Được | Không |
|---|---|---|
| Nguồn câu | Góp ý "Chưa đúng" người dùng tự bấm gửi (`tools/hoc/lay-gop-y.mjs`); câu admin tự đặt | Câu người dùng gõ mà không bấm gửi (app không thu) |
| Thông tin riêng | Xóa trước: tên, email, số điện thoại, mã vé, số dài | Lưu câu còn thông tin riêng (`them-cau.mjs` chặn số ≥ 6 chữ số và email) |
| Nội dung dạy | **Ý định** của câu (13 nhãn dưới đây) | Tên nơi, giá, giờ, số điện thoại, tọa độ: những thứ này sửa ở dữ liệu theo quy trình nhập dữ liệu |
| Người quyết | Admin duyệt từng câu và chọn nhãn | Mô hình tự học từ câu chưa duyệt; dạy trên máy người dùng |
| Đưa lên | Qua cổng tự động + `npm test` + PR, gộp khi có lệnh "gộp" | Đẩy thẳng lên app |

13 nhãn ý định (`mau-cau.json`):

| Nhãn | Người hỏi muốn | Ví dụ |
|---|---|---|
| diden | đi tới nơi đó bằng gì, đường nào | đà lạt đi hướng nào nhanh |
| dilai | đi lại bên trong nơi đó | ở huế thuê xe máy được không |
| angi | ăn gì, quán nào | X có món gì ngon |
| odau | ngủ ở đâu, khu nào | đà nẵng ở khu nào tiện |
| mua | tháng nào đẹp, thời tiết theo mùa | hà giang lúc nào đẹp nhất |
| gia | giá vé, giá 1 thứ cụ thể | vé cáp treo bà nà bao nhiêu |
| chiphi | tổng chi phí chuyến đi | đi hội an 3 ngày hết bao nhiêu |
| lichtrinh | lịch trình mấy ngày | lịch 2 ngày ở X |
| chatchem | sợ bị chặt chém, lừa | ở vũng tàu sợ bị chặt chém quá |
| mang | mang gì, mặc gì | phú quốc cần đem theo gì |
| didau | có gì chơi, đi đâu | nha trang chơi gì |
| khancap | cấp cứu, công an, bệnh viện | X bệnh viện nào gần |
| thuoc_tinh | nay thuộc tỉnh nào | X giờ là tỉnh nào |

Nhãn khó: hỏi "bệnh viện ở đâu" là `khancap`, không phải `odau`; "X xa không" là `diden`. Câu hỏi 2 ý ("ăn gì và ở đâu") thì chọn ý đứng trước. Câu ngoài phạm vi (tỷ giá, đặt phòng hộ) không dạy cho mô hình: quy tắc `ngoai_mien` đã lo.

## Quy trình dạy (mỗi 2–4 tuần, hoặc khi có ≥ 20 câu "Chưa đúng" mới)

Cài một lần: `cd tools/y-dinh-ml && npm install`.

1. **Gom câu trượt.** `BT_DB_URL=... node tools/hoc/lay-gop-y.mjs` rồi `node tools/hoc/de-xuat.mjs` (như cũ). Mục `sai` trong `de-xuat.md` là nguồn câu cho bước 2.
2. **Admin duyệt và gán nhãn.** Với mỗi câu trợ lý hiểu sai ý (không phải sai nơi, không phải thiếu dữ liệu):
   - Câu thật: `node them-cau.mjs "<câu hỏi>" <nhãn>` (ghi vào `cau-that.json`).
   - Nếu đó là một **cách hỏi** mới dùng được cho mọi nơi: thêm mẫu câu có `{p}` vào đúng nhãn trong `mau-cau.json`. Một mẫu câu sinh 67 câu, nên đây là cách dạy mạnh nhất.
   - Sai nơi thì sửa ở `tools/hoc` (biến thể tên); thiếu dữ liệu thì làm quy trình nhập dữ liệu. Không gán nhãn cho các câu này.
3. **Dạy lại.** `node day.mjs`. In ra độ đúng trên câu thử (mẫu câu chưa dạy), câu thật đã duyệt, các cặp nhầm nhiều nhất. Cổng tự động:
   - kết hợp (mô hình + quy tắc) ≥ quy tắc;
   - không tụt quá 0,5 điểm so với bản đang dùng (`ket-qua.json`);
   - câu thật đã duyệt đúng ≥ 90% (thấp hơn là nhãn mâu thuẫn nhau: xem lại bước 2).
4. **Đưa vào app và kiểm cả trợ lý.** `node dua-len.mjs`: chép `dau.json` vào app, đoán trước ý định cho mọi câu trong bộ thử, chạy bộ thử trợ lý **không** và **có** mô hình. Có mô hình mà tụt bất kỳ mục nào thì tự trả lại `dau.json` cũ.
5. **Kiểm toàn bộ.** `cd tests && npm test` (có `y-dinh-ml.mjs`: trượt nếu quên bước 4 sau khi dạy).
6. **Phát hành.** Tăng `VER` trong `app/sw.js`, mở PR, chỉ gộp khi được duyệt. Người dùng nhận `dau.json` mới ở lần mở app sau (tệp này luôn hỏi lại máy chủ; mô hình 30 MB không tải lại).

## Theo dõi sau khi đưa lên

- Tỷ lệ "Chưa đúng" trên câu có dùng mô hình (`res.ml` khác rỗng) so với câu chỉ dùng quy tắc. Mô hình làm tệ hơn thì nâng `nguong` (0,5 lên 0,7) trong `day.mjs`, hoặc tắt hẳn: xóa `<script src="ai/y-dinh-ml.js">` khỏi `index.html`.
- Cặp nhầm nhiều nhất từ `day.mjs` là việc của lần dạy sau: thêm mẫu câu tách 2 nhãn đó.

## Khi nào làm lại mô hình (hiếm)

Chỉ khi dữ liệu đổi nhiều tên mới (thêm tỉnh, khu) hoặc muốn thử mô hình khác: `python cat-tu-vung.py` (cần Python, `transformers`, `torch`, `onnx`, `onnxruntime`; tải mô hình gốc từ huggingface.co) ra `mo-hinh-gon/`, thử bằng `node day.mjs ./mo-hinh-gon`, tốt hơn thì chép vào `app/ai/ml/v2/y-dinh/`, đổi `MH` trong `app/ai/y-dinh-ml.js` sang `v2/` (thư mục mới vì `v1/` được trình duyệt giữ 1 năm).

## Số đo lần đầu (23/12/2026)

| | Câu thử: 4.881 câu, cách hỏi chưa dạy |
|---|---|
| Chỉ quy tắc | 67,8% |
| Chỉ mô hình | 68,5% |
| Kết hợp (bản đang dùng) | 80,6% |
| SetFit, dạy lại cả mô hình (đã thử, bỏ) | 65,9% |

Bộ thử trợ lý có và không có mô hình bằng nhau: ngân hàng 956/961, live 120/120, ngoài dữ liệu 20/20, diễn đàn 153/161, gợi ý 66/66. Trình duyệt (Chromium, máy 4 lõi): tải mô hình 1,3 s từ máy chủ cục bộ, 20–45 ms mỗi câu. Đây là số đo trên bộ câu tự sinh từ mẫu: độ đúng trên câu người dùng thật chưa đo được vì chưa có câu thật đã duyệt.
