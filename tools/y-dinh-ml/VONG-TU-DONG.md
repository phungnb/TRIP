# Vòng tự học (chạy theo lịch, 2 lần/ngày)

Mỗi lần một phiên Claude Code chạy theo lịch làm đúng các bước dưới đây, rồi **cập nhật PR cuộn và dừng**. Phiên này không bao giờ tự gộp PR: chủ dự án duyệt rồi nhắn "gộp".

## Luật

- Bão hòa: nếu 3 vòng liền nửa kiểm mới đã ≥ 85% trước khi sửa, ghi vào PR "đã bão hòa với câu Gemini, cần câu người dùng thật" và chỉ gom câu, không sửa app.

- Chỉ dạy **ý định** (hiểu câu hỏi muốn gì). Không thêm giá, giờ, số điện thoại hay tọa độ; không dùng câu trả lời của Gemini. Không có Bình Ba, Bình Hưng.
- Nhãn Gemini gán **phải được soát từng câu** trước khi dùng. Câu nào hiểu được theo 2 nhãn thì đặt `nhap_nhang: true` (bị bỏ), đừng cố gán.
- Nửa kiểm **không bao giờ** được dùng để sửa quy tắc hay dạy. Chỉ đọc nửa học khi sửa.
- Nếu một bước hỏng mà không sửa được trong phiên (hết hạn mức Gemini, cài thư viện lỗi), mở PR chỉ có báo cáo ghi rõ bước hỏng, hoặc không mở PR nếu không có gì mới.

## Các bước

Từ gốc repo. **PR cuộn:** mọi vòng dồn vào một PR duy nhất, để chủ dự án gộp khi nào tiện mà không phải duyệt từng vòng.

- Tìm PR đang mở có nhánh bắt đầu bằng `tro-ly-tu-hoc-cuon`. Có thì checkout nhánh đó và `git merge origin/main`. Nếu xung đột, ưu tiên bản của `main` cho `app/ai/ml/` và chạy lại từ bước 7.
- Không có thì tạo nhánh mới `tro-ly-tu-hoc-cuon-<yyyy-mm-dd>` từ `main`.
- Mỗi vòng là một commit mới (không amend, không force-push). Thêm một dòng vào bảng trong mô tả PR.

1. **Cài.** `cd tools/y-dinh-ml && npm install`, `cd tests && npm install` nếu cần.
2. **Câu người dùng thật (nếu có).** Nếu biến `BT_DB_URL` có sẵn: `node tools/hoc/lay-gop-y.mjs`, rồi `node tools/y-dinh-ml/cho-duyet.mjs`. Câu "Chưa đúng" vì hiểu sai Ý: soát, gán nhãn, đưa vào nửa học (`node them-cau.mjs`). Không có biến thì bỏ qua.
3. **Gemini đặt câu.** `tools/hoi-gemini/kho/dat-cau.sh /tmp/gem-tuan` (khoảng 10–30 phút, 35 câu × 10 kiểu). Được dưới 150 câu thì ghi vào báo cáo và vẫn làm tiếp với số đã có.
4. **Soát nhãn.** Đọc từng câu trong `/tmp/gem-tuan/tat-ca.json`, sửa `y` sai, đặt `nhap_nhang: true` cho câu mơ hồ, ghi `ly_do` cho câu đã sửa. Rồi `node chia-dot.mjs /tmp/gem-tuan/tat-ca.json dot/<ngày>-tu-hoc` (tự bỏ câu trùng các đợt trước).
5. **Đo trước.** `node cham-dot.mjs dot/<ngày>-tu-hoc-hoc.json` và `...-kiem.json`. Chấm luôn `dot/2026-12-24-gemini-kiem.json` và các `dot/*-kiem.json` cũ để làm mốc chống tụt.
6. **Sửa quy tắc từ nửa học.** `node cham-dot.mjs dot/<ngày>-tu-hoc-hoc.json --sai`. Sửa `app/ai/y-dinh.js` (từ khóa, phủ định), `app/ai/goi-y.js` (viết tắt) cho các lỗi lặp lại thành nhóm, không vá từng câu. Câu tốt của nửa học đưa vào `cau-that.json` (trừ nhãn `ngoai` và `gia`).
7. **Dạy lại lớp đầu ra.** `node xuat-du-lieu.mjs && node day.mjs`. Đây là cách mặc định, vì người dùng chỉ tải lại `dau.json` khoảng 20 KB.
8. **Dạy lại thân SetFit: tối đa 1 lần/tháng** (chỉ khi `git log` của tháng này chưa có commit đổi `app/ai/ml/v1/`). Người dùng phải tải lại khoảng 19 MB nên không làm hằng tuần. Cách làm như vòng 3–4 trong `QUY-TRINH.md`:
   - Cài venv: `pip install setfit==1.2.* onnx onnxruntime scikit-learn` (torch bản CPU).
   - Dạy: `python sf-train.py /tmp/sf-than`.
   - Cắt từ vựng: `python cat-tu-vung.py /tmp/sf-than /tmp/y-dinh-N`.
   - Chép `tokenizer_config.json` và `special_tokens_map.json` từ thư mục mô hình cũ sang.
   - Đặt mô hình mới vào `app/ai/ml/v1/y-dinh-N`, xoá bản cũ, đổi tên ở mọi chỗ (`grep -rn y-dinh-3 app tests tools`).
   - Chạy lại `node day.mjs`.

   Chỉ giữ thân mới nếu nửa kiểm tăng ít nhất 2 điểm so với chỉ dạy lớp đầu ra.
9. **Kiểm toàn bộ.** `node dua-len.mjs` (tự trả lại nếu tụt), `cd tests && npm test`. Nếu đổi thân thì kiểm thêm trên Chromium: `(cd app && python3 -m http.server 8765 &); node tools/y-dinh-ml/thu-trinh-duyet.cjs`.
10. **Cổng mở PR.** Đủ cả 4 điều kiện:
    - nửa kiểm mới tăng;
    - `gemini-kiem` không tụt quá 1 điểm;
    - các `*-kiem.json` cũ không tụt quá 1 điểm;
    - `npm test` đạt hết.

    Không đủ thì bỏ thay đổi app, chỉ giữ các tệp `dot/` và báo cáo.
11. **Phát hành.**
    - Thêm 1 mục "Vòng tự học <ngày>" vào `QUY-TRINH.md`, gồm bảng số trước/sau và các thay đổi quy tắc.
    - Trước khi commit: `git checkout tests/hypotheses/ket-qua-bank.csv`; xoá `tools/buitrip-ai/__pycache__`, `tools/hoi-gemini/ra` và `tools/y-dinh-ml/checkpoints`.
    - Tăng `VER` tối đa 1 lần cho cả PR cuộn (nếu nhánh đã tăng so với `main` thì thôi).
    - Push lên nhánh PR cuộn (hoặc mở PR mới). Mô tả PR giữ bảng mỗi vòng một dòng: ngày, số câu mới, nửa kiểm trước→sau, bộ Gemini, bộ kiểm cũ, npm test.

Ghi chú: mục bank 2 trong bộ thử phụ thuộc tốc độ máy (>100 ms là SAI), thỉnh thoảng 955/956 dao động; đó không phải tụt.
