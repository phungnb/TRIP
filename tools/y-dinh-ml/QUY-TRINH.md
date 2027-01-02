# Dạy lớp ý định học máy của trợ lý BuiTrip

Trợ lý trả lời bằng 3 lớp. Chỉ lớp 2 là học máy, và nó chỉ đoán **người hỏi muốn gì**, không sinh chữ:

1. Tìm nơi (thuc-the.js): câu hỏi nói về tỉnh, khu, địa danh nào. Quy tắc, không học máy.
2. Đoán ý định, theo thứ tự ưu tiên:
   - ý người dùng đã sửa trên máy họ qua nút "Chưa đúng" (nhớ theo cách hỏi, có hiệu lực ngay, không cần mô hình);
   - bộ quy tắc (y-dinh.js);
   - mô hình (y-dinh-ml.js), chỉ lấp chỗ quy tắc không ra ý định và không nhận ra trường cần hỏi (giá, giờ, mùa). Mô hình không đè quy tắc: cho đè ở mức tin 0,7 thì câu thử tăng thêm 1 điểm nhưng tụt 4 câu ngân hàng và 1 câu ngoài dữ liệu.
3. Trả lời (tra-loi.js): lấy giá, giờ, cách đi, chỗ ở từ dữ liệu app. Không học máy, nên mô hình sai cũng không thể bịa số.

Mô hình: multilingual-e5-small, cắt từ vựng còn 25.002 token (30 MB, nén 19 MB), đóng băng. Phần học là **đầu phân loại** (`app/ai/ml/dau.json`, ~40 KB): mỗi lần dạy lại chỉ đổi tệp này, không đổi mô hình.

## Bộ quy tắc: cái gì được dạy, cái gì không

| | Được | Không |
|---|---|---|
| Nguồn câu | Góp ý "Chưa đúng" người dùng tự bấm gửi (`tools/hoc/lay-gop-y.mjs`); câu admin tự đặt; từ khóa của bộ quy tắc và câu hỏi thật trong bộ thử mà quy tắc gán nhãn chắc (`nguon-them.mjs`, tự động) | Câu người dùng gõ mà không bấm gửi (app không thu) |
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

## Người dùng bấm "Chưa đúng" thì sao

1. Ô sửa hiện: "Bạn muốn biết gì?" (chọn 1 trong 13 ý ở bảng trên), "Bạn hỏi về nơi nào?", "Sai ở đâu?".
2. Chọn ý rồi bấm lưu: máy đó nhớ ngay theo **cách hỏi**, tên nơi đã che (localStorage `buitrip_ai_y`, tối đa 100). Sửa "đà lạt đi hướng nào nhanh" là đường đi thì "cần thơ đi hướng nào nhanh" cũng trả đường đi. Ghi tên nơi thì nhớ nơi như cũ (`buitrip_ai_sua`).
3. Bấm "Lưu và gửi cho BuiTrip": góp ý về `/api/hotro` kèm `| Ý đúng: <nhãn>`. Chỉ tới đây mới thành dữ liệu cho mọi người, và chỉ sau khi admin duyệt (bước 1–2 dưới).

## Quy trình dạy (mỗi 2–4 tuần, hoặc khi có ≥ 20 câu "Chưa đúng" mới)

Cài một lần: `cd tools/y-dinh-ml && npm install`.

1. **Gom câu trượt.** `BT_DB_URL=... node tools/hoc/lay-gop-y.mjs` rồi `node tools/hoc/de-xuat.mjs` (như cũ). Mục `sai` trong `de-xuat.md` là nguồn câu cho bước 2.
2. **Admin duyệt và gán nhãn.** `node cho-duyet.mjs` gom các góp ý thành `ra/cho-duyet.json`: mỗi câu có ý người dùng chọn và ý bộ quy tắc đoán. Với mỗi câu trợ lý hiểu sai ý (không phải sai nơi, không phải thiếu dữ liệu):
   - đặt `"duyet": true`, sửa `"y"` nếu người dùng chọn chưa đúng, rồi `node them-cau.mjs --tu ra/cho-duyet.json`;
   - câu admin tự đặt: `node them-cau.mjs "<câu hỏi>" <nhãn>` (ghi vào `cau-that.json`).
   - Nếu đó là một **cách hỏi** mới dùng được cho mọi nơi: thêm mẫu câu có `{p}` vào đúng nhãn trong `mau-cau.json`. Một mẫu câu sinh 67 câu, nên đây là cách dạy mạnh nhất.
   - Quy tắc sai rõ ràng (một từ khóa hiểu nhầm, như "về" thành "vé") thì sửa thẳng `app/ai/y-dinh.js`: đó cũng là học.
   - Sai nơi thì sửa ở `tools/hoc` (biến thể tên); thiếu dữ liệu thì làm quy trình nhập dữ liệu. Không gán nhãn cho các câu này.
3. **Dạy lại.** `node day.mjs`. In ra độ đúng trên câu thử (mẫu câu chưa dạy), câu thật đã duyệt, các cặp nhầm nhiều nhất. Cổng tự động:
   - kết hợp (mô hình + quy tắc, đúng cách app gộp) ≥ quy tắc;
   - không tụt quá 0,5 điểm so với bản đang dùng (`ket-qua.json`);
   - câu thật đã duyệt đúng ≥ 90% (thấp hơn là nhãn mâu thuẫn nhau: xem lại bước 2).
4. **Đưa vào app và kiểm cả trợ lý.** `node dua-len.mjs`: chép `dau.json` vào app, đoán trước ý định cho mọi câu trong bộ thử, chạy bộ thử trợ lý **không** và **có** mô hình. Có mô hình mà tụt bất kỳ mục nào thì tự trả lại `dau.json` cũ.
5. **Kiểm toàn bộ.** `cd tests && npm test` (có `y-dinh-ml.mjs`: trượt nếu quên bước 4 sau khi dạy).
6. **Phát hành.** Tăng `VER` trong `app/sw.js`, mở PR, chỉ gộp khi được duyệt. Người dùng nhận `dau.json` mới ở lần mở app sau (tệp này luôn hỏi lại máy chủ; mô hình 30 MB không tải lại).

## Đợt hỏi thử bằng AI khác

Giao `nhiem-vu` hỏi thử (390 câu mới, AI tự chấm theo câu trả lời thật), nhận 3 tệp, lưu vào `dot/<ngày>-*`. Sau đó:
1. `node cham-dot.mjs dot/<ngày>-cho-duyet-ai.json --sai`: chấm lại các câu sai trên bản hiện tại (đúng khi ý trợ lý dùng bằng nhãn).
2. Từ khóa quy tắc bị hiểu nhầm: sửa `app/ai/y-dinh.js`, chạy `cham-dot.mjs` và `npm test` đến khi đúng nhiều hơn mà bộ thử không tụt.
3. Câu duyệt được: `them-cau.mjs --tu`; mẫu câu duyệt được: chép vào `mau-cau.json` (`{n}` là số ngày). Rồi `day.mjs`, `dua-len.mjs`.

Đợt 23/12/2026: 124 câu sai ý trên 390 câu. Sau khi sửa quy tắc: 116/124 đúng ý (trước: 5/124). Còn sai: 4 câu hỏi giá 1 thứ (vé thuyền, cáp treo), 2 câu chỗ đứng xem/ngắm, 1 câu so sánh 2 khu ở, 1 câu mùa thu hoạch tỏi Lý Sơn. Đúng ý chưa chắc đủ ý: hỏi chặt chém ở hầu hết khu vẫn trả "app chưa có cảnh báo riêng", hỏi chi phí chỉ có bảng ở một số tỉnh; đó là việc thêm dữ liệu.

## Vòng tự học có kiểm (23/12/2026)

Cách làm để biết học có thật hay chỉ thuộc bài: đặt câu hỏi mới (260 câu, 20 câu mỗi ý), chia đôi theo từng ý. Chỉ được học và sửa quy tắc từ **nửa học**; **nửa kiểm** không được nhìn để sửa, chỉ dùng để đo. Tệp: `dot/2026-12-23-tu-hoc-hoc.json`, `dot/2026-12-23-tu-hoc-kiem.json`.

| | Nửa học | Nửa kiểm |
|---|---|---|
| Trước | 84,6% | 84,6% |
| Chỉ dạy mô hình | 86,2% | 84,6% |
| Dạy mô hình + sửa quy tắc từ nửa học | 97,7% | 86,9% |

Kết luận: dạy mô hình gần như không đổi gì vì mô hình chỉ lấp chỗ quy tắc bỏ trống; phần tăng thật đến từ sửa quy tắc, và trên câu chưa thấy chỉ tăng 2,3 điểm (3 câu). Nửa học tăng nhiều hơn hẳn nửa kiểm nghĩa là phần lớn là thuộc câu, chưa phải hiểu cách hỏi. Lỗi lặp lại nhiều nhất ở nửa kiểm (dành cho vòng sau): "ở X đi tới Y trong vùng bằng gì" bị hiểu là đi đến X (4 câu), "X giờ thuộc đâu/là Y hả" (3 câu).

### Vòng 2 (24/12/2026)

260 câu mới (`dot/2026-12-24-tu-hoc-2-{hoc,kiem}.json`), dồn nhiều vào 2 lỗi lặp của vòng 1 ("ở X đi Y bằng gì", "X giờ thuộc đâu").

| | Nửa học | Nửa kiểm |
|---|---|---|
| Trước | 80,0% | 73,8% |
| Sửa quy tắc từ nửa học | 96,9% | 80,8% |
| Thêm dạy mô hình | 96,9% | 82,3% |
| Chặn mô hình đoán "khẩn cấp" khi tin < 0,4 | 96,9% | 81,5% |

Chặn khẩn cấp: mô hình đoán "Hoi An floating lanterns" là khẩn cấp (tin 0,17) làm câu diễn đàn ra thẻ số khẩn cấp. Đổi 1 câu nửa kiểm lấy an toàn.

**Thử SetFit** (huggingface/setfit: tinh chỉnh cả thân e5 bằng cặp câu, 48 mẫu câu mỗi ý + câu thật, 1 lượt, 35 phút trên 4 nhân CPU). Chỉ mô hình, không quy tắc, trên 260 câu nửa kiểm của 2 vòng:

| | Nửa kiểm 2 vòng | Câu thử mẫu (6445) |
|---|---|---|
| Thân đóng băng + đầu phân loại (như app) | 84,6% | 81,2% |
| SetFit | 91,2% | 82,9% |

SetFit một mình (91,2%) hơn cả cách kết hợp app đang dùng (81,5% trên nửa kiểm vòng 2), vì phần lớn lỗi là quy tắc bắt nhầm. Chưa đưa vào app: cần xuất ONNX, cắt từ vựng, lượng tử q8 rồi đo lại cổng; và phải cho mô hình đè quy tắc khi chắc, việc này phải đo lại toàn bộ bộ thử.

### Vòng 3 (24/12/2026): đưa SetFit vào app

260 câu mới (`dot/2026-12-24-tu-hoc-3-{hoc,kiem}.json`). Vòng này **không sửa quy tắc**, chỉ dạy mô hình bằng SetFit để đo riêng cách học mới.

| | Nửa học | Nửa kiểm vòng 3 | 390 câu nửa kiểm 3 vòng |
|---|---|---|---|
| Bản trước (thân e5 gốc) | 83,8% | 84,6% | 85,9% |
| Thân SetFit, mô hình chỉ lấp chỗ trống | 86,9% | 86,9% | 87,9% |
| Thêm: mô hình đè quy tắc khi tin ≥ 0,9, chỉ giữa 13 ý nó biết | 90,0% | 87,7% | 89,5% |

Cho đè ở mọi ý (kể cả câu quy tắc xếp ngoài miền) được 90,5% nhưng làm câu ngoài dữ liệu tụt 20 -> 13 và diễn đàn ra 1 CHẶN, nên chỉ cho đè khi quy tắc đã ra 1 trong 13 ý (`Y_ML` trong `app/ai/index.js`).

Mô hình vòng 3 ở `app/ai/ml/v1/y-dinh-2/` (vòng 4 thay bằng `y-dinh-3`) (thư mục mới để trình duyệt không dùng bản cũ trong bộ nhớ đệm), 30 MB như cũ.

**Dạy lại thân mô hình (SetFit)** — làm khi đã thêm nhiều câu thật (vd ≥ 100 câu mới), không cần mỗi lần:
1. `pip install setfit scikit-learn onnx onnxruntime` (torch từ PyPI chạy được trên CPU).
2. `node xuat-du-lieu.mjs` rồi `python thu-setfit.py 48` (đo, ghi `ra/setfit-than`; khoảng 7 phút trên 4 nhân khi máy rảnh).
3. `python cat-tu-vung.py ra/setfit-than ../../app/ai/ml/v1/y-dinh-<số mới>`, chép `tokenizer_config.json` và `special_tokens_map.json` từ thư mục mô hình cũ, đổi tên thư mục trong `app/ai/y-dinh-ml.js`, `cham-dot.mjs`, `day.mjs`, `doan-truoc.mjs`, `tests/y-dinh-ml.mjs`.
4. `node day.mjs`, rồi `node dua-len.mjs` như thường lệ.

### Vòng 4 (24/12/2026): câu hóc búa do AI khác đặt

- Bộ chính: 354 câu theo đề `/mnt/project-files/nhiem-vu/hoi-hoc-bua-tro-ly.md` (10 kiểu gài K1–K10), tệp `dot/2026-12-24-kho-goc.json`, báo cáo `dot/2026-12-24-kho-bao-cao.md`. Soát nhãn: bỏ 44 câu nhập nhằng (31 người đặt tự đánh dấu + 13 câu việc thực tế như đổi tiền, ATM, sửa xe). Còn 310 câu, chia đôi theo kiểu: `kho-hoc.json` 158, `kho-kiem.json` 152.
- Bộ kiểm độc lập: 350 câu do Gemini CLI đặt cùng đề (`dot/2026-12-24-gemini-kiem.json`; gemini-4-hydrogen hết hạn mức ngày sau 3 kiểu, 7 kiểu còn lại do gemini-3.5-flash-lite). Chỉ chấm 240 câu không nhập nhằng; nhãn Gemini chưa soát từng câu.

| | Nửa học | Nửa kiểm | Bộ Gemini (240) | 390 câu kiểm 3 vòng trước |
|---|---|---|---|---|
| Bản đang chạy | 23,4% | 25,0% | 68,8% | 89,5% |
| Sửa quy tắc từ nửa học | 69,6% | 49,3% | 73,8% | |
| Thêm dạy lại lớp đầu ra | 71,5% | 52,0% | | 89,7% |
| Thêm dạy lại thân SetFit (`v1/y-dinh-3`) | | 55,3% | 75,0% | 89,2% |

Sửa quy tắc chính:
- Câu nhiều vế (`A.cacVe`): tách theo dấu câu và "nhưng"; bỏ vế phủ định (`VE_BO`: không hỏi, không cần, không lo, biết rồi, đừng nói…); lấy ý của vế còn lại gần cuối nhất. Khi có từ 2 vế là câu hỏi ("ăn gì, chơi ở đâu") thì giữ cách cũ (ý đứng trước).
- Viết tắt: thag, sb, bv, lt, homstay, gplx, "j" (gì).
- Ngoài phạm vi: thuê dài hạn, xin việc, tạm trú, cắt tóc, bán online, học bơi, đăng kiểm, thị thực, đặt tiệc, bán lại, học lái, đất nền, biển số. Bỏ "đặt bàn" (hỏi quán ăn).
- Tỉnh cũ: mất tên, xóa sổ, giờ gọi là, giờ về đâu, địa chỉ mới, "giờ là X thật/hả".
- "X có lạnh không" không còn bị coi là hỏi thời tiết hôm nay. "Mưa thì mặc gì" là mang đồ.

Lỗi còn nhiều nhất ở nửa kiểm: câu ngoài phạm vi (app chưa nhận ra), hỏi giá 1 thứ bị coi là tổng chi phí, câu hỏi vòng không có từ khóa (K4).

## Vòng tự học theo lịch

Chạy theo lịch 2 lần/ngày; mỗi lần mở PR, đủ cổng và CI xanh thì tự gộp. Các bước và cổng ở `VONG-TU-DONG.md`.

### Vòng tự học 2026-12-24 (07h UTC)

350 câu mới do Gemini đặt (gemini-3.5-flash-lite; gemini-pro-latest và gemini-4-hydrogen không trả được câu nào). Soát từng câu: bỏ cờ nhập nhằng 48 câu chỉ có 1 ý rõ, sửa nhãn 6 câu, thêm cờ nhập nhằng 12 câu. Còn 316 câu: `dot/2026-12-24-07-tu-hoc-hoc.json` 162, `-kiem.json` 154.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (154) | 73,4% | 78,6% |
| Nửa học mới (162) | 77,2% | 91,4% |
| Bộ Gemini, cả 350 câu | 70,0% | 74,3% |
| kho-kiem (152) | 55,3% | 56,6% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 93,1 / 87,7 / 86,9% | 93,8 / 87,7 / 88,5% |

Phần tăng ở nửa kiểm đến từ quy tắc; dạy lại lớp đầu ra không thêm điểm nào (78,6% cả hai).

Quy tắc:
- Câu nhiều vế: vế cuối mở đầu bằng "mà", "với lại", "tới nơi", "lên đó"... thì lấy ý vế cuối; kể dài (từ 25 chữ) rồi hỏi thì lấy câu cuối; vế phủ định nhận thêm "ko", "k", "bỏ qua", "dẹp vụ/chuyện".
- Ngoài phạm vi: vé số, đi nước ngoài, tuyển dụng, nhà trọ sinh viên, thuê nhà nguyên căn/theo tháng.
- "từ trung tâm ra ..." là đi lại; "đi xe gì về/lên ..." là đi đến; "khách sạn/homestay/resort nào" là chỗ ngủ; "tháng mấy ... không bị mưa" là mùa; "chống say sóng" là mang đồ; "tốn mấy củ" là chi phí; "X giờ ở đâu" (gõ có dấu) là tỉnh mới.
- Câu trả lời (`app/ai/index.js`): "mua vé số", "visa mất bao lâu" không còn bị trả lời như hỏi thời tiết; "ở A, muốn lên B" trả lời theo B; hỏi lịch trình có nhắc sân bay không còn rơi vào "giá vé máy bay theo ngày".

Biết mà không sửa: hỏi giá thuê xe máy, giá vé máy bay/tàu bị chấm sai nhãn (`dilai`, `diden` thay vì `gia`), nhưng câu trả lời hiện tại có đúng bảng giá; ép về nhãn `gia` thì mất bảng giá đó. Nên sửa cách chấm trong `cham-dot.mjs`, không sửa app.

### Vòng tự học 2026-12-24 (19h UTC)

350 câu mới do Gemini đặt: K1, K3 (70 câu) bằng gemini-4-hydrogen, 8 kiểu còn lại bằng gemini-3.5-flash-lite; gemini-pro-latest và gemini-4-hydrogen hết hạn mức ngày. `dat-cau.sh` treo lâu khi hết hạn mức nên 9 kiểu sau K1 gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 9, bỏ cờ nhập nhằng 51, thêm cờ 22. Còn 303 câu: `dot/2026-12-24-19-tu-hoc-hoc.json` 154, `-kiem.json` 149.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (149) | 77,9% | 81,2% |
| Nửa học mới (154) | 76,0% | 93,5% |
| Bộ Gemini (350) | 74,3% | 75,7% |
| kho-kiem (152) | 56,6% | 57,9% |
| tu-hoc-07-kiem (154) | 78,6% | 79,9% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 93,8 / 87,7 / 88,5% | 94,6 / 90,0 / 90,0% |

Nửa kiểm tăng 5 câu, không câu nào từ đúng thành sai. Mẫu nhỏ: 5/149 câu, đừng coi là mức tăng chắc chắn.

**Đã dạy lại lớp đầu ra nhưng không dùng**: câu thử mẫu tụt 96,2% xuống 95,7%, nửa kiểm 81,2% xuống 80,5%, và mất một câu trẻ sốt cao (khẩn cấp). `dau.json` giữ bản cũ. 124 câu nửa học vẫn vào `cau-that.json` cho lần dạy sau.

Quy tắc:
- `A.trongTam(q)`: phần đáng hỏi của câu. Câu từ 25 chữ có vế cuối mở đầu bằng "rồi", "xong rồi", "sẵn tiện hỏi", "rốt cuộc", "mà" thì lấy vế cuối; có vế "không hỏi", "không lo" thì bỏ vế đó. Cả ý định và trường cần hỏi (giá, giờ, mùa) đều đọc trên phần này; mô hình không đè khi đã tách được.
- "quán ... nào không bị chặt chém" là hỏi quán; "gặp bão" khác "gấp báo" (khẩn cấp); "tháng 7 có mưa không" là hỏi mùa; "bao nhiêu km/phút/tiếng" không phải hỏi giá.
- Thêm từ: tỉnh mới (giờ ai quản lý, giờ gộp với, là của tỉnh), y tế (thuốc nào trị), cứu hộ (thủng lốp, hỏng dọc đường), chặt chém (giữ cọc, bị đi vòng), ngoài phạm vi (du học, học bổng), chỗ ngủ ("ở khu A hay gần B").
- Câu trả lời: vế cần hỏi có tên một địa danh hoặc hỏi giá thì không rơi vào nhánh gợi ý nơi đi vì tháng, hoa, tuyết ở phần kể.

Biết mà chưa sửa (sai nơi, không phải sai ý): "vé cáp treo Fansipan bao nhiêu" trả giá Cáp treo Hòn Thơm, có từ trước vòng này. "Fansipan giá vé" thì đúng. Cần sửa cách tìm địa danh ở `thuc-the.js`.

### Vòng tự học 2026-12-25 (07h UTC)

350 câu mới do Gemini đặt: K1 (35 câu) bằng gemini-4-hydrogen, 9 kiểu còn lại bằng gemini-3.5-flash-lite; gemini-pro-latest hết hạn mức, gemini-4-hydrogen quá tải (503) rồi hết hạn mức. Gọi thẳng API với cùng đề bài, không qua `dat-cau.sh` (treo khi hết hạn mức). Soát từng câu: sửa nhãn 2, bỏ cờ nhập nhằng 62, thêm cờ 9. Còn 300 câu: `dot/2026-12-25-07-tu-hoc-hoc.json` 153, `-kiem.json` 147.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (147) | 78,9% | 80,3% |
| Nửa học mới (153) | 73,2% | 88,9% |
| Bộ Gemini (350) | 75,7% | 76,3% |
| kho-kiem (152) | 57,9% | 58,6% |
| tu-hoc-07-kiem 24/12 (154) | 79,9% | 81,8% |
| tu-hoc-19-kiem 24/12 (149) | 81,2% | 84,6% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 94,6 / 90,0 / 90,0% | 95,4 / 90,0 / 90,0% |

Nửa kiểm mới chỉ tăng ròng 2/147 câu (3 câu sai thành đúng, 1 câu đúng thành sai): nằm trong sai số, đừng coi là mức tăng chắc chắn. Các bộ kiểm cũ cộng lại: 13 câu sai thành đúng, 1 câu đúng thành sai; nhưng bước thử ngược có đọc các câu cũ này để thu hẹp regex (vd "mất căn cước"), nên không còn là phép đo độc lập.

**Đã dạy lại lớp đầu ra nhưng không dùng** (vòng thứ 2 liên tiếp): nửa kiểm mới và bộ 07h mỗi bộ thêm 1 câu, bộ Gemini mất 2 câu, câu thử mẫu 95,7% so với 96,2% của bản đang dùng. `dau.json` giữ bản cũ; 123 câu nửa học vào `cau-that.json` cho lần dạy sau.

Quy tắc:
- `A.trongTam`: người hỏi tự nói rõ vế cần hỏi ("chỉ hỏi", "chỉ cần biết", "hỏi rõ là", "tóm lại là", "rốt cuộc") thì đọc từ vế đó trở đi, trừ khi đang có người gặp nạn.
- Vế chỉ hỏi mỗi "tháng nào/tháng mấy/mùa nào" là hỏi mùa, dù có nhắc tàu, vé, thuê xe.
- "ăn gì / quán nào ... không bị chặt chém" là hỏi món, quán; xét trước chặt chém.
- "từ sân bay/bến xe về trung tâm" là đi lại (trừ Nội Bài, vì hay dùng để đi tỉnh khác); "đường nào nhanh/ngắn/đỡ", "bắt/bằng xe gì", "di chuyển thế nào từ" là đi đến.
- Than trời, than chặt chém rồi hỏi giá 1 thứ ở vế cuối: lấy vế cuối.
- Thêm từ: ngoài phạm vi (làm căn cước, đăng ký kết hôn, giấy phép xây dựng/kinh doanh, tuyển hướng dẫn viên, sim nước ngoài); khẩn cấp (mất căn cước); chỗ chơi (chỗ nào chơi, ghé đâu, đi dạo biển/phố ở đâu); chặt chém (chạy vòng vèo, tính giá ảo); lịch trình (đi/ghé đâu trước, phải sắp xếp thế nào); quán bình dân, quán nhậu.

Biết mà chưa sửa:
- "X giờ thuộc tỉnh nào, rốt cuộc nó nằm ở đâu": quy tắc mới lấy vế sau nên mất ý tỉnh mới. Câu này ở nửa kiểm nên không được dùng để sửa.
- `cham-dot.mjs` tính mọi thẻ đảo là `diden`, nên câu hỏi mùa ở Lý Sơn luôn bị chấm sai dù ý đã đúng (`mua`). "Ngoài lý sơn tháng nào biển êm nhất" có ý đúng nhưng thẻ đảo không in dòng "Mùa"; cần sửa ở `answerIsle` (`tra-loi.js`).
- Hỏi giá vé xe, vé máy bay, phòng, thuê xe bị chấm sai nhãn `gia`, nhưng trợ lý trả đúng bảng giá ở nơi có dữ liệu (như vòng 24/12 07h).

### Vòng tự học 2026-12-26 (02h, giờ Việt Nam): không đủ cổng, không sửa app

350 câu mới do Gemini đặt: K10 (35 câu) bằng gemini-4-hydrogen, 9 kiểu còn lại bằng gemini-3.5-flash-lite; gemini-pro-latest hết hạn mức, gemini-4-hydrogen quá giờ chờ ở các kiểu khác. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 4, bỏ cờ nhập nhằng 86, thêm cờ 12. Còn 310 câu: `dot/2026-12-26-02-tu-hoc-hoc.json` 156, `-kiem.json` 154.

Đã sửa thử quy tắc từ nửa học. Bản sửa **không** được đưa vào app, lưu ở `dot/2026-12-26-02-de-xuat-quy-tac.patch`.

| | Đang chạy | Bản sửa thử |
|---|---|---|
| Nửa kiểm mới (154) | 84,4% | 84,4% (không tăng: trượt cổng) |
| Nửa học mới (156) | 78,8% (*) | 92,9% |
| Bộ Gemini (350) | 76,3% | 77,1% |
| kho-kiem (152) | 58,6% | 59,9% |
| tu-hoc-07-kiem 24/12 (154) | 81,8% | 83,1% |
| tu-hoc-19-kiem 24/12 (149) | 84,6% | 85,2% |
| tu-hoc-07-kiem 25/12 (147) | 80,3% | 81,6% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,0 / 90,0% | 95,4 / 90,8 / 90,0% |

(*) đo trước khi sửa nhãn của 1 câu nửa học ("thời tiết tháng mấy lạnh nhất để đặt homestay", `odau` thành `mua`).

Vì sao trượt cổng: có lúc nửa kiểm lên 85,1% (thêm 1 câu), nhưng câu đó đúng nhờ từ "danh thắng", từ chỉ có ở nửa kiểm mà không có ở nửa học nào. Người soát nhãn đọc cả 350 câu trước khi viết quy tắc nên từ này đã lộ. Bỏ quy tắc đó thì nửa kiểm đứng yên.

Bài học: soát nhãn xong mới chia đôi thì người sửa quy tắc đã thấy nửa kiểm. Trước khi thêm một từ, phải tìm thấy nó trong một tệp `*-hoc.json`.

Các bộ kiểm cũ cộng lại thêm 11 câu đúng, không câu nào từ đúng thành sai, nhưng bước thử ngược đã đọc các bộ này nên không phải phép đo độc lập. Vòng sau có thể áp bản vá (`git apply`) rồi đo trên nửa kiểm mới của vòng đó; đủ cổng thì đưa lên.

Dạy lại lớp đầu ra: nửa kiểm mới không đổi, hai bộ cũ mỗi bộ thêm 1 câu, câu thử mẫu 96,2% xuống 95,9%. Không dùng. Câu nửa học chưa thêm vào `cau-that.json`.

Biết mà chưa sửa: câu ngoài phạm vi bị từ chối đúng nhưng nêu sai lý do ("mở cửa hàng kinh doanh ... cần thủ tục gì" trả "chưa có thời tiết theo ngày"; hỏi giá đất rẫy trả "chưa có đặt chỗ hộ"). Hỏi giá thuê hướng dẫn viên: app không có dữ liệu, bản vá trả bảng giá vé, vẫn chưa đúng điều cần hỏi.

### Vòng tự học 2026-12-26 (14h, giờ Việt Nam)

350 câu mới do Gemini đặt: K3 (35 câu) bằng gemini-4-hydrogen, 9 kiểu còn lại bằng gemini-3.5-flash-lite; gemini-pro-latest hết hạn mức ngay, gemini-4-hydrogen quá tải (503) rồi hết hạn mức. Soát từng câu: sửa nhãn 32, bỏ cờ nhập nhằng 84, thêm cờ 15. Còn 270 câu: `dot/2026-12-26-14-tu-hoc-hoc.json` 138, `-kiem.json` 132.

Cách làm mới, để tránh lộ nửa kiểm như vòng trước: **chia đôi trước khi soát nhãn** (trường `nua`, `chia-dot.mjs` giữ đúng nửa đã chia). Soát nửa học, sửa quy tắc, commit chốt, rồi mới đọc và gán nhãn nửa kiểm. Sau khi mở nửa kiểm chỉ thu hẹp 5 quy tắc theo câu thử ngược tự đặt; điểm nửa kiểm không đổi.

Đưa vào app bản vá `dot/2026-12-26-02-de-xuat-quy-tac.patch` của vòng trước cộng quy tắc mới từ nửa học vòng này.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (132) | 74,2% (98) | 77,3% (102) |
| Nửa học mới (138) | 79,0% | 92,8% |
| Bộ Gemini (350) | 76,3% | 77,7% |
| kho-kiem (152) | 58,6% | 59,9% |
| tu-hoc-07-kiem 24/12 (154) | 81,8% | 83,1% |
| tu-hoc-19-kiem 24/12 (149) | 84,6% | 85,9% |
| tu-hoc-07-kiem 25/12 (147) | 80,3% | 82,3% |
| tu-hoc-02-kiem 26/12 (154) | 84,4% | 85,1% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,0 / 90,0% | 95,4 / 90,8 / 90,0% |

Mức tăng nhỏ, đừng coi là chắc chắn: 4 câu, trong đó 3 câu cùng một kiểu "đổi ngoại tệ". Hai trong 3 câu đó do Gemini đánh dấu nhập nhằng, người soát đổi sang `ngoai` sau khi quy tắc đã có; bỏ hai câu này thì nửa kiểm là 98/130 lên 100/130. Mọi bộ kiểm: không câu nào từ đúng thành sai. Các bộ cũ đã dùng để thử ngược nên không phải phép đo độc lập.

Quy tắc thêm ở vòng này:
- Tỉnh mới: gom/nhập/gộp chung với tỉnh nào, với ai chưa; giờ đổi tên thành gì; còn nguyên hay bị chia, xoá; về tỉnh nào quản lý.
- "X giờ thuộc tỉnh nào, <câu hỏi khác>": tỉnh mới chỉ là câu mở đầu, trả lời theo câu hỏi sau (nhờ vậy "bạc liêu mất tên rồi hả, lỡ cấp cứu bệnh viện ở đâu" ra khẩn cấp).
- Khẩn cấp: bị móc túi mất giấy tờ hoặc cần báo công an, bị ốm, gặp nạn, kêu cứu.
- Đi lại: từ bến xe đi các điểm trong vùng, xe buýt nội thành. Quán: "đi ăn quán nào".
- Kể dài rồi hỏi ở câu cuối: giá, giờ, mùa cũng chỉ đọc ở câu cuối. "Băng giá" không phải hỏi giá.
- "Mưa thì mặc quần áo gì, mang giày gì" là mang đồ; "tháng nào ... không bị mưa bão" là mùa.
- Mô hình không được đổi "ăn gì để không say sóng" thành hỏi món.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 226 câu nửa học của hai vòng 26/12 vào `cau-that.json`): nửa kiểm mới thêm 1 câu, bộ cũ thêm 3 câu, nhưng mẫu "X đi hướng nào nhanh" đổi sai từ đi đến sang đi lại. Đó là câu người dùng thật đã báo sai trước đây. Câu thử mẫu 96,2% xuống 95,9%. `dau.json` giữ bản cũ.

Biết mà chưa sửa: hỏi giá vé tàu, vé xe, thuê xe máy vẫn bị chấm sai nhãn `gia` (như các vòng trước). "từ sg đi đl máy bay hết bao nhiêu" gõ không dấu trả bảng chi phí của TP.HCM, sai nơi; có từ trước. Bộ sinh thêm có 25 câu CHẶN, bản đang chạy cũng 25: hay gặp nhất là "đi Đồng Tháp bằng gì" ra Tháp Bằng An (Hội An) và không nhận ra Cổng Trời Quản Bạ; cần xem ở `thuc-the.js`.

### Vòng tự học 2026-12-27 (02h, giờ Việt Nam)

349 câu mới do Gemini đặt: K1, K3, K5, K7 (140 câu) bằng gemini-4-hydrogen, 6 kiểu còn lại (209 câu) bằng gemini-3.5-flash-lite; gemini-pro-latest trả 429, gemini-4-hydrogen có lúc quá giờ chờ hoặc 503. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 4, bỏ cờ nhập nhằng 89, thêm cờ 2. Còn 315 câu: `dot/2026-12-27-02-tu-hoc-hoc.json` 155, `-kiem.json` 160.

Chia đôi trước khi soát. Quy tắc được commit chốt trước khi mở nửa kiểm; sau đó chỉ sửa 3 chỗ, đều không lấy từ nửa kiểm mới và không đổi điểm của nó: "miễn phí không mất tiền vé" (nửa học), "3 ngày 2 đêm" (thử ngược), bỏ quy tắc "tụt huyết áp".

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (160) | 77,5% (124) | 78,1% (125) |
| Nửa học mới (155) | 81,3% | 96,8% |
| Bộ Gemini (350) | 77,7% | 78,0% |
| kho-kiem (152) | 59,9% | 59,9% |
| tu-hoc-07-kiem 24/12 (154) | 83,1% | 83,1% |
| tu-hoc-19-kiem 24/12 (149) | 85,9% | 87,2% |
| tu-hoc-07-kiem 25/12 (147) | 82,3% | 83,0% |
| tu-hoc-02-kiem 26/12 (154) | 85,1% | 85,7% |
| tu-hoc-14-kiem 26/12 (132) | 77,3% | 77,3% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,8 / 90,0% | 95,4 / 90,8 / 90,0% |

**Nửa kiểm mới chỉ thêm đúng 1 câu: không phân biệt được với may rủi.** Nửa học tăng 15 điểm mà nửa kiểm gần như đứng yên, tức là quy tắc thêm tay đang khớp câu đã thấy, ít giúp câu mới. Các bộ kiểm cũ thêm 5 câu đúng, không câu nào từ đúng thành sai, nhưng đã dùng để thử ngược nên không phải phép đo độc lập.

Quy tắc:
- "khi mua hải sản / tranh / vé" gõ có dấu không còn bị hiểu là "khi mưa".
- Gõ không dấu "ve <tên tỉnh, khu> ... choi dau": "về", không phải hỏi giá vé (trừ khi câu có chữ về tiền).
- "Tổng chi phí / ngân sách / thiệt hại" là chi phí cả chuyến dù có "1 đêm", vé máy bay hay nhà nghỉ; trừ vé vào, cáp treo.
- `index.js`: "3 ngày 2 đêm" bị đọc thành "ngày 2" nên trợ lý từ chối vì tưởng hỏi vé máy bay theo ngày; đã sửa.
- Tỉnh mới: "giờ ở tỉnh nào", "giờ bị chia về đâu". Ngoài phạm vi: bảo hiểm xã hội, mua bảo hiểm y tế, mở thẻ tín dụng, sổ đỏ nhà đất.
- Đi đến: "đi từ X mất mấy tiếng", "bắt xe / đón tàu ở bến nào" dù có nhắc khách sạn. Đi lại: "bắt xe ôm".
- Chỗ ngủ: "cần tìm homestay", "đặt phòng ... khu nào". Lịch trình: "chia cung đường, chia thời gian". Mang đồ: "mặc trang phục", "mang thuốc". Món: "chỗ nào chuẩn vị", "món gì ... không bị chặt chém".
- Viết tắt: tgian, tieg.

**Đã dạy lại lớp đầu ra nhưng không dùng**: câu thử mẫu 95,6% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. `dau.json` giữ bản cũ; 128 câu nửa học vào `cau-that.json` cho lần dạy sau.

Biết mà chưa sửa: "ăn gì để không bị tụt huyết áp khi leo Fansipan" vẫn trả danh sách món (đã thử chuyển sang mang đồ nhưng câu trả lời cũng không đúng điều cần hỏi, nên bỏ). Câu hỏi mùa ở Lý Sơn vẫn bị chấm sai vì thẻ đảo, như các vòng trước.

### Vòng tự học 2026-12-27 (14h, giờ Việt Nam): không đủ cổng, không sửa app

350 câu mới do Gemini đặt, cả 10 kiểu bằng gemini-3.5-flash-lite (gemini-pro-latest hết hạn mức; gemini-4-hydrogen quá giờ chờ rồi hết hạn mức). Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 5, bỏ cờ nhập nhằng 111, thêm cờ 16. Còn 294 câu: `dot/2026-12-27-14-tu-hoc-hoc.json` 152, `-kiem.json` 142.

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm và không sửa gì sau đó. Bản sửa **không** được đưa vào app, lưu ở `dot/2026-12-27-14-de-xuat-quy-tac.patch`.

| | Đang chạy | Bản sửa thử |
|---|---|---|
| Nửa kiểm mới (142) | 80,3% (114) | 80,3% (114) (không tăng: trượt cổng) |
| Nửa học mới (152) | 83,6% | 92,8% |
| Bộ Gemini (350) | 78,0% | 78,3% |
| kho-kiem (152) | 59,9% | 59,9% |
| tu-hoc-07-kiem 24/12 (154) | 83,1% | 83,8% |
| tu-hoc-19-kiem 24/12 (149) | 87,2% | 87,2% |
| tu-hoc-07-kiem 25/12 (147) | 83,0% | 83,7% |
| tu-hoc-02-kiem 26/12 (154) | 85,7% | 85,7% |
| tu-hoc-14-kiem 26/12 (132) | 77,3% | 77,3% |
| tu-hoc-02-kiem 27/12 (160) | 78,1% | 79,4% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,8 / 90,0% | 95,4 / 90,8 / 90,0% |

Nửa kiểm: 1 câu sai thành đúng ("chỗ ngủ nào ..."), 1 câu đúng thành sai ("không biết mặc váy gì ..., đói quá thì ăn món gì": từ "mặc váy gì" mới thêm kéo sang mang đồ). Nửa học tăng 9,2 điểm mà nửa kiểm đứng yên: phần tăng là thuộc câu, chưa phải hiểu cách hỏi.

Đáng giữ trong bản vá: lỗi thật ở `A.vietTat` (`goi-y.js`), câu có "TP.HCM" bị đổi thành "TP.TP.HCM" rồi bị cắt đôi ở dấu chấm, nên "thời tiết TP.HCM hôm nay" trả lời như hỏi mùa. Vòng sau có thể áp bản vá, thu hẹp "mặc váy gì" theo câu của nửa học, rồi đo trên nửa kiểm mới của vòng đó. Biết trước: bản vá làm sai thêm 1 câu ở mỗi bộ tu-hoc-07-kiem 24/12, bộ Gemini và tu-hoc-14-kiem 26/12 (số ròng không tụt); cả 3 câu có "TP.HCM", trước đó đúng một phần do bị cắt câu.

Dạy lại lớp đầu ra (thêm 120 câu nửa học): câu thử mẫu 95,6% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. Không dùng; câu nửa học chưa thêm vào `cau-that.json`.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 74,2%, 77,5% và 80,3%, đều dưới 85%.

### Vòng tự học 2026-12-28 (02h, giờ Việt Nam)

350 câu mới do Gemini đặt: K1, K2 (70 câu) bằng gemini-4-hydrogen, 8 kiểu còn lại (280 câu) bằng gemini-3.5-flash-lite; gemini-pro-latest trả 429, gemini-4-hydrogen phần lớn trả 503 rồi hết hạn mức. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 0, bỏ cờ nhập nhằng 79, thêm cờ 11. Còn 304 câu: `dot/2026-12-28-02-tu-hoc-hoc.json` 154, `-kiem.json` 150.

Chia đôi trước khi soát. Quy tắc ý định được commit chốt trước khi mở nửa kiểm. Sau đó chỉ sửa 1 lỗi nhận dạng địa danh do bộ thử `sinh-them` báo (không lấy từ nửa kiểm, không đổi điểm của nó).

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (150) | 83,3% (125) | 85,3% (128) |
| Nửa học mới (154) | 77,9% | 92,9% |
| Bộ Gemini (350) | 78,0% | 78,6% |
| kho-kiem (152) | 59,9% | 60,5% |
| tu-hoc-07-kiem 24/12 (154) | 83,1% | 83,8% |
| tu-hoc-19-kiem 24/12 (149) | 87,2% | 87,2% |
| tu-hoc-07-kiem 25/12 (147) | 83,0% | 84,4% |
| tu-hoc-02-kiem 26/12 (154) | 85,7% | 86,4% |
| tu-hoc-14-kiem 26/12 (132) | 77,3% | 78,0% |
| tu-hoc-02-kiem 27/12 (160) | 78,1% | 80,0% |
| tu-hoc-14-kiem 27/12 (142) | 80,3% | 81,0% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,8 / 90,0% | 95,4 / 90,8 / 90,0% |
| Bộ sinh thêm (14.889) | 14.729 đúng, 25 CHẶN | 14.827 đúng, 11 CHẶN |

Nửa kiểm mới: 4 câu sai thành đúng, 1 câu đúng thành sai. Tăng ròng 3/150 câu vẫn nằm trong sai số, đừng coi là chắc chắn. Các bộ kiểm cũ đã dùng để thử ngược nên không phải phép đo độc lập.

Thay đổi:
- Đưa vào app bản vá `dot/2026-12-27-14-de-xuat-quy-tac.patch` của vòng trước, đã thu hẹp "mặc váy gì" (bỏ khi câu còn hỏi "ăn gì, món gì").
- Lỗi thật: "hồ" bỏ dấu thành "ho" (hộ) nên "đặt khách sạn gần Hồ Gươm" bị từ chối như nhờ đặt hộ; "bây giờ ... giá cả phải chăng" bị từ chối như hỏi giá hôm nay; "vườn quốc gia", "gia đình" bị đọc là hỏi giá; "hết mấy tiếng" bị đọc là hỏi chi phí.
- `index.js`: gõ tên đầy đủ của 1 địa danh có trang riêng thì trả trang đó, không lấy mục kho có tên ngắn hơn ("Bảo tàng Lịch sử TP.HCM" trước đây ra Bảo tàng Lịch sử quốc gia ở Hà Nội). Đây là phần làm bộ sinh thêm tăng 98 câu.
- `index.js`: mô hình không được đổi câu hỏi metro từ đi lại sang đi đến.
- Ngoài phạm vi: mua mảnh đất, thuê mặt bằng, đổi tiền ở đâu, sang Lào, Campuchia, Trung Quốc, Thái Lan. Tỉnh mới: "xóa tên trên bản đồ", "đổi thành tỉnh nào". Chỗ ngủ: "đặt nhà nghỉ, đặt phòng ... khu nào". Lịch trình: "lên lịch trình chi tiết", "sắp xếp ... ngày nào trước". "vs" nghĩa là "với" thì không phải so sánh. Viết tắt: bnhiu.

**Đã dạy lại lớp đầu ra nhưng không dùng**: câu thử mẫu 95,6% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. `dau.json` giữ bản cũ; 241 câu nửa học (vòng 27/12 14h và vòng này) vào `cau-that.json` cho lần dạy sau.

Biết mà chưa sửa:
- "di lai trong tp hcm an j ngon" trước đúng (món), nay ra đi lại: trước đây đúng nhờ lỗi "TP.TP.HCM" cắt đôi câu. Câu ở nửa kiểm nên không dùng để sửa.
- "đặt tour hồ Ba Bể", "đặt vé tham quan Hồ Núi Cốc bao nhiêu" vẫn bị từ chối như nhờ đặt hộ (có từ trước).
- Hỏi giá thuê xe, vé máy bay, giá phòng vẫn bị chấm sai nhãn `gia`; câu hỏi chỗ chơi ở Lý Sơn vẫn ra thẻ đảo (như các vòng trước).

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 77,5%, 80,3% và 83,3%, đều dưới 85% nhưng đang tăng dần.

### Vòng tự học 2026-12-28 (14h, giờ Việt Nam): không đủ cổng, không sửa app

350 câu mới do Gemini đặt: K3 (35 câu) bằng gemini-4-hydrogen, 9 kiểu còn lại (315 câu) bằng gemini-3.5-flash-lite; gemini-pro-latest và gemini-4-hydrogen (các kiểu khác) trả 429. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 13, bỏ cờ nhập nhằng 107, thêm cờ 16. Còn 287 câu: `dot/2026-12-28-14-tu-hoc-hoc.json` 146, `-kiem.json` 141.

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm và không sửa gì sau đó. Bản sửa **không** được đưa vào app, lưu ở `dot/2026-12-28-14-de-xuat-quy-tac.patch`.

| | Đang chạy | Bản sửa thử |
|---|---|---|
| Nửa kiểm mới (141) | 79,4% (112) | 79,4% (112) (không tăng: trượt cổng) |
| Nửa học mới (146) | 89,7% | 95,9% |
| Bộ Gemini (350) | 78,6% | 78,9% |
| tu-hoc-07-kiem 25/12 (147) | 84,4% | 85,0% |
| 11 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |
| Ngân hàng / live / ngoài dữ liệu | | 956/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

Nửa kiểm: không câu nào đổi kết quả. Đây là vòng thứ 3 trong 6 vòng gần nhất (26/12 02h, 27/12 14h, vòng này) mà quy tắc thêm tay không giúp câu mới. `npm test` không chạy lại đủ bộ vì app giữ nguyên như `main`; CI chạy các bộ thử của app.

Nội dung bản vá (lấy từ nửa học của vòng này và các vòng trước):
- "Cò bay thẳng cánh" bị đọc là "bay thẳng" nên câu hỏi giá vé ở An Giang ra đường bay.
- `index.js`: "đảo Phú Quý trực thuộc tỉnh nào" đang trả cách ra đảo, chưa nói tỉnh; bản vá trả "Đảo Phú Quý thuộc Lâm Đồng" trước.
- "Mùa này, mùa đông ... có mưa, có sương mù không" là hỏi mùa, không từ chối như hỏi thời tiết hôm nay.
- "Đi bộ nửa đêm có sao không" là an toàn; "đi bộ quanh X mất bao lâu" là đi lại; "chợ đêm X ở đâu" là chỗ chơi; "chỗ nào chơi miễn phí" không phải hỏi giá.
- Vế phủ định nhận thêm "đừng/khỏi tư vấn, gợi ý, chỉ, kể, hỏi, nhắc"; tỉnh mới nhận thêm "tỉnh X giờ là gì", "bản đồ hành chính mới ... nằm ở đâu", "thuộc tỉnh thành nào"; vé máy bay đi nước ngoài là ngoài phạm vi.

Vòng sau có thể áp bản vá rồi đo trên nửa kiểm mới của vòng đó. Điểm yếu đã biết của bản vá: "vé tàu tham quan vịnh ... bao nhiêu tiền" không còn ra bảng tổng chi phí nhưng vẫn chưa ra giá vé.

Dạy lại lớp đầu ra (thêm 113 câu nửa học, đo cùng bản vá): câu thử mẫu 94,5% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. Không dùng; câu nửa học chưa thêm vào `cau-that.json`.

Nhãn sai nhiều nhất ở nửa kiểm: `gia` 5/13 đúng (gồm lỗi chấm đã biết: hỏi giá thuê xe, vé máy bay), `khancap` 8/12, `odau` 7/11. Nửa kiểm mới tính cả câu hỏi giá thuê xe là `gia`, nên khó hơn một chút so với cách chấm chỉ xét câu trả lời.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 80,3%, 83,3% và 79,4%, đều dưới 85%.

### Vòng tự học 2026-12-29 (02h, giờ Việt Nam): không đủ cổng, không sửa app

350 câu mới do Gemini đặt: K3, K8, K10 (105 câu) bằng gemini-4-hydrogen, 7 kiểu còn lại (245 câu) bằng gemini-3.5-flash-lite; gemini-pro-latest trả 429, gemini-4-hydrogen ở các kiểu khác trả 503 hoặc quá giờ chờ. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 7, bỏ cờ nhập nhằng 81, thêm cờ 0. Còn 301 câu: `dot/2026-12-29-02-tu-hoc-hoc.json` 154, `-kiem.json` 147 (bỏ 46 câu nhập nhằng, 3 câu trùng).

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm và không sửa gì sau đó. Bản sửa thử gồm bản vá của vòng 28/12 14h cộng quy tắc mới từ nửa học. Bản này **không** được đưa vào app, lưu ở `dot/2026-12-29-02-de-xuat-quy-tac.patch` (thay cho bản vá 28/12 14h).

| | Đang chạy | Bản sửa thử |
|---|---|---|
| Nửa kiểm mới (147) | 81,6% (120) | 81,0% (119) (tụt 1 câu: trượt cổng) |
| Nửa học mới (154) | 80,5% | 95,5% |
| Bộ Gemini (350) | 78,6% | 79,4% |
| kho-kiem (152) | 60,5% | 60,5% |
| tu-hoc-07-kiem 24/12 (154) | 83,8% | 83,8% |
| tu-hoc-19-kiem 24/12 (149) | 87,2% | 87,9% |
| tu-hoc-07-kiem 25/12 (147) | 84,4% | 85,0% |
| tu-hoc-02-kiem 26/12 (154) | 86,4% | 86,4% |
| tu-hoc-14-kiem 26/12 (132) | 78,0% | 78,0% |
| tu-hoc-02-kiem 27/12 (160) | 80,0% | 81,9% |
| tu-hoc-14-kiem 27/12 (142) | 81,0% | 83,1% |
| tu-hoc-02-kiem 28/12 (150) | 85,3% | 86,0% |
| tu-hoc-14-kiem 28/12 (141) | 79,4% | 80,1% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,8 / 90,0% | 95,4 / 90,8 / 90,0% |
| Ngân hàng / live / ngoài dữ liệu | | 955/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | | 14.827 đúng, 11 CHẶN |

Nửa kiểm: chỉ 1 câu đổi kết quả, từ đúng thành sai ("bà con làm thời vụ gặt lúa bậc thang thì đi tháng mấy là lúa chín": từ "làm thời vụ" mới thêm kéo sang ngoài phạm vi). Phần lớn quy tắc mới là về ngoài phạm vi, mà nửa kiểm này bản đang chạy đã đúng 9/9 câu ngoài phạm vi, nên không còn chỗ để tăng. Các bộ kiểm cũ không câu nào từ đúng thành sai, nhưng đã dùng để thử ngược nên không phải phép đo độc lập. `npm test` không chạy đủ bộ vì app giữ nguyên như `main`; CI chạy các bộ thử của app.

Quy tắc mới trong bản vá (từ nửa học vòng này):
- Ngoài phạm vi: xin việc, tuyển người, làm thời vụ; mua rẫy, giá đất theo mét vuông; đổi tiền Yên, Baht; đi Hàn Quốc, Đài Loan, châu Âu; thuê ở theo tháng.
- "Nên chọn nhà xe nào" là đi đến; "xếp giùm thứ tự đi A với B" là lịch trình; "mua quà gì biếu" là đặc sản; "bận đồ thế nào" là mang đồ; "khám bệnh ở đâu" là khẩn cấp; "chỗ nào ngủ" là chỗ ngủ.
- "Sa Pa giờ thuộc tỉnh nào mà bắt xe ... mất mấy tiếng": trả lời vế sau chữ "mà".
- "Tuần sau lên Lào Cai lạnh thì mặc áo gì" là mang đồ, không từ chối như hỏi thời tiết theo ngày.

Thử ngược đã bắt được và sửa trước khi chốt: "Đồi Yên Ngựa", "gà đồi Tiên Yên" bị đọc thành đổi tiền Yên; "bán đồ", "lên đó" bị đọc thành "bận đồ", "lên đồ".

Vòng sau: áp bản vá rồi đo trên nửa kiểm mới của vòng đó. Câu "làm thời vụ gặt lúa" ở nửa kiểm nên không được dùng để sửa.

Dạy lại lớp đầu ra (thêm 232 câu nửa học của vòng 28/12 14h và vòng này, đo cùng bản vá): câu thử mẫu 94,5% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. Không dùng; câu nửa học chưa thêm vào `cau-that.json`.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 83,3%, 79,4% và 81,6%, đều dưới 85%. Nhưng 4 trong 7 vòng gần nhất (26/12 02h, 27/12 14h, 28/12 14h, vòng này) quy tắc thêm tay không giúp câu mới.

### Vòng tự học 2026-12-29 (14h, giờ Việt Nam)

350 câu mới do Gemini đặt: K1 (35 câu) bằng gemini-4-hydrogen, 9 kiểu còn lại (315 câu) bằng gemini-3.5-flash-lite; gemini-pro-latest trả 429, gemini-4-hydrogen ở các kiểu khác trả 429, 503 hoặc quá giờ chờ. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 9, bỏ cờ nhập nhằng 118, thêm cờ 5. Còn 311 câu: `dot/2026-12-29-14-tu-hoc-hoc.json` 158, `-kiem.json` 153 (bỏ 34 câu nhập nhằng, 5 câu trùng).

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó chỉ thu hẹp 1 quy tắc ("bỏ việc", "định cư") theo câu thử ngược tự đặt; điểm nửa kiểm không đổi.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (153) | 83,0% (127) | 85,6% (131) |
| Nửa học mới (158) | 85,4% | 94,9% |
| Bộ Gemini (350) | 78,6% | 79,4% |
| kho-kiem (152) | 60,5% | 60,5% |
| tu-hoc-07-kiem 24/12 (154) | 83,8% | 83,8% |
| tu-hoc-19-kiem 24/12 (149) | 87,2% | 87,9% |
| tu-hoc-07-kiem 25/12 (147) | 84,4% | 85,0% |
| tu-hoc-02-kiem 26/12 (154) | 86,4% | 87,0% |
| tu-hoc-14-kiem 26/12 (132) | 78,0% | 78,8% |
| tu-hoc-02-kiem 27/12 (160) | 80,0% | 81,9% |
| tu-hoc-14-kiem 27/12 (142) | 81,0% | 83,1% |
| tu-hoc-02-kiem 28/12 (150) | 85,3% | 86,0% |
| tu-hoc-14-kiem 28/12 (141) | 79,4% | 80,9% |
| tu-hoc-02-kiem 29/12 (147) | 81,6% | 83,7% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,8 / 90,0% | 95,4 / 90,8 / 90,0% |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

**Mức tăng nhỏ, đừng coi là chắc chắn.** Nửa kiểm: 4 câu sai thành đúng, không câu nào đúng thành sai. Trong đó 1 câu ("mua quà gì về biếu sếp") do người soát đổi nhãn `mang` thành `angi` khi quy tắc đã có, và câu trả lời thật vẫn chưa dùng được (trả gợi ý cặp đôi); bỏ câu này thì là 127 lên 130. Cả 3 câu còn lại là từ chối đúng câu ngoài phạm vi (xin làm hướng dẫn viên, tour Singapore, tour Nhật Bản). Các bộ kiểm cũ không câu nào từ đúng thành sai nhưng đã dùng để thử ngược nên không phải phép đo độc lập.

Đưa vào app bản vá `dot/2026-12-29-02-de-xuat-quy-tac.patch` (gồm cả bản vá 28/12 14h) cộng quy tắc mới từ nửa học vòng này:
- `index.js`: câu nhiều vế mà quy tắc đã đọc ra ý khác thì mô hình không được đổi thành tỉnh mới ("Thanh Hóa sáp nhập với tỉnh nào rồi, từ bến xe Phía Nam đi xe khách ra sao").
- "Nên đi tàu cao tốc hay bay" là đi đến; "đi A trước hay ghé B trước" là lịch trình; đều không phải so sánh 2 nơi.
- "Tối nay ... trời lạnh, quán nào mở khuya" hỏi quán, không từ chối như hỏi thời tiết theo ngày. "Mưa dầm ... thì di chuyển bằng grab hay taxi", "thuê xe ở đâu" là đi lại.
- "Bị móc túi kêu ai" là khẩn cấp; "nằm ở tỉnh nào" là tỉnh mới; "thuê xe máy ở bến xe đi lại thế nào" là đi lại; "vé bao nhiêu tiền" không còn ra tổng chi phí.
- Ngoài phạm vi: tour nước ngoài, đổi tiền tệ, thi công chức, thủ tục mở quán.
- Vế cuối chỉ kể dự định ("tính đặt phòng mà sợ hết chỗ") thì trả lời câu hỏi ở vế trước.

Thử ngược đã bắt được và sửa: "bậc thang" bị đọc thành "thời vụ ... tháng" (nên hỏi mùa lúa chín bị từ chối) và bỏ "làm thời vụ"; "bao nhiêu tiền vé khách sạn"; "tính luôn giá thuê xe"; "bỏ việc đi Đà Lạt chơi 3 ngày" bị từ chối. Ba lỗi đầu lộ ra từ các bộ kiểm cũ (bước 12), không phải nửa kiểm mới; riêng lỗi "bậc thang" sửa theo 1 câu của tu-hoc-02-kiem 29/12, nên điểm bộ đó cao hơn thực 1 câu.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 349 câu nửa học của 3 vòng gần nhất): câu thử mẫu 94,5% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. `dau.json` giữ bản cũ; câu nửa học chưa thêm vào `cau-that.json`.

Biết mà chưa sửa: hỏi giá thuê xe, giá vé tàu xe vẫn bị chấm sai nhãn `gia`; hỏi mùa ở Lý Sơn ra thẻ đảo (có dòng mùa nhưng nằm dưới cách đi); "từ trung tâm Hà Nội ra Bãi Cháy" ra đi lại.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 79,4%, 81,6% và 83,0%, đều dưới 85%.

### Vòng tự học 2026-12-29 (20h, giờ Việt Nam)

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề (#94): K1, K3, K4, K10 (140 câu) bằng gemini-4-hydrogen, 6 kiểu còn lại (210 câu) bằng gemini-3.5-flash-lite; gemini-pro-latest trả 429, gemini-4-hydrogen ở các kiểu khác trả 429, 502, 503 hoặc quá giờ chờ. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 2, bỏ cờ nhập nhằng 90, thêm cờ 3. Còn 318 câu: `dot/2026-12-29-20-tu-hoc-hoc.json` 161, `-kiem.json` 157 (bỏ 29 câu nhập nhằng, 3 câu trùng).

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó chỉ bỏ hoặc thu hẹp quy tắc theo câu thử ngược tự đặt và khi đọc lại diff, không theo câu nửa kiểm; điểm nửa kiểm không đổi.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (157) | 69,4% (109) | 70,1% (110) |
| Nửa học mới (161) | 75,8% | 93,2% |
| Bộ Gemini (350) | 79,4% | 79,4% |
| kho-kiem (152) | 60,5% | 60,5% |
| tu-hoc-07-kiem 24/12 (154) | 83,8% | 83,8% |
| tu-hoc-19-kiem 24/12 (149) | 87,9% | 88,6% |
| tu-hoc-07-kiem 25/12 (147) | 85,0% | 85,7% |
| tu-hoc-02-kiem 26/12 (154) | 87,0% | 88,3% |
| tu-hoc-14-kiem 26/12 (132) | 78,8% | 78,8% |
| tu-hoc-02-kiem 27/12 (160) | 81,9% | 83,1% |
| tu-hoc-14-kiem 27/12 (142) | 83,1% | 83,8% |
| tu-hoc-02-kiem 28/12 (150) | 86,0% | 86,0% |
| tu-hoc-14-kiem 28/12 (141) | 80,9% | 80,9% |
| tu-hoc-02-kiem 29/12 (147) | 83,7% | 83,7% |
| tu-hoc-14-kiem 29/12 (153) | 85,6% | 85,6% |
| tu-hoc-kiem vòng 1 / 2 / 3 | 95,4 / 90,8 / 90,0% | 95,4 / 90,8 / 90,0% |
| Ngân hàng / live / ngoài dữ liệu | | 956/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

Nửa kiểm theo chủ đề (vòng này không bốc trúng "ăn uống"):

| Chủ đề | Trước | Sau |
|---|---|---|
| Đi lại tại chỗ | 14/32 | 15/32 |
| Phương tiện đến nơi | 8/17 | 8/17 |
| Đặc sản | 37/49 | 37/49 |
| Làng nghề | 24/30 | 24/30 |
| Địa điểm tham quan | 26/29 | 26/29 |

**Nửa kiểm chỉ tăng 1 câu, nằm trong sai số: chưa chứng minh được là trợ lý hiểu câu mới tốt hơn.** Nửa học tăng 17 điểm mà nửa kiểm gần như đứng yên, nên phần lớn là thuộc câu. Các bộ kiểm cũ không câu nào từ đúng thành sai (thêm 7 câu đúng), nhưng đã dùng để thử ngược nên không phải phép đo độc lập.

Nửa kiểm trước khi sửa thấp hẳn các vòng trước (69,4% so với 79–83%): đề mới dồn vào chủ đề khó. Hai chủ đề yếu rõ là đi lại tại chỗ và phương tiện đến nơi, đều dưới 50%.

Thay đổi có ích thấy rõ trong câu trả lời thật:
- "Vé máy bay đi Đà Nẵng bao nhiêu tiền" trước trả tổng chi phí 3 ngày 2 đêm, nay trả khoảng giá vé trong mục đi đến. Hỏi gộp với ăn ở, khách sạn, số ngày thì vẫn ra tổng chi phí.
- "Thác Vũ Môn giá vé bao nhiêu", "làng kim hoàn Kế Môn giá vé bao nhiêu" trước trả danh sách món ăn (chữ "Môn" bị đọc là "món"), nay trả đúng địa danh.
- "Để quên ví, giấy tờ trên taxi", "khi lạc ở ..." ra số khẩn cấp.
- "Từ bến xe lên phố cổ", "từ ga về resort", "từ sân bay về thị trấn", "thuê xe máy ở đâu" ra đi lại tại chỗ.

Quy tắc khác: đi mùa nào, tầm nào trời quang (mùa); chia lịch, xin lịch trình, đi hướng nào trước (lịch trình); góc nào sống ảo (chỗ chơi); quán phở nào, làm quà mua hãng nào (ăn, đặc sản); tốn tất cả bao nhiêu, kham nổi không (chi phí); tuyển phụ bếp, trả lương, xuất khẩu nông sản, đất đang sốt (ngoài phạm vi).

Thử ngược đã bắt được và sửa:
- "vé Pù Luông bao nhiêu", "vé suối Lương bao nhiêu" bị đọc là hỏi lương; "bãi tắm nào đẹp" bị đọc là "tầm nào đẹp".
- "với tiền phòng", "với vịnh Lan Hạ" trùng "vòi tiền", "vòi vĩnh"; "chán đi gì" trùng "chân đi gì"; "tuyến phụ" trùng "tuyển phụ".
- Bỏ 2 quy tắc "xách đồ lên máy bay" và "say sóng uống thuốc gì": nhãn đúng nhưng câu trả lời chỉ là danh sách đồ mang chung, không trả lời điều được hỏi.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 480 câu nửa học của 4 vòng gần nhất): câu thử mẫu 94,4% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. `dau.json` giữ bản cũ; câu nửa học chưa thêm vào `cau-that.json`.

Biết mà chưa sửa: hỏi giá vé xe, vé tàu, giá thuê xe vẫn bị chấm sai nhãn `gia` (nửa kiểm 2/11); "ví tiền", "giấy tờ" để quên thì trả số khẩn cấp chung, chưa có cách liên hệ hãng taxi.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 81,6%, 83,0% và 69,4%.

### Vòng tự học 2026-12-30 (02h, giờ Việt Nam): không đạt bước tự duyệt, không sửa app

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề: K1–K6 (210 câu) bằng gemini-4-hydrogen, K7–K10 (140 câu) bằng gemini-3.5-flash-lite; gemini-pro-latest trả 429, gemini-4-hydrogen ở 4 kiểu cuối trả 429 hoặc 503. Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 16, bỏ cờ nhập nhằng 70, thêm cờ 2. Còn 320 câu: `dot/2026-12-30-02-tu-hoc-hoc.json` 164, `-kiem.json` 156 (bỏ 28 câu nhập nhằng, 2 câu trùng). Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó chỉ thu hẹp theo câu thử ngược tự đặt; điểm nửa kiểm không đổi. Bản sửa **không** được đưa vào app, lưu ở `dot/2026-12-30-02-de-xuat-quy-tac.patch`.

| | Đang chạy | Bản sửa thử |
|---|---|---|
| Nửa kiểm mới (156) | 78,8% (123) | 79,5% (124) |
| Nửa học mới (164) | 75,6% | 89,6% |
| Bộ Gemini (350) | 79,4% (278) | 79,7% (279) |
| tu-hoc-19-kiem 24/12 (149) | 88,6% | 89,3% |
| tu-hoc-07-kiem 25/12 (147) | 85,7% | 86,4% |
| tu-hoc-02-kiem 28/12 (150) | 86,0% | 86,7% |
| tu-hoc-14-kiem 28/12 (141) | 80,9% | 81,6% |
| tu-hoc-02-kiem 29/12 (147) | 83,7% | 84,4% |
| tu-hoc-20-kiem 29/12 (157) | 70,1% | 70,7% |
| 10 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |
| Ngân hàng / live / ngoài dữ liệu | | 955/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | | 14.827 đúng, 11 CHẶN |

Nửa kiểm theo chủ đề:

| Chủ đề | Đang chạy | Bản sửa thử |
|---|---|---|
| Đi lại tại chỗ | 9/17 | 9/17 |
| Địa điểm tham quan | 35/46 | 35/46 |
| Ăn uống | 10/13 | 11/13 |
| Đặc sản | 27/32 | 27/32 |
| Phương tiện đến nơi | 27/31 | 27/31 |
| Làng nghề | 15/17 | 15/17 |

**Vì sao không đưa vào app dù nửa kiểm tăng 1 câu.** Câu duy nhất đổi từ sai sang đúng là "đà lạt bị sáp nhập chưa, tìm nhà nghỉ gần quán ăn sáng ở đâu?". Nhãn đúng hơn (chỗ ngủ thay vì ăn), nhưng câu trả lời trước và sau giống hệt nhau và đều sai: một quán bánh xèo ở Gia Lai. Bước 12 đòi câu trả lời phải dùng được, không chỉ đúng nhãn. Sửa câu này thì phải dùng nửa kiểm, trái luật. Vậy trên câu mới, bản sửa chưa giúp người dùng thêm câu nào.

Điểm tốt của bản vá: các bộ kiểm cũ thêm 7 câu đúng, không câu nào từ đúng thành sai. Các bộ này đã dùng để chống tụt nên không phải phép đo độc lập.

Nội dung bản vá (từ nửa học vòng này):
- Câu kể từ 25 chữ, vế cuối tự nó là câu hỏi ra ý thì trả lời vế cuối, cả ý lẫn giá, giờ, mùa. Có vế nào là chuyện khẩn cấp thì giữ cách đọc cả câu.
- "vô" giọng miền Nam đọc như "vào" (trừ vô cùng, vô lý, vô tư...); "xe bus" đọc như "xe buýt".
- Khẩn cấp: bị móc túi mất ví, sơ cứu, xây xẩm, ngã khuỵu, khám chữa bệnh. Chặt chém: giữ cccd, bắt đền lỗi.
- Ngoài phạm vi: tuyển thợ lương bao nhiêu, thuê đất nông nghiệp, thuê cửa hàng theo hợp đồng, mua xe máy cũ.
- Chỗ chơi: xem múa rối ở đâu, có làng nghề nào, có chỗ nào chạy nhảy. Món: gần bến xe có đặc sản gì, thèm gì nóng. Lịch trình: xoay sao cho kịp, gom cụm nào. Chi phí: cầm chục củ có đủ không.

Thử ngược đã bắt được và sửa: "bật đèn lồng" bị đọc là "bắt đền"; "sợ bị móc túi" bị đọc là đã mất đồ; "thuê đất làm lều cắm trại"; "vô Lý Sơn" lẫn với "vô lý"; "xem mua vé" lẫn với "xem múa". Bỏ quy tắc "1 chai, 1 ổ ... bao nhiêu tiền": nhãn đúng nhưng câu trả lời ra giá vé Mũi Né.

Cũng đã thử hạ ngưỡng cho mô hình đè quy tắc (0,9 xuống 0,8 đến 0,5): nửa học mới tăng tối đa 4 câu nhưng nửa học các vòng 28–29/12 tụt 7 đến 45 câu. Giữ 0,9.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 611 câu nửa học của 5 vòng gần nhất): câu thử mẫu 94,4% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. `dau.json` và `cau-that.json` giữ bản cũ.

Biết mà chưa sửa: hỏi giá vé xe, vé tàu, thuê xe bị chấm sai nhãn `gia`, dù 4 câu thử đọc lại có 3 câu trả lời đã có khoảng giá. Đây là lỗi của cách chấm, nên sửa `cham-dot.mjs` riêng một lần rồi đo lại mọi mốc. `npm test`: phần chạy bằng Node đạt; phần trình duyệt không chạy được vì máy không có Chromium, CI chạy phần này.

Vòng sau: áp bản vá rồi đo trên nửa kiểm mới của vòng đó.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 83,0%, 69,4% và 78,8%. Chủ đề yếu nhất vẫn là đi lại tại chỗ.

### Vòng tự học 2026-12-30 (14h, giờ Việt Nam)

349 câu mới do Gemini đặt theo đề xoay 6 chủ đề, cả 10 kiểu đều bằng gemini-3.5-flash-lite (gemini-pro-latest và gemini-4-hydrogen trả 429). Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 9, bỏ cờ nhập nhằng 79, thêm cờ 9. Còn 316 câu: `dot/2026-12-30-14-tu-hoc-hoc.json` 161, `-kiem.json` 155 (bỏ 33 câu nhập nhằng). Chia đôi trước khi soát.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (155) | 81,9% (127) | 83,2% (129) |
| Nửa học mới (161) | 83,2% (134) | 91,9% (148) |
| Bộ Gemini (350) | 79,4% (278) | 79,7% (279) |
| tu-hoc-19-kiem 24/12 (149) | 88,6% | 89,3% |
| tu-hoc-07-kiem 25/12 (147) | 85,7% | 86,4% |
| tu-hoc-02-kiem 28/12 (150) | 86,0% | 86,7% |
| tu-hoc-14-kiem 28/12 (141) | 80,9% | 81,6% |
| tu-hoc-02-kiem 29/12 (147) | 83,7% | 84,4% |
| tu-hoc-20-kiem 29/12 (157) | 70,1% | 70,7% |
| tu-hoc-02-kiem 30/12 (156) | 78,8% | 79,5% |
| 10 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |
| Ngân hàng / live / ngoài dữ liệu | | 956/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

Nửa kiểm theo chủ đề:

| Chủ đề | Trước | Sau |
|---|---|---|
| Ăn uống | 10/16 | 11/16 |
| Phương tiện đến nơi | 10/15 | 10/15 |
| Đặc sản | 59/73 | 60/73 |
| Đi lại tại chỗ | 15/17 | 15/17 |
| Địa điểm tham quan | 16/17 | 16/17 |
| Làng nghề | 17/17 | 17/17 |

**Nửa kiểm chỉ tăng 2 câu, nằm trong sai số.** Không câu nào từ đúng thành sai. Đọc câu trả lời thật của cả 2 câu:
- "..., nhưng tui vẫn thích hải sản nên muốn hỏi đặc sản bánh xèo tôm nhảy ở quán nào ngon nhất và giá mỗi đĩa là bao nhiêu" (Quy Nhơn): trước báo chưa có cảnh báo chặt chém, nay ra đúng món, quán và khoảng giá trong dữ liệu.
- "nhóm bạn trẻ tụi ... tìm quán đâu bây giờ" (không nêu nơi): nhãn đúng hơn, nhưng câu trả lời trước và sau giống nhau, đều báo chưa có thông tin.

Vậy trên câu mới, người dùng được lợi thật ở 1 câu. Các bộ kiểm cũ thêm 8 câu đúng (tính cả bộ Gemini), không câu nào từ đúng thành sai, nhưng đã dùng để chống tụt nên không phải phép đo độc lập.

Đưa vào app bản vá `dot/2026-12-30-02-de-xuat-quy-tac.patch` (nội dung ghi ở vòng trước; riêng nó không tăng câu nào ở nửa học vòng này) cộng quy tắc mới từ nửa học:
- Giá 1 món ("giá một ổ bánh mì Phượng", "giá 1 tô phở ở Hà Nội") trước ra tổng chi phí cả chuyến, nay ra danh sách món kèm khoảng giá.
- "Tìm quán ..." ra ăn uống; "ăn gì để không bị ngộ độc" hỏi món, không ra số khẩn cấp.
- "Từ sân bay vào trung tâm" ra đi lại; "từ Hà Nội đi Sa Pa bằng ô tô tự lái" ra đi đến, không ra bảng thuê xe tại chỗ.
- "Lịch trình 2 ngày ... ăn uống ra sao", "lên hộ cái lịch trình", "ngày đầu tiên nên đi những điểm nào" ra lịch trình.
- "Muốn đặt phòng ... nên chọn chỗ nào" ra chỗ ngủ, không ra so sánh; "chơi khu nào" ra chỗ chơi.
- "Đừng hướng dẫn ..." là vế phủ định. "Giờ còn tên trên bản đồ không", "nằm ở huyện nào tỉnh nào", "giờ còn thuộc X hay chuyển về ..." ra tỉnh mới. Thuê xưởng, kho bãi là ngoài phạm vi.

Tự duyệt:
- Thử ngược 25.498 câu của `tests/hypotheses`, `tro-ly-1014.json` và bộ mẫu câu: 3 câu đổi ý, cả 3 đều từ sai thành đúng. Các nửa học cũ: 1 câu đổi ý ("bắt xe gì đi tìm quán ăn ngon") theo hướng xấu, đã thu hẹp quy tắc "tìm quán".
- 44 câu thử ngược tự đặt bắt được và đã sửa: "thuê xưởng gốm tự tay làm thử" bị từ chối; "thuê phòng xong nên chọn chỗ nào ăn tối" ra khách sạn; "giờ còn tên trong giấy tờ" ra tỉnh mới.
- Bỏ quy tắc "tìm chỗ nào bán bún, phở ...": nhãn đúng hơn nhưng câu trả lời kém đi (đang ra đúng món bún đậu thì thành danh sách món chung).
- Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.
- Quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó chỉ thêm loại trừ "xe gì, bằng gì" cho "tìm quán", theo 1 câu nửa học cũ; điểm nửa kiểm không đổi.
- Không có giá, giờ, số điện thoại, tọa độ, khóa hay chuỗi kết nối trong phần sửa app. Lệnh dò "bình ba" chỉ trúng "Ninh Bình bao nhiêu".

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 738 câu nửa học của các vòng 27–30/12): câu thử mẫu 94,5% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. `dau.json` và `cau-that.json` giữ bản cũ.

`npm test`: các phần chạy bằng Node đạt. Hai phần trình duyệt (`trinh-duyet.mjs`, `trang-admin.mjs`) không chạy được trên máy của vòng này, trên `main` cũng hỏng như vậy; CI chạy `trinh-duyet.mjs`, còn `trang-admin.mjs` vòng này chưa được kiểm (không sửa gì ở trang admin).

Biết mà chưa sửa: gõ không dấu "di chuyen tu san bay vao trung tam da nang" bị khớp nhầm với làng Chuyên Mỹ (Hà Nội), nên trả thông tin Hà Nội. Lỗi có từ trước, nằm ở bước tìm tên nơi (`thuc-the.js`), không phải ý định; nhánh của PR #97 cũng còn lỗi này.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 69,4%, 78,8% và 81,9%, đều dưới 85%.

### Vòng tự học 2026-12-31 (02h, giờ Việt Nam)

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề, cả 10 kiểu đều bằng gemini-4-hydrogen (gemini-pro-latest trả 429). Gọi thẳng API với cùng đề bài. Soát từng câu: không sửa nhãn nào, bỏ cờ nhập nhằng 8. Còn 340 câu: `dot/2026-12-31-02-tu-hoc-hoc.json` 175, `-kiem.json` 165 (bỏ 10 câu nhập nhằng). Chia đôi trước khi soát.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (165) | 66,1% (109) | 70,3% (116) |
| Nửa học mới (175) | 65,7% (115) | 82,9% (145) |
| Bộ Gemini (350) | 79,7% (279) | 80,3% (281) |
| tu-hoc-07-kiem 24/12 (154) | 83,8% | 84,4% |
| tu-hoc-19-kiem 24/12 (149) | 89,3% | 89,9% |
| tu-hoc-02-kiem 27/12 (160) | 83,1% | 84,4% |
| tu-hoc-02-kiem 28/12 (150) | 86,7% | 88,7% |
| tu-hoc-14-kiem 29/12 (153) | 85,6% | 86,3% |
| tu-hoc-20-kiem 29/12 (157) | 70,7% | 71,3% |
| tu-hoc-02-kiem 30/12 (156) | 79,5% | 80,8% |
| 11 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |
| Ngân hàng / live / ngoài dữ liệu | | 956/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

Nửa kiểm theo chủ đề:

| Chủ đề | Trước | Sau |
|---|---|---|
| Địa điểm tham quan | 6/16 | 6/16 |
| Đi lại tại chỗ | 18/33 | 20/33 |
| Làng nghề | 8/15 | 10/15 |
| Đặc sản | 24/33 | 25/33 |
| Phương tiện đến nơi | 24/34 | 26/34 |
| Ăn uống | 29/34 | 29/34 |

Nửa kiểm: 7 câu từ sai thành đúng, không câu nào từ đúng thành sai. Mức xuất phát thấp hơn vòng trước (66,1% so với 81,9%), có thể vì câu của gemini-4-hydrogen khó hơn flash-lite; điểm giữa các vòng không so trực tiếp được. Các bộ kiểm cũ thêm 13 câu đúng, không câu nào từ đúng thành sai, nhưng đã dùng để chống tụt nên không phải phép đo độc lập.

Thay đổi quy tắc, đều từ nửa học:
- Phần sau chữ "thì" cuối cùng tự nó là câu hỏi ra ý thì lấy ý đó ("đi ăn khuya thì nên đặt khách sạn đường nào" là chỗ ngủ). Phần trước là khẩn cấp hoặc ngoài phạm vi thì giữ cách đọc cả câu. Riêng quy tắc này đúng thêm 9 câu nửa học.
- "vs" trong câu gõ tắt thường nghĩa là "với", "và": có từ hỏi khác (bao nhiêu, bằng gì, khách sạn nào...) thì không coi là so sánh.
- Chỗ ngủ: "có homestay nào", "khách sạn đường nào, khu vực nào". Đi đến: "bắt xe kiểu gì", "đi tuyến nào nhanh". Đi lại: "bắt xe buýt hay taxi". Chặt chém: chở lòng vòng, ép mua, níu áo. Chi phí: "ăn ở đi lại hết", "ngân sách cỡ nào", "tổng chi phí gồm cả...". Lịch trình: "đi đâu trước". Mùa: "thời gian nào trong năm". Chỗ chơi: "có chỗ nào hay ho", "có làng nghề nào".
- Khẩn cấp: "gọi cấp cứu ở đâu", "nôn ói dữ quá" xét trước mọi ý; giấy tờ, balo "bốc hơi", "mất tiêu".
- Ngoài phạm vi: mua mấy sào đất, đất nông nghiệp, kiện ra tòa, mở tài khoản ngân hàng, khai báo hải quan, ship hàng ra nước ngoài.
- `index.js`: đã đọc ra khẩn cấp thì không trả thẻ gợi ý nơi đẹp. Trước đây "chạy đèo ở Hà Giang bị té gãy tay, gọi cứu hộ ở đâu" ra danh sách đèo đẹp; nay ra số khẩn cấp có sẵn trong app. Trên mọi đợt câu cũ và mới, 22 câu đổi thẻ: 19 câu ra số khẩn cấp đúng lúc, 2 câu ("Chợ Lách", "giữa đèo", không nhận ra tỉnh) ra câu "chưa có thông tin", 1 câu ("sợ mất đồ khi tắm biển thì gửi ở đâu") ra số khẩn cấp dù chỉ hỏi chỗ gửi, trước đó cũng trả sai.

Đọc câu trả lời thật của 7 câu nửa kiểm vừa chuyển sang đúng:
- Dùng được, 5 câu: giá vé làng gốm Thanh Hà, khách sạn ở Khánh Hòa, chỗ chơi ở Thái Bình, lịch trình Hà Giang (chỉ dẫn tới nút lập kế hoạch), xịt lốp trên đèo (ra số khẩn cấp).
- Không đổi, 1 câu: làng nghề ở Hà Nam, trước và sau cùng một danh sách.
- Chưa dùng được, 1 câu: "hạ long sáp nhập vô hải phòng, ... bắt xe buýt hay grab": đúng ý đi lại nhưng trả Hải Phòng thay vì Hạ Long. Lỗi nhận nơi có từ trước.

Tự duyệt:
- Thử ngược 20.275 câu của `tests/hypotheses`, `cau-that.json` và bộ mẫu câu: 5 câu đổi ý, cả 5 từ sai thành đúng.
- Khoảng 100 câu thử ngược tự đặt bắt được và đã sửa: "nước ép mua ở đâu" thành ép mua; "gửi đồ rồi qua Mỹ Khê", "mua mẫu đất sét nung" bị từ chối; "ví dụ ... mất tiêu" thành mất ví; "bị chặt chém thì báo ai ở đâu" thành chỗ ngủ. Bỏ quy tắc "sợ lạc đường" vì làm mất ý khẩn cấp của "sợ lạc đường bị té xe".
- Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.
- Quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó thu hẹp quy tắc "thì" theo 2 câu của bộ kiểm cũ bị tụt và câu tự đặt, và thêm dòng khẩn cấp ở `index.js`. Dòng này được phát hiện khi đọc câu trả lời của 1 câu nửa kiểm, nhưng lỗi có sẵn ở nhiều câu nửa học cũ và không làm đổi điểm. Điểm nửa kiểm trước và sau các sửa này đều là 116/165.
- Không thêm giá, giờ, số điện thoại, tọa độ, khóa hay chuỗi kết nối.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 879 câu nửa học của các vòng 27–31/12): câu thử mẫu 94,5% so với 96,2% của bản đang chạy, trượt cổng của `day.mjs`. `dau.json` và `cau-that.json` giữ bản cũ.

`npm test`: các phần chạy bằng Node đạt. Hai phần trình duyệt (`trinh-duyet.mjs`, `trang-admin.mjs`) hỏng trên máy của vòng này với lỗi `PROV_DATA is not defined`, trên `main` cũng hỏng y như vậy; CI chạy `trinh-duyet.mjs`, còn `trang-admin.mjs` vòng này chưa được kiểm (không sửa gì ở trang admin).

Biết mà chưa sửa:
- Câu khẩn cấp không nêu tỉnh ("bị rắn cắn ở rừng phải làm gì") ra "App chưa có thông tin này", không có 113, 115: 32 câu trong các đợt. Nên sửa riêng, vì đây là câu trả lời chứ không phải ý định.
- Địa điểm tham quan yếu nhất (6/16): phần lớn là câu kể không có từ hỏi ("mê chụp ảnh hoa cải mà sợ lên toàn thấy đất trống").
- Hỏi giá món, giá vé xe vẫn hay bị chấm sai nhãn `gia` dù thẻ trả lời có khoảng giá.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 78,8%, 81,9% và 66,1%, đều dưới 85%.

### Vòng tự học 2026-12-31 (14h, giờ Việt Nam): không đủ cổng, không sửa app

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề: K1, K2, K4, K5, K9 (175 câu) bằng gemini-4-hydrogen; K3, K6, K7, K8, K10 (175 câu) bằng gemini-3.5-flash-lite (gemini-pro-latest trả 429, gemini-4-hydrogen có lúc trả 429 hoặc 503). Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 6, bỏ cờ nhập nhằng 44, thêm cờ 6. Còn 335 câu: `dot/2026-12-31-14-tu-hoc-hoc.json` 171, `-kiem.json` 164 (bỏ 15 câu nhập nhằng). Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm, sau đó không sửa thêm.

| | Đang chạy | Bản sửa thử |
|---|---|---|
| Nửa kiểm mới (164) | 73,8% (121) | 73,8% (121) |
| Nửa học mới (171) | 73,7% (126) | 88,9% (152) |
| Bộ Gemini (350) | 80,3% (281) | 80,3% (281) |
| tu-hoc-14-kiem 26/12 (132) | 78,8% (104) | 79,5% (105) |
| tu-hoc-02-kiem 28/12 (150) | 88,7% (133) | 90,0% (135) |
| tu-hoc-14-kiem 30/12 (155) | 83,2% (129) | 84,5% (131) |
| 16 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |

Nửa kiểm theo chủ đề:

| Chủ đề | Đang chạy | Bản sửa thử |
|---|---|---|
| Phương tiện đến nơi | 20/32 | 21/32 |
| Đặc sản | 11/17 | 10/17 |
| Địa điểm tham quan | 24/33 | 24/33 |
| Ăn uống | 25/34 | 25/34 |
| Đi lại tại chỗ | 26/32 | 26/32 |
| Làng nghề | 15/16 | 15/16 |

**Vì sao không đưa vào app.** Cổng đòi nửa kiểm phải tăng. Bản sửa đúng thêm 26 câu nửa học nhưng trên nửa kiểm chỉ 1 câu thành đúng ("đổi tiền tệ ở tiệm vàng hà nội") và 1 câu thành sai ("mua keo dua ben tre lam qua thj chon loai nao ngon ma de dc bao lau": sửa "thj" thành "thì" làm vế "để được bao lâu" bị đọc là hỏi đường đi). Quy tắc khớp theo từng cụm chữ của nửa học, không giúp câu mới. Bản sửa lưu ở `dot/2026-12-31-14-de-xuat-quy-tac.patch`; `app/` và `cau-that.json` giữ nguyên.

Phần đáng giữ trong bản vá khi làm vòng sau (phải sửa lỗi "bao lâu" ở trên trước):
- Lỗi thật: "biển Quy Nhơn sợ nhất bị chặt chém" bị từ chối là ngoài phạm vi, vì bỏ tên nơi rồi thì "biển ... sợ" thành "biển số".
- Gõ thiếu "n" trước "g" ("xuog", "soc trag", "uog") đọc lại thành có "n", nên nhận ra cả tên nơi.
- "Bao nhiêu tiền một hộp, một cuốc" ra khoảng giá món, giá đi lại, không ra tổng cả chuyến.

**Mốc của `day.mjs` đã cũ, nên cổng dạy lại chặn mọi bản dạy.** Mốc 96,2% ghi ngày 24/12, trước nhiều lần sửa quy tắc. Đo hôm nay trên cùng 6.445 câu mẫu:

| | Kết hợp |
|---|---|
| Mốc trong `ket-qua.json` (24/12) | 96,2% |
| Đúng bản đang chạy (`dau.json` trong app, quy tắc hiện tại) | 94,7% |
| Dạy lại, không thêm câu nào | 94,5% |
| Dạy lại, thêm 137 câu nửa học vòng này | 94,5% |

Tức là chính bản đang chạy cũng trượt cổng này; kết luận "dạy lại làm tụt" ở các vòng 30–31/12 không đứng vững. Khoảng 1 điểm trong phần tụt là mẫu "X có chỗ nào miễn phí không" (67 câu): nhãn mẫu là giá, quy tắc nay trả chỗ chơi. Vòng này không tự đổi mốc, vì đó là nới cổng. Tuy vậy, dạy lại cũng chưa giúp câu mới: bản dạy thêm 137 câu cho nửa kiểm 121/164, bằng bản đang chạy.

Biết mà chưa sửa (thấy khi đọc câu sai của nửa kiểm, nên không được dùng để sửa trong vòng này): "đang tự chạy xe máy đổ đèo lên tam đảo thì bị trượt bánh trầy xước chảy máu nhiều quá, xung quanh vắng tanh giờ làm sao" ra đi lại thay vì số khẩn cấp. Đây là loại sai nặng nhất trong đợt.

Chưa chạy `npm test` ở máy vì `app/` và `tests/` giống hệt `main`; CI chạy bộ thử trên PR.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 81,9%, 66,1% và 73,8%, đều dưới 85%.

### Vòng tự học 2027-01-01 (02h, giờ Việt Nam)

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề (vòng này rút trúng 4 chủ đề; thiếu ăn uống và địa điểm tham quan): K1, K2, K3, K5, K7, K8, K9 (245 câu) bằng gemini-4-hydrogen; K4, K6, K10 (105 câu) bằng gemini-3.5-flash-lite (gemini-pro-latest trả 429, gemini-4-hydrogen có lúc trả 429, 503 hoặc quá giờ). Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 1, bỏ cờ nhập nhằng 38, thêm cờ 6. Còn 325 câu: `dot/2027-01-01-02-tu-hoc-hoc.json` 169, `-kiem.json` 156 (bỏ 25 câu nhập nhằng). Chia đôi trước khi soát.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (156) | 78,2% (122) | 79,5% (124) |
| Nửa học mới (169) | 72,2% (122) | 87,6% (148) |
| Bộ Gemini (350) | 80,3% (281) | 80,3% (281) |
| kho-kiem 24/12 (152) | 92 câu | 93 câu |
| tu-hoc-02-kiem 26/12 (154) | 136 | 137 |
| tu-hoc-14-kiem 26/12 (132) | 104 | 105 |
| tu-hoc-02-kiem 28/12 (150) | 133 | 135 |
| tu-hoc-14-kiem 29/12 (153) | 132 | 133 |
| tu-hoc-14-kiem 30/12 (155) | 129 | 132 |
| tu-hoc-02-kiem 31/12 (165) | 116 | 117 |
| tu-hoc-14-kiem 31/12 (164) | 121 | 122 |
| 12 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |
| Ngân hàng / live / ngoài dữ liệu | 956/961, 120/120, 20/20 | 956/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

Nửa kiểm theo chủ đề:

| Chủ đề | Trước | Sau |
|---|---|---|
| Phương tiện đến nơi | 8/17 | 8/17 |
| Đi lại tại chỗ | 35/46 | 37/46 |
| Đặc sản | 36/43 | 36/43 |
| Làng nghề | 43/50 | 43/50 |

**Nửa kiểm chỉ tăng 2 câu, nằm trong sai số.** Không câu nào từ đúng thành sai. Trên mọi đợt cũ và mới cũng không câu nào từ đúng thành sai. Các bộ kiểm cũ thêm 11 câu đúng, nhưng đã dùng để chống tụt nên không phải phép đo độc lập. Nửa học tăng 26 câu mà nửa kiểm chỉ tăng 2: phần lớn quy tắc vẫn khớp theo cụm chữ của nửa học, ít giúp câu mới.

Câu trả lời thật của nửa kiểm có đổi (5 câu, đọc hết):
- Đúng ý và dùng được, 1 câu: "...lên tới tp hà giang rồi thuê xe máy chạy đồng văn chỗ nào uy tín": trước ra vé máy bay từ TP.HCM, nay ra thuê xe máy ở Hà Giang.
- Đúng ý nhưng câu trả lời không đổi, 1 câu: "bỏ quên cái ví trên xe giờ báo công an hay gọi hãng nào": vẫn ra "App chưa có thông tin này" (lỗi ở phần trả lời, đã ghi từ vòng 31/12).
- Vẫn bị chấm sai nhãn `gia` nhưng câu trả lời bớt lạc đề, 2 câu: giá 1 cân tiêu ở Quảng Trị, giá 1 cân tỏi Lý Sơn; trước ra tổng chi phí 3 ngày từ TP.HCM, nay ra danh sách món kèm khoảng giá (chưa có đúng giá món được hỏi).
- Không đổi gì, 1 câu: giá taxi ra Gành Đá Đĩa.

Đưa vào app bản vá `dot/2026-12-31-14-de-xuat-quy-tac.patch` (nội dung ghi ở vòng trước), bỏ 2 chữ viết tắt: "thj" (làm sai câu "để được bao lâu") và "mun" (biến "Hòn Mun" thành "hòn muốn"). Cộng quy tắc mới từ nửa học:
- Câu "kể chuyện mà / cơ mà / rồi / xong + câu hỏi": phần trước không có từ hỏi, phần sau tự nó ra ý thì lấy phần sau ("bắt xe ôm dễ ợt cơ mà mùa nào nước hồ xanh" là hỏi mùa). Phần trước có người té, bị thương thì giữ cách đọc cả câu.
- Giá 1 món (1 lạng, 1 hộp...) và giá taxi, xe điện không ra tổng cả chuyến nữa.
- Khẩn cấp: "quên cái ví trên taxi, giờ báo ai". Chặt chém: gài bẫy, hay bị lừa; gõ không dấu "lừa bán đắt" không đọc thành "bán đất".
- Mang gì: đóng gói sao, thùng xốp cỡ nào, mặc nổi không. Lịch trình: ngày 1 đi đâu ngày 2 đi đâu, đi đâu trước đâu sau. Đi đến: ra bến nào, đi xe gì ra đảo, tầm bao nhiêu tiếng.
- Chỗ chơi: có trò gì chơi, mua gốm, tranh, nón ở đâu. Ăn: ghé đâu ăn, uống. Chỗ ngủ: đặt biệt thự khu nào. Mùa: biển mùa này sóng lớn không. Tỉnh mới: giờ thành đặc sản tỉnh nào, bị gộp vào tỉnh khác. Ngoài phạm vi: làm thợ lương tháng mấy triệu, mua xe tải.

Tự duyệt:
- Thử ngược 20.018 câu của `tests/hypotheses`, `cau-that.json` và bộ mẫu câu: 2 câu đổi ý. 1 câu từ sai thành đúng; 1 câu ("tới ga Lào Cai ... đi xe buýt lên Sa Pa ... đón ở bến nào") từ đi lại thành đi đến, đọc lại thấy hợp lý hơn.
- 14.889 câu sinh thêm: không câu nào đổi câu trả lời.
- Bắt được và đã sửa: "mun" làm hỏng "đi Hòn Mun bằng gì"; "lương bao nhiêu" bắt nhầm vé Pù Luông, Suối Lương, Đỉnh Pha Luông; "cứu hộ ở bến nào" thành đi đến; "lương tháng công chức có gánh nổi không" bị từ chối; "1 hộp giá bao nhiêu" đang ra đúng giá thì thành danh sách món.
- 58 câu tự đặt: 10 câu còn sai, đều sai từ trước, không câu nào do vòng này gây ra. Đáng chú ý: "say nắng ngất xỉu ... giờ gọi ai" bị đọc là ngoài phạm vi.
- Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.
- Quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó chỉ thu hẹp 4 chỗ (mun, lương, giá 1 món) theo bộ thử và các đợt cũ. Điểm nửa kiểm trước và sau các lần thu hẹp đều là 124/156.
- Không thêm giá, giờ, số điện thoại, tọa độ, khóa hay chuỗi kết nối.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 150 câu nửa học): câu thử mẫu 94,8% so với mốc 96,2%, trượt cổng của `day.mjs`. Mốc này đã cũ (xem vòng trước), nhưng dạy lại cũng không cho lợi rõ: nửa kiểm 125/156 so với 124, bộ Gemini 280 so với 281. `dau.json` và `cau-that.json` giữ bản cũ.

`npm test`: các phần chạy bằng Node đạt hết. Hai phần trình duyệt không chạy được vì máy không có Chromium; CI chạy `trinh-duyet.mjs`, còn `trang-admin.mjs` vòng này chưa được kiểm (không sửa gì ở trang admin).

Biết mà chưa sửa:
- Câu khẩn cấp không nhận ra tỉnh vẫn ra "App chưa có thông tin này", không có 113, 115. Đây là việc đáng làm trước nhất, nhưng thuộc phần trả lời.
- Hỏi giá 1 món cụ thể ra danh sách món chung, không ra đúng món.
- Phương tiện đến nơi yếu nhất (8/17).

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 66,1%, 73,8% và 78,2%, đều dưới 85%.

### Vòng tự học 2027-01-01 (14h, giờ Việt Nam): tự duyệt không đạt, không sửa app

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề (đủ cả 6): K1, K2, K4, K5, K6 (175 câu) bằng gemini-4-hydrogen; K3, K7, K8, K9, K10 (175 câu) bằng gemini-3.5-flash-lite (gemini-pro-latest trả 429, gemini-4-hydrogen có lúc trả 429 hoặc 503). Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 1, bỏ cờ nhập nhằng 47, thêm cờ 2. Còn 307 câu: `dot/2027-01-01-14-tu-hoc-hoc.json` 164, `-kiem.json` 143 (bỏ 42 câu nhập nhằng, 1 câu trùng). Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.

Chia đôi trước khi soát; quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó chỉ thu hẹp theo câu thử ngược tự đặt, điểm nửa kiểm không đổi (114).

| | Đang chạy | Bản sửa thử |
|---|---|---|
| Nửa kiểm mới (143) | 79,0% (113) | 79,7% (114) |
| Nửa học mới (164) | 73,2% (120) | 92,1% (151) |
| Bộ Gemini (350) | 80,3% (281) | 81,1% (284) |
| tu-hoc-07-kiem 24/12 (154) | 130 | 131 |
| tu-hoc-14-kiem 26/12 (132) | 105 | 106 |
| tu-hoc-14-kiem 27/12 (142) | 119 | 120 |
| tu-hoc-02-kiem 28/12 (150) | 135 | 136 |
| tu-hoc-14-kiem 28/12 (141) | 115 | 117 |
| tu-hoc-20-kiem 29/12 (157) | 112 | 113 |
| tu-hoc-02-kiem 30/12 (156) | 126 | 130 |
| tu-hoc-14-kiem 30/12 (155) | 132 | 133 |
| tu-hoc-02-kiem 31/12 (165) | 117 | 119 |
| tu-hoc-14-kiem 31/12 (164) | 122 | 125 |
| tu-hoc-02-kiem 01/01 (156) | 124 | 126 |
| 10 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |
| Ngân hàng / live / ngoài dữ liệu | 956/961, 120/120, 20/20 | 955–956/961 (*), 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

(*) Hai lần chạy ra 956, lần cuối ra 955 với câu chậm nhất 125 ms lúc máy đang chạy song song; mục này tính quá 100 ms là sai.

Nửa kiểm theo chủ đề:

| Chủ đề | Đang chạy | Bản sửa thử |
|---|---|---|
| Đi lại tại chỗ | 19/32 | 19/32 |
| Địa điểm tham quan | 12/16 | 13/16 |
| Phương tiện đến nơi | 25/31 | 25/31 |
| Làng nghề | 13/16 | 13/16 |
| Đặc sản | 26/30 | 26/30 |
| Ăn uống | 18/18 | 18/18 |

**Vì sao không đưa vào app.** Số đo đủ cổng bước 10, nhưng trượt bước 12 (câu vừa đúng phải có câu trả lời dùng được). Câu duy nhất thành đúng là "ở Lạng Sơn mùa này, ngoài chợ Đông Kinh thì có hang động chùa chiền nào đáng ghé": nhãn đúng, nhưng câu trả lời vẫn là thẻ chợ Đông Kinh, đúng nơi người hỏi đã loại ra. Câu này ở nửa kiểm nên không được dùng để sửa. Một câu nữa của nửa kiểm đổi câu trả lời theo hướng tốt (giá vé tàu Nghệ An đi Đà Nẵng: trước ra tổng chi phí chuyến đi, nay ra bảng vé tới Đà Nẵng) nhưng vẫn bị chấm sai nhãn `gia`. Nửa học tăng 31 câu mà nửa kiểm tăng 1: phần lớn vẫn là thuộc câu.

Bản sửa lưu ở `dot/2027-01-01-14-de-xuat-quy-tac.patch`; `app/` và `cau-that.json` giữ nguyên. **Vòng sau nên áp bản vá này trước (`git apply`), rồi đo trên nửa kiểm mới của vòng đó.** Các bộ kiểm cũ thêm 22 câu đúng, không câu nào từ đúng thành sai; quy tắc không lấy từ các bộ này, nhưng chúng đã dùng để chống tụt (đã nới lại 3 chỗ vì chúng) nên không phải phép đo độc lập.

Phần đáng giữ nhất trong bản vá là các lỗi chung, không phải cụm chữ:
- `MUA_RE` trong `y-dinh.js` lấy dòng "mùa" đầu tiên của bảng. Các vòng trước thêm dòng hẹp lên đầu nên nó không còn là dòng chung: "tự lái ô tô ... tháng nào dễ đi nhất" ra thuê xe. Bản vá lấy dòng cuối.
- "vs" nghĩa là "với" ("2 vợ chồng vs bé") bị đọc là so sánh 2 nơi.
- "nôn mửa thì" bỏ dấu thành "mưa thì": người bị ngộ độc hỏi cấp cứu lại nhận gợi ý chơi khi trời mưa.
- "Thuê xe máy hết bao nhiêu", "vé xe, tàu cao tốc hết bao nhiêu" ra tổng chi phí 3 ngày; bản vá đưa về bảng giá thuê xe, bảng vé.
- Mô hình không được đổi "thuộc tỉnh nào" sang chỗ chơi, món ăn, hay đổi "vạch lộ trình" sang đường đi: trên nửa học của mọi vòng, mô hình đè kiểu này sai cả 5 lần.
- Khẩn cấp: bể lốp, xẹp lốp, kêu ai giúp, thuốc nào trị.

Tự duyệt bản vá:
- Thử ngược 18.779 câu của `tests/hypotheses`, `cau-that.json` và bộ mẫu câu: 9 câu đổi ý, đọc lại đều hợp lý hơn.
- 117 câu tự đặt, bắt được và đã sửa: "phố cổ Đồng Văn mùa nào đẹp" thành hỏi chỗ chơi ("cổ Đồng" đọc thành "có động"); "đưa vào viện bảo tàng nào", "nhờ ai giúp chụp ảnh", "gọi ai đến đón" thành khẩn cấp; "từ Đà Nẵng vào phố cổ Hội An bằng gì" thành đi lại tại chỗ; "Trung Quốc thu nhỏ ở Sài Gòn" bị từ chối.
- Chưa sửa trong bản vá: "vs" ở gần cuối câu (sau nó dưới 4 chữ) vẫn bị đọc là so sánh; "chạy grab thu nhập bao nhiêu" bị từ chối đúng nhưng nêu lý do là thời tiết.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 134 câu nửa học): câu thử mẫu 94,8% so với mốc 96,2%, trượt cổng của `day.mjs` (mốc đã cũ, xem vòng 31/12 14h). `dau.json` giữ bản cũ.

Biết mà chưa sửa (thấy khi đọc câu sai của nửa kiểm, không được dùng để sửa trong vòng này): "để quên nguyên cái túi đựng căn cước trên xe buýt" ra đi lại thay vì số khẩn cấp. Đi lại tại chỗ yếu nhất (19/32), phần lớn là câu kể vòng vo không có từ hỏi.

`npm test` của bản vá: các phần chạy bằng Node đạt; chưa chạy hai phần trình duyệt. PR này không đổi `app/` và `tests/`, CI chạy bộ thử trên PR.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 73,8%, 78,2% và 79,0%, đều dưới 85%.

### Vòng tự học 2027-01-02 (02h, giờ Việt Nam)

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề (đủ cả 6): 9 kiểu (315 câu) bằng gemini-4-hydrogen; K6 (35 câu) bằng gemini-3.5-flash-lite vì gemini-4-hydrogen quá giờ (gemini-pro-latest trả 429). Gọi thẳng API với cùng đề bài. Soát từng câu: sửa nhãn 1, bỏ cờ nhập nhằng 30. Còn 342 câu: `dot/2027-01-02-02-tu-hoc-hoc.json` 176, `-kiem.json` 166 (bỏ 8 câu nhập nhằng). Chia đôi trước khi soát.

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (166) | 71,7% (119) | 75,3% (125) |
| Nửa học mới (176) | 70,5% (124) | 89,2% (157) |
| Bộ Gemini (350) | 80,3% (281) | 81,4% (285) |
| tu-hoc-07-kiem 24/12 (154) | 130 | 131 |
| tu-hoc-14-kiem 26/12 (132) | 105 | 106 |
| tu-hoc-14-kiem 27/12 (142) | 119 | 120 |
| tu-hoc-02-kiem 28/12 (150) | 135 | 136 |
| tu-hoc-14-kiem 28/12 (141) | 115 | 117 |
| tu-hoc-02-kiem 29/12 (147) | 124 | 125 |
| tu-hoc-20-kiem 29/12 (157) | 112 | 115 |
| tu-hoc-02-kiem 30/12 (156) | 126 | 130 |
| tu-hoc-14-kiem 30/12 (155) | 132 | 133 |
| tu-hoc-02-kiem 31/12 (165) | 117 | 119 |
| tu-hoc-14-kiem 31/12 (164) | 122 | 125 |
| tu-hoc-02-kiem 01/01 (156) | 124 | 126 |
| tu-hoc-14-kiem 01/01 (143) | 113 | 114 |
| 9 bộ kiểm cũ còn lại | | không đổi số câu đúng ở bộ nào |
| Ngân hàng / live / ngoài dữ liệu | 956/961, 120/120, 20/20 | 956/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |

Nửa kiểm theo chủ đề:

| Chủ đề | Trước | Sau |
|---|---|---|
| Phương tiện đến nơi | 8/17 | 10/17 |
| Đặc sản | 16/33 | 17/33 |
| Làng nghề | 25/34 | 26/34 |
| Ăn uống | 26/33 | 28/33 |
| Địa điểm tham quan | 29/33 | 29/33 |
| Đi lại tại chỗ | 15/16 | 15/16 |

Nửa kiểm: 6 câu từ sai thành đúng, không câu nào từ đúng thành sai. Mức tăng 6 câu trên 166 vẫn nhỏ. Nửa học tăng 33 câu mà nửa kiểm tăng 6, tức phần lớn quy tắc vẫn khớp cụm chữ của nửa học. Các bộ kiểm cũ không câu nào từ đúng thành sai; chúng đã dùng để chống tụt (2 chỗ phải thu hẹp vì chúng) nên không phải phép đo độc lập.

Câu trả lời thật của nửa kiểm có đổi (7 câu, đọc hết):
- Dùng được ngay, 2 câu: giá thuê ca nô qua Đảo Bé (trước ra cách đi Lý Sơn, nay ra khoảng giá có sẵn trong app); quán cao lầu ở Hội An (trước bị từ chối vì có chữ "xin việc", nay ra danh sách món).
- Đúng loại thông tin nhưng dữ liệu là của khu lân cận, app có ghi rõ, 3 câu: mang gì và ăn gì khi đi Tam Đảo (dữ liệu TP Việt Trì), mùa đi Hà Giang (dữ liệu TP Tuyên Quang).
- Không đổi, 1 câu: "ra bãi cháy ... có cần đem áo gió": nhãn đúng, nhưng vẫn "App chưa có thông tin này" vì không nhận ra Bãi Cháy.
- Vẫn sai, 1 câu: chỗ tự làm lồng đèn ở Hội An vẫn ra một quán ăn ở Gia Lai (khớp nhầm tên "Quán An").

Đưa vào app bản vá `dot/2027-01-01-14-de-xuat-quy-tac.patch` (nội dung ghi ở vòng trước), cộng thay đổi mới từ nửa học.

Sửa chung:
- Vế phủ định gõ liền không có dấu phẩy được tách ra: "k hỏi thuê xe giá sao nha xếp giùm lộ trình", "đừng chỉ đường nữa hỏi giá", "k quan tâm giá chỉ hỏi tháng nào".
- Vế cuối chỉ nói lý do hỏi ("hỏi trước để biết đường...") thì lấy vế có câu hỏi.
- "Lạnh giá", "giá rét" không phải hỏi giá; "vang ve" gõ không dấu không phải "vé"; "k tốn vé" không phải hỏi giá vé.
- Giá 1 thứ (1 cành, 1 bộ, 1 phần...) không ra tổng chi phí cả chuyến.

Thêm cụm từ:
- Chặt chém: tráo hàng, hàng lởm, mua nhầm hàng giả, "có an toàn không hay có cướp giật". Tỉnh mới: thuộc tỉnh hay thành phố nào, tên địa phương mới là gì.
- Ngoài phạm vi: giấy phép vệ sinh, mở xưởng, gửi hàng ra nước ngoài, lớp dạy nghề để mở tiệm, mấy lô đất mặt tiền.
- Chỗ ngủ: tìm chỗ ngủ, ở chơi mấy ngày chọn khu nào. Mùa: né khoảng thời gian nào. Chi phí: găm trong túi cỡ nào. Chỗ chơi: có chỗ nào đẹp để dừng chụp ảnh, làng nghề ghé chỗ nào xem làm. Ăn: chỉ chỗ ăn, kiếm quà quê về biếu. Đi lại: đạp xe sang, tay lái yếu, xe buýt nội thành hay thuê xe máy. Mang: mang lên máy bay có cần giấy tờ, giới hạn.

Tự duyệt:
- Thử ngược 16.441 câu của `tests/hypotheses`, `cau-that.json` và bộ mẫu câu: 8 câu đổi ý, đều do bản vá vòng trước, đọc lại đều hợp lý hơn ("cao bằng có hang động nào đẹp" trước không ra ý, nay ra chỗ chơi). Các nửa học và nửa kiểm cũ: không câu nào từ đúng thành sai.
- 88 câu tự đặt, bắt được và đã sửa: "cặp vợ chồng", "1 con nhỏ đi ... hết bao nhiêu" thành giá 1 món; chữ "nha" của "Nha Trang" bị đọc là từ đệm nên cắt sai câu; "mấy lô đất ruộng bậc thang" bị từ chối; "mua trà về biếu giá bao nhiêu" mất ý hỏi giá; "mua ở đâu cho khỏi nhầm hàng giả" thành chặt chém; "giấy phép con đèo".
- Chưa sửa, có từ trước: "vừa bị trộm mất ví, ở đó có an toàn không báo ai" ra chặt chém thay vì khẩn cấp; "bị sứa đốt thuốc gì bôi" ra chỗ chơi.
- Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.
- Quy tắc được commit chốt trước khi mở nửa kiểm. Sau đó chỉ thu hẹp 2 chỗ theo câu tự đặt; điểm nửa kiểm trước và sau đều là 125/166.
- Không thêm giá, giờ, số điện thoại, tọa độ, khóa hay chuỗi kết nối.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 138 câu nửa học): câu thử mẫu 94,8% so với mốc 96,2%, trượt cổng của `day.mjs` (mốc đã cũ, xem vòng 31/12 14h). `dau.json` và `cau-that.json` giữ bản cũ.

`npm test`: các phần chạy bằng Node đạt hết. Hai phần trình duyệt hỏng trên máy của vòng này với lỗi `PROV_DATA is not defined`; riêng `trinh-duyet.mjs` đã thử trên `main` và hỏng y như vậy. CI chạy `trinh-duyet.mjs`; `trang-admin.mjs` chưa được kiểm (không sửa gì ở trang admin).

Biết mà chưa sửa: 11 câu hỏi mùa đi Lý Sơn ở các nửa học cũ bị chấm sai dù thẻ đảo đã có dòng "Mùa"; đây là lỗi của cách chấm. Đặc sản (17/33) và phương tiện đến nơi (10/17) yếu nhất, phần lớn là câu kể vòng vo không có từ hỏi.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 78,2%, 79,0% và 71,7%, đều dưới 85%.

### Vòng tự học 2027-01-02 (14h, giờ Việt Nam)

350 câu mới do Gemini đặt theo đề xoay 6 chủ đề (đủ cả 6): 8 kiểu (280 câu) bằng gemini-4-hydrogen; K6, K10 (70 câu) bằng gemini-3.5-flash-lite (gemini-pro-latest trả 429, gemini-4-hydrogen có lúc trả 429, 503). Gọi thẳng API với cùng đề bài. Chia đôi trước khi soát. Còn 333 câu: `dot/2027-01-02-14-tu-hoc-hoc.json` 173, `-kiem.json` 160 (bỏ 17 câu nhập nhằng). Câu đã sửa nhãn nằm trong `-goc.json` (trường `ly_do`): phần lớn là bỏ cờ nhập nhằng đặt thừa ở K6 và đổi nhãn gõ sai "dilen" thành `diden` hoặc `dilai`; 2 câu đổi hẳn nhãn ("ăn gì để không bị chặt chém" thành `angi`, câu cuối hỏi giá vé xe buýt thành `gia`).

| | Trước | Sau |
|---|---|---|
| Nửa kiểm mới (160) | 73,1% (117) | 76,9% (123) |
| Nửa học mới (173) | 80,3% (139) | 94,2% (163) |
| Bộ Gemini (350) | 81,4% (285) | 81,4% (285) |
| Cộng 23 bộ kiểm cũ (3433) | 2840 | 2884 |
| 2026-12-24-07-tu-hoc (154) | 131 | 135 |
| 2026-12-24-19-tu-hoc (149) | 134 | 136 |
| 2026-12-24-kho (152) | 93 | 99 |
| 2026-12-24-tu-hoc-2 (130) | 118 | 120 |
| 2026-12-24-tu-hoc-3 (130) | 117 | 118 |
| 2026-12-26-02-tu-hoc (154) | 137 | 141 |
| 2026-12-26-14-tu-hoc (132) | 106 | 107 |
| 2026-12-27-02-tu-hoc (160) | 135 | 136 |
| 2026-12-27-14-tu-hoc (142) | 120 | 122 |
| 2026-12-28-02-tu-hoc (150) | 136 | 137 |
| 2026-12-29-02-tu-hoc (147) | 125 | 126 |
| 2026-12-29-14-tu-hoc (153) | 133 | 134 |
| 2026-12-29-20-tu-hoc (157) | 115 | 120 |
| 2026-12-30-02-tu-hoc (156) | 130 | 132 |
| 2026-12-31-02-tu-hoc (165) | 119 | 121 |
| 2026-12-31-14-tu-hoc (164) | 125 | 129 |
| 2027-01-01-02-tu-hoc (156) | 126 | 128 |
| 2027-01-01-14-tu-hoc (143) | 114 | 116 |
| 2027-01-02-02-tu-hoc (166) | 125 | 126 |
| 4 bộ kiểm cũ còn lại | | không đổi số câu đúng |
| Ngân hàng / live / ngoài dữ liệu | 956/961, 120/120, 20/20 | 956/961, 120/120, 20/20 |
| Bộ sinh thêm (14.889) | 14.827 đúng, 11 CHẶN | 14.827 đúng, 11 CHẶN |
| Câu thật từ diễn đàn (161) | 153, 0 CHẶN | 153, 0 CHẶN |

Nửa kiểm theo chủ đề:

| Chủ đề | Trước | Sau |
|---|---|---|
| Địa điểm tham quan | 10/16 | 11/16 |
| Phương tiện đến nơi | 19/30 | 19/30 |
| Đi lại tại chỗ | 10/15 | 10/15 |
| Đặc sản | 23/32 | 27/32 |
| Làng nghề | 27/34 | 28/34 |
| Ăn uống | 28/33 | 28/33 |

Nửa kiểm: 6 câu từ sai thành đúng, không câu nào từ đúng thành sai. Mức tăng 6 câu trên 160 vẫn nhỏ. Các bộ kiểm cũ thêm 44 câu đúng, nhưng chúng đã dùng để chọn ngưỡng và chống tụt nên không phải phép đo độc lập.

**Lỗi chung tìm được (đáng giá nhất vòng này):** app viết đủ "ko", "j", "bn", "ks" trước khi hiểu câu, rồi so với câu gõ thô mà mô hình đã đoán; hai câu khác chữ nên gợi ý của mô hình bị bỏ, đúng ở nhóm câu teencode cần nó nhất. Nay so cả với bản đã viết đủ, chỉ cho lấp chỗ trống, không cho đè quy tắc. Tương tự, chữ "giờ" nghĩa là "bây giờ" từng bị đọc là hỏi giờ mở cửa và chặn gợi ý ("Bình Định giờ là tỉnh gì").

Quy tắc mới từ nửa học:
- "vs trẻ con", "vs gia đình" là "với", không phải so sánh 2 nơi. Vế cuối chỉ là lời đồn ("nghe nói ở đó chặt chém lắm") thì lấy vế có câu hỏi.
- Trời mưa mà hỏi công an, bệnh viện hay mua gì ăn thì không ra gợi ý trú mưa.
- Mang: xách, gửi đồ lên máy bay; gói sao cho khỏi dập; thủ sẵn, đem theo cái gì. Chỗ ngủ: chỗ nào ngủ bù, ngủ lại khu nào. Đi đến: limousine, xe khách bắt ở đâu. Chi phí: cả chuyến bao nhiêu, có đủ xoay không. Chặt chém: kéo tay đòi chở. Chỗ chơi: ra đâu chơi. Tỉnh mới: đổi địa giới, đặc sản tỉnh nào. Ngoài phạm vi: ôm lô đất, trọ nguyên căn, đổi sang ngoại tệ.
- Giá 1 ký, 1 hộp "mấy trăm, mấy chục" ra danh sách món có khoảng giá, không ra tổng cả chuyến.

Một thay đổi ở phần trả lời: hỏi mang đồ lên máy bay thì app nói thẳng chưa có quy định, chỉ người hỏi xem mục Hành lý của hãng. Trước đó app đưa danh sách đồ đi chơi hoặc đường đi, không dùng được. Câu trả lời này không chứa số hay quy định nào.

Tự duyệt:
- Thử ngược 16.323 câu của `tests/hypotheses`, `cau-that.json` và bộ mẫu câu: 2 câu đổi ý, cả 2 từ không ra ý thành đúng ("phú quốc cần đem theo gì", "thái bình đổi địa giới chưa").
- Khoảng 100 câu tự đặt. Bắt được và đã sửa: "phu quoc ok ko mn" ra chỗ ngủ, "cát bà giờ sao rồi mn" ra thuộc tỉnh nào (nay câu dưới 8 chữ cần mô hình tin từ 0,85); "đủ xoay xe ở đèo" thành chi phí; "1 kg hành lý" thành món ăn; "cả chuyến chạy bao nhiêu km" thành chi phí; "kẹo tay" thành chặt chém; "cần mang gì khi đi máy bay ra Côn Đảo" phải giữ danh sách đồ.
- Bộ câu thật từ diễn đàn bắt được 1 lỗi nặng: "update tình hình hoa hoét" ra số khẩn cấp. Đã sửa: câu viết tắt phải có chữ chỉ chuyện nguy mới ra khẩn cấp.
- Đọc câu trả lời của cả 6 câu nửa kiểm vừa đúng: 5 câu dùng được (2 câu trong đó là lời nói thẳng app chưa có quy định hành lý). 1 câu chưa trọn: "thác Đứng tháng mấy nước trong" trước ra số khẩn cấp, nay ra danh sách thác, hồ quanh Đồng Xoài nhưng chưa trả lời tháng.
- Đọc lại ngẫu nhiên 30 câu: không câu nào sai nhãn.
- Quy tắc được commit chốt trước khi mở nửa kiểm (117 lên 123). Sau đó có sửa tiếp: nâng ngưỡng cho câu ngắn và câu có "giờ", bắt thêm "xách lên máy bay" viết liền (theo câu tự đặt), và câu trả lời hành lý. Câu trả lời hành lý được thêm sau khi đọc câu trả lời của nửa kiểm, dù nửa học cũng có lỗi này. Điểm nửa kiểm cuối vẫn là 123.
- Không có giá, giờ, số điện thoại, tọa độ, khóa hay chuỗi kết nối trong phần sửa app.

**Đã dạy lại lớp đầu ra nhưng không dùng** (thêm 139 câu nửa học): câu thử mẫu 94,8% so với mốc 96,2%, trượt cổng của `day.mjs` lần thứ 4 liền. `dau.json` và `cau-that.json` giữ bản cũ.

`npm test`: các phần chạy bằng Node đạt hết. Hai phần trình duyệt hỏng trên máy của vòng này với lỗi `PROV_DATA is not defined`; chạy trên `main` cũng hỏng y như vậy. CI chạy `trinh-duyet.mjs`; `trang-admin.mjs` chưa được kiểm (không sửa gì ở trang admin).

Biết mà chưa sửa:
- Nhãn `gia` bị chấm sai dù câu trả lời đúng (giá thuê xe ra bảng giá thuê xe, giá 1 món ra danh sách món). Đây là lỗi cách chấm; vì vậy điểm thật cao hơn số trong bảng.
- Câu viết tắt mà mô hình đoán sai thì nay ra sai ý thay vì thẻ tổng quan, ví dụ hỏi làng đan lát ở Bến Tre ra món ăn; "côn đảo có sóng đt ko" ra đường đi.
- "Mang mắm ruốc bằng máy bay về Sài Gòn" vẫn ra đường đi.

Chưa bão hòa theo luật: nửa kiểm trước khi sửa của 3 vòng gần nhất là 79,0%, 71,7% và 73,1%, đều dưới 85%.

## Đổi đề đặt câu (02/01/2027)

Chủ dự án yêu cầu đặt câu hỏi khác. Đề cũ bắt Gemini đóng vai người khó tính nhất và gài bẫy; câu dài, giống câu đố. Trung vị 23 chữ, trong khi 161 câu thật từ diễn đàn có trung vị 8 chữ.

- `de.txt`: viết như người Việt bình thường hỏi; mỗi lần kèm 10 câu thật ngẫu nhiên từ `tests/hypotheses/cau-hoi-that.json` làm mẫu giọng, câu chép nguyên văn bị bỏ.
- `kieu.txt`: 8 kiểu theo tình huống T1–T8. 10 kiểu gài bẫy cũ chuyển sang `kieu-kho.txt`, mỗi vòng lấy ngẫu nhiên 2 kiểu.
- `dat-cau.py`: gọi thẳng API, 4 kiểu song song, xoay đủ 6 chủ đề mỗi vòng (trước đây bốc ngẫu nhiên, có thể lặp).

Thử 80 câu kiểu T1, T2, T5, T7: trung vị 13 chữ; trợ lý bt-v69 đúng 56/80 (70%) theo nhãn Gemini **chưa soát**. Câu dễ đọc hơn nhưng điểm không cao hơn, tức là trợ lý còn sai ở câu thường ngày, nhất là câu của người đang ở nơi đó (T5: 11/20). Không dùng 80 câu này để sửa quy tắc hay làm nửa kiểm.

## Theo dõi sau khi đưa lên

- Tỷ lệ "Chưa đúng" trên câu có dùng mô hình (`res.ml` khác rỗng) so với câu chỉ dùng quy tắc. Mô hình làm tệ hơn thì nâng `NGUONG` (0 lên 0,5) trong `day.mjs`, hoặc tắt hẳn: xóa `<script src="ai/y-dinh-ml.js">` khỏi `index.html`.
- Cặp nhầm nhiều nhất từ `day.mjs` là việc của lần dạy sau: thêm mẫu câu tách 2 nhãn đó.

## Khi nào làm lại mô hình (hiếm)

Chỉ khi dữ liệu đổi nhiều tên mới (thêm tỉnh, khu) hoặc muốn thử mô hình khác: `python cat-tu-vung.py` (cần Python, `transformers`, `torch`, `onnx`, `onnxruntime`; tải mô hình gốc từ huggingface.co) ra `mo-hinh-gon/`, thử bằng `node day.mjs ./mo-hinh-gon`, tốt hơn thì chép vào `app/ai/ml/v2/y-dinh/`, đổi `MH` trong `app/ai/y-dinh-ml.js` sang `v2/` (thư mục mới vì `v1/` được trình duyệt giữ 1 năm).

## Số đo (23/12/2026)

Câu thử: 5.476 câu sinh từ 30% mẫu câu không dùng để dạy. Cách gộp đo đúng như app chạy.

| | Trước | Bản đang dùng |
|---|---|---|
| Chỉ quy tắc | 66,6% | 77,6% |
| Chỉ mô hình | 71,6% | 71,7% |
| Kết hợp | 73,0% | 91,6% |

Sau đợt hỏi thử 23/12 (câu thử tăng lên 6.445 câu vì thêm mẫu câu): quy tắc 84,9%, mô hình 77,9%, kết hợp 94,0%.

Cả 2 cột đã dạy thêm 1.346 câu từ từ khóa quy tắc và câu hỏi thật trong bộ thử, cùng 26 mẫu câu tuyến đường/lộ trình. "Trước" gộp kiểu cũ: mô hình tin ≥ 0,5 mới lấp chỗ trống, tin ≥ 0,9 mới đè quy tắc. Bản đang dùng: mô hình lấp mọi chỗ quy tắc bỏ trống, không đè; sửa các lỗi quy tắc ("về", "tiện", "già" bị hiểu là hỏi giá; "chụp ảnh ở đâu" thành hỏi chỗ ngủ; đi bộ, xe ôm, mất đồ, an toàn, tỉnh mới); dạy câu người dùng báo sai ("đà lạt đi hướng nào nhanh"). Các lỗi quy tắc này lộ ra từ chính câu thử, nên phần tăng của "chỉ quy tắc" (66,6% lên 77,6%) đo trên câu đã nhìn thấy, không phải câu mới hoàn toàn. Đã thử và bỏ: SetFit dạy lại cả mô hình, 65,9%.

Bộ thử trợ lý có và không có mô hình bằng nhau: ngân hàng 956/961, live 120/120, ngoài dữ liệu 20/20, sinh thêm 14.726/14.889, diễn đàn 153/161, gợi ý 66/66. Trình duyệt (Chromium, máy 4 lõi): 20–45 ms mỗi câu. Độ đúng trên câu người dùng thật chưa đo được: mới có 1 câu thật đã duyệt.
