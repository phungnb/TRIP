# Vòng tự học (chạy theo lịch, 2 lần/ngày, tự gộp)

Mỗi lần một phiên Claude Code chạy theo lịch làm đúng các bước dưới đây, rồi **mở PR, đợi CI xanh và tự gộp** (chủ dự án cho phép ngày 24/12/2026: "em canh tự duyệt pr và gộp luôn giúp anh"). Chỉ gộp khi đủ cổng ở bước 10 và CI `kiem-tra`, `sinh-gon` đều success.

## Luật

- Bão hòa: nếu 3 vòng liền nửa kiểm mới đã ≥ 85% trước khi sửa, ghi vào PR "đã bão hòa với câu Gemini, cần câu người dùng thật" và chỉ gom câu, không sửa app.
- Từ vòng đầu tiên sau 02/01/2027 dùng đề mới (câu giống người thật). Điểm không so trực tiếp được với các vòng trước; bão hòa đếm lại từ vòng đó và chỉ tính nhóm T. Bảng PR ghi riêng điểm nhóm T (giống thật) và nhóm K (gài bẫy); ưu tiên sửa lỗi nhóm T.

- Chỉ dạy **ý định** (hiểu câu hỏi muốn gì). Không thêm giá, giờ, số điện thoại hay tọa độ; không dùng câu trả lời của Gemini. Không có Bình Ba, Bình Hưng.
- Nhãn Gemini gán **phải được soát từng câu** trước khi dùng. Câu nào hiểu được theo 2 nhãn thì đặt `nhap_nhang: true` (bị bỏ), đừng cố gán.
- Nửa kiểm **không bao giờ** được dùng để sửa quy tắc hay dạy. Chỉ đọc nửa học khi sửa.
- Nếu một bước hỏng mà không sửa được trong phiên (hết hạn mức Gemini, cài thư viện lỗi), mở PR chỉ có báo cáo ghi rõ bước hỏng, hoặc không mở PR nếu không có gì mới.

## Các bước

Từ gốc repo, nhánh mới `tro-ly-tu-hoc-<yyyy-mm-dd>-<hh>` tạo từ `main` mới nhất. Nếu còn PR tự học cũ đang mở (vòng trước hỏng giữa chừng), đóng nó lại bằng một bình luận ghi lý do rồi làm từ `main`; không chồng lên.

1. **Cài.** `cd tools/y-dinh-ml && npm install`, `cd tests && npm install` nếu cần.
2. **Câu người dùng thật (nếu có).** Nếu biến `BT_DB_URL` có sẵn: `node tools/hoc/lay-gop-y.mjs`, rồi `node tools/y-dinh-ml/cho-duyet.mjs`. Câu "Chưa đúng" vì hiểu sai Ý: soát, gán nhãn, đưa vào nửa học (`node them-cau.mjs`). Không có biến thì bỏ qua.
3. **Gemini đặt câu.** `tools/hoi-gemini/kho/dat-cau.sh /tmp/gem-tuan` (khoảng 5–10 phút, 35 câu × 10 kiểu: 8 kiểu T1–T8 giống người dùng thật trong `kieu.txt`, 2 kiểu gài bẫy K lấy ngẫu nhiên trong `kieu-kho.txt`). Có kiểu nào "KHÔNG lấy được" thì chạy lại đúng lệnh đó, kiểu đã có được giữ nguyên. Được dưới 150 câu thì ghi vào báo cáo và vẫn làm tiếp với số đã có.
4. **Soát nhãn.** Chia đôi trước: gắn `"nua": "hoc"` / `"kiem"` xen kẽ trong từng kiểu, soát nửa học, làm bước 6, commit chốt quy tắc rồi mới mở và soát nửa kiểm. Đọc từng câu trong `/tmp/gem-tuan/tat-ca.json`, sửa `y` sai, đặt `nhap_nhang: true` cho câu mơ hồ, ghi `ly_do` cho câu đã sửa. Rồi `node chia-dot.mjs /tmp/gem-tuan/tat-ca.json dot/<ngày>-tu-hoc` (tự bỏ câu trùng các đợt trước).
5. **Đo trước.** Ghi cả độ đúng theo từng `chu_de` (ăn uống, đặc sản, đi lại tại chỗ, phương tiện đến nơi, địa điểm tham quan, làng nghề) vào bảng PR; chủ đề nào thấp nhất thì ưu tiên sửa trước. `node cham-dot.mjs dot/<ngày>-tu-hoc-hoc.json` và `...-kiem.json`. Chấm luôn `dot/2026-12-24-gemini-kiem.json` và các `dot/*-kiem.json` cũ để làm mốc chống tụt.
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
    - Nếu sửa `app/` thì tăng `VER` trong `app/sw.js`.
    - Mở PR vào `main`. Đầu PR là bảng trước/sau: nửa kiểm mới, bộ Gemini, các bộ kiểm cũ, npm test; rồi các câu đã sửa nhãn; rồi rủi ro lớn nhất.
12. **Tự duyệt như người duyệt PR** (bắt buộc trước khi gộp; ghi kết quả vào một mục "Tự duyệt" trong mô tả PR):
    - Đọc toàn bộ `git diff origin/main` của `app/`. Mỗi regex thêm vào `y-dinh.js` phải thử ngược: tìm trong `tests/hypotheses` và `dot/` 5 câu có chứa từ đó mà nhãn khác, chấm lại. Regex làm sai câu nào thì bỏ hoặc thu hẹp.
    - Lấy ngẫu nhiên 30 câu đã gán nhãn của vòng này, tự đọc lại từng câu như người lạ: nhãn có đúng ý người hỏi không. Sai từ 3 câu trở lên thì soát lại cả đợt.
    - Kiểm không có giá, giờ, số điện thoại, tọa độ, Bình Ba, Bình Hưng, khóa hay chuỗi kết nối trong diff (`git diff origin/main | grep -niE "binh ba|binh hung|bình ba|bình hưng|AIza|postgres://"`).
    - Đọc lại câu trả lời thật của trợ lý cho 10 câu nửa kiểm vừa chuyển từ sai sang đúng: câu trả lời phải dùng được, không chỉ đúng nhãn.
    - Có điểm nào chưa ổn thì sửa rồi chạy lại bước 9–10. Sửa không được thì không gộp.
13. **Tự gộp.** Đợi check-runs của commit đầu PR (`gh api repos/phungnb/TRIP/commits/<sha>/check-runs`, hỏi lại mỗi 60 giây, tối đa 30 phút).
    - `kiem-tra` và `sinh-gon` đều success: `gh api -X PUT repos/phungnb/TRIP/pulls/<n>/merge -f sha=<sha> -f merge_method=squash`.
    - Một check failure: đọc log, sửa nếu là lỗi của vòng này rồi push (tối đa 2 lần). Không sửa được thì để PR mở, ghi lý do, không gộp.
    - Không bao giờ tắt, bỏ qua test để cho xanh; không force-push.
14. **Sau khi gộp.** Đợi 3 phút, `curl -s https://buitrip.com/sw.js | head -3` phải thấy `VER` mới (nếu vòng này sửa app). Không thấy thì ghi vào PR đã gộp; không tự hoàn tác.

Ghi chú: mục bank 2 trong bộ thử phụ thuộc tốc độ máy (>100 ms là SAI), thỉnh thoảng 955/956 dao động; đó không phải tụt.
