### AI Challenge 06

1. Mục tiêu

Xây dựng Coverage Engine để đánh giá
yêu cầu bồi thường dựa trên nhiều rule
độc lập và có khả năng mở rộng.

2. Kiến trúc

CoverageCalculator
    ↓
CoverageRule[]
    ↓
WaitingPeriodRule
AnnualLimitRule
VisitLimitRule

3. Lý do chọn Rule Engine Pattern

Mỗi rule có trách nhiệm duy nhất.

Khi có rule mới
(NetworkRule, ProviderRule,...)

không cần sửa CoverageCalculator.

4. Áp dụng SOLID

SRP
Mỗi rule chỉ xử lý một nghiệp vụ.

OCP
Có thể thêm rule mới
không sửa code hiện tại.

DIP
CoverageCalculator phụ thuộc
CoverageRule interface
thay vì implementation.

5. Testing Strategy

Unit Test:
- WaitingPeriodRule
- AnnualLimitRule
- VisitLimitRule

Integration Test:
- CoverageCalculator

Coverage engine đã được kiểm thử với:
- Failure cases
- Boundary cases
- Happy path

6. Trade-offs

Hiện tại rule chạy tuần tự.

Ưu điểm:
- Đơn giản
- Dễ đọc
- Dễ debug

Nhược điểm:
- Khi rule tăng lên rất nhiều
  có thể cần pipeline hoặc
  rule engine framework chuyên biệt.

