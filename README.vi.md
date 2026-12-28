# Workflow C: dữ liệu và thực nghiệm

Repo này là nguồn cho các số liệu trong bài báo *Human-First, Agent-Assisted Unit Testing* của Nhóm 10, môn SE113.

## Đã có thực nghiệm nào

| Thực nghiệm | Trạng thái |
|---|---|
| 1. Chạy bộ test có sẵn, đo độ phủ | Đã chạy 21/11/2026, chạy lại 28/12/2026 |
| 2. Mutation testing trên bộ test đó | Đã chạy 21/11/2026, chạy lại 28/12/2026 |
| 3. Đi thử trên PhoneFormat | Ví dụ minh họa, không phải kết quả |
| 4. Nghiên cứu chính của Workflow C (B1 đến B5) | **Chưa chạy** |

Thực nghiệm 1 và 2 đo bộ test có sẵn, không phải kết quả của Workflow C. RQ1 đến RQ4 chưa có câu trả lời.

Hai lần chạy cho cùng kết quả: 42/42 test đạt, độ phủ dòng 89,97%, độ phủ nhánh 80,45%, mutation score 71,71%, cả 350 mutant cùng trạng thái.

## Kiểm số liệu

Cần Node.js 20 trở lên, không phải cài thêm gì. Mục 7 đến 12 cần mạng.

```
npm run verify
```

Chỉ xem một vài nguồn: `node scripts/verify.mjs 1 7`. Nguồn của từng con số: [SOURCES.md](SOURCES.md).

## Chạy lại thực nghiệm

```
npm run setup
npm run coverage
npm run mutation
npm run compare
```

`mutation` mất khoảng 5 phút trên máy 12 luồng. Kết quả nằm ở `output/`. Mô tả từng thư mục và các lưu ý: [README.md](README.md).
