#!/bin/bash
# Gemini đặt câu để dạy và kiểm trợ lý: 8 kiểu giống người dùng thật (kieu.txt) + 2 kiểu gài bẫy lấy ngẫu nhiên (kieu-kho.txt).
# Dùng: tools/hoi-gemini/kho/dat-cau.sh <thư mục ra> [số câu mỗi kiểu, mặc định 35]. Chạy lại thì bỏ qua kiểu đã có tệp.
# Chỉ thử vài kiểu: BT_KIEU=T1,T5 dat-cau.sh ...   Đổi model: BT_GEMINI_MODELS="a b"
exec python3 "$(cd "$(dirname "$0")" && pwd)/dat-cau.py" "$@"
