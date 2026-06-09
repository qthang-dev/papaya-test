### AI Challenge 06

1/ Muc tieu
Xac dinh so tien chi tra cho 1 yeu cau boi thuong (Claim)

Ket qua chi tra phu thuoc vao nhieu dieu kien cua Policy nhu:
+ Waiting Period
+ Annual Limit
+ Visit Limit
+ Co-pay (percentaged va fixed)
+ Deductible

Moi dieu kien co the anh huong den viec Claim duoc chap thuan hay tu choi

2/ Bai toan khong chi don gian la 1 phep tinh duy nhat, 1 Claim phai di qua nhieu buoc kiem tra nghiep vu khac nhau
 + Kiem tra waiting period
 + Kiem tra visit limit
 + kiem tra annual limit
 + Tinh toan co-pay (percentaged va fixed)
 + Tinh toan deductible
 + Tra ve coverage result

 => Neu toan bo logic viet trong 1 ham lon: viec bao tri va mo rong se tro nen kho khan

 Giai phap: tach tung nghiep vu thanh cac Rule doc lap

3/ Design Principles
 + Single Responsibility Principle
 + Open/Closed Principle
    ++ De mo rong them nhieu Rule moi
    ++ De kiem thu (Unit Test)
    ++ De giai thich ket qua xu ly

 + Moi Rule chi chiu trach nhiem cho mot nghiep vu duy nhat, vd:
    ++ WaitingPeriodRule chi kiem tra Waiting Period
    ++ AnnualLimitRule chi kiem tra Annual Limit

4/ Kien truc giai phap
- Domain Model
    + Member
    + Policy
    + Claim
    + CoverageResult
- Rule Layer
    + WaitingPeriodRule
    + AnnualLimitRule
    + VisitLimitRule
    + DeductibleRule
    + CopayRule
- Service Layer
CoverageCalculator se bao gom cac buoc
    + Nhan Claim Request
    + Thuc thi cac rule
    + Tong hop ket qua
    + Tra ve CoverageResult
P/s: CoverageCalculator khong chua nghiep vu chi tiet cua tung rule

5/ Luong xu ly
B1: Tao CoverageContext tu du lieu dau vao
B2: CoverageCalculator thuc thi lan luot cac CoverageRule
B3: Neu mot Rule tra ve ket qua Rejected thi dung xu ly
B4: Neu tat ca Rule hop le, tinh toan Coverage Amount
B5: Tra ve CoverageResult

6/ Testing
Moi Rule se duoc kiem thu doc lap bang Unit Test, vd:
WaitingPeriodRule
    + Claim duoc tao truoc khi het Waiting Period, exptected result: reject
    + Claim duoc tao sau Waiting Period, exptected result: approved

7/ Huong mo rong
Thiet ke hien tai cho phep bo sung them nhieu Policy Rule moi ma khong can sua doi CoverageCalculator
=> Chi can tao Rule moi implement CoverageRule interface va dang ky vao Rule Engine

