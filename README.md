# ARCH Competition — Competition Radar & Calendar

Website: https://khoinekbayyyy-max.github.io/arch-os/

## Đối tượng
Theo dõi cơ hội cho **sinh viên kiến trúc năm 3 đang học tại Việt Nam**.
Không đánh đồng hạng mục sinh viên với chương trình chuyên nghiệp của cùng một giải thưởng.

## Quy tắc màu
- **Đỏ** (`year3_eligible`): thể lệ/hạng mục gần nhất được xác minh có thể cho phép sinh viên năm 3 tham gia. Không có nghĩa mùa mới đã mở.
- **Xanh biển** (`not_year3`): giới hạn đồ án tốt nghiệp, sinh viên đang học ở quốc gia khác hoặc yêu cầu công trình chuyên nghiệp.
- **Xám** (`needs_review`): chưa đủ chứng cứ để kết luận. Không tự ép sang màu đỏ hoặc xanh.
- Mục đã kết thúc hẳn (ví dụ Holcim Foundation Awards sau vòng cuối năm 2025) được đánh dấu lịch sử, không gắn mốc năm sau.

## Hai lớp thời gian
1. **Ngày trên ô Calendar:** cần có `verified: true`, `deadline.date`, và URL nguồn. Nếu có giờ/múi giờ, dùng `deadline.isoUtc` để đổi đúng sang giờ Việt Nam.
2. **Mùa theo dõi:** `watchMonths` dùng lịch sử từ danh mục cuộc thi để nhắc kiểm tra tháng, **không phải lịch công bố của năm hiện tại**.

Dữ liệu hiện có **25 nguồn/hạng mục** (gồm 2 workshop bị ẩn khỏi lịch cuộc thi), trong đó bốn mùa giải có mốc ngày xác minh và AMP có hai mốc nộp sớm thông báo bổ sung. FAD 2026 có nguồn đăng hạn 15/12/2026 và một nguồn khác nêu 29/12/2026; chưa đưa thành hạn chắc chắn.

## Phân loại tiêu biểu
- ASDA: thể lệ ASDA 2026 cho sinh viên kiến trúc/nội thất từ năm 2 trở lên.
- TADA NEXTGEN: có hạng mục cho sinh viên, nhưng Architectural Home of the Year không tương đương NEXTGEN.
- NZ Timber Design Awards Student Design: sinh viên năm 3 tại New Zealand được tham gia, **sinh viên tại Việt Nam không đáp ứng điều kiện trường học**.
- Loa Thành và Tamayouz Graduation Projects: cần đồ án tốt nghiệp.
- Holcim Foundation Awards: BTC thông báo chương trình Awards kết thúc chu kỳ cuối năm 2025, **không tự dự đoán có mùa 2028**.

## Hệ thống nguồn
- `data/catalog.json`: danh mục kèm `eligibilityClass`, `eligibilityBasis`, `eligibilitySource`, `watchMonths`.
- `data/discoveries.json`: liên kết tiềm năng mới do bộ quét phát hiện, **chưa tự động xác minh**.
- `data/status.json`: trạng thái quét.
- `scripts/scan.py`: trình quét các nguồn công khai.
- `.github/workflows/competition-radar.yml`: GitHub Actions theo lịch **21:33 giờ Việt Nam**, có thể trễ theo chính sách GitHub.

## Giới hạn
GitHub Pages là hosting tĩnh. Bộ quét chỉ tạo đầu mối cần kiểm chứng, không thể tự xác nhận thể lệ, hạn nộp hoặc năm học. Muốn đưa mùa mới vào Calendar phải cập nhật `catalog.json` từ trang BTC sau khi xác minh. Không có tài khoản, backend, AI cố vấn hoặc cơ chế tự nộp bài.

Mã nguồn v0.2 cũ được lưu trong lịch sử Git; thay đổi giao diện không xóa `localStorage` cũ.


## Mốc xanh lá dự kiến theo mùa trước
- Mốc **xanh lá** chỉ là tham khảo từ ngày lịch sử, không phải lịch BTC công bố cho năm mới. Giao diện dùng nhãn **DỰ KIẾN · MÙA CŨ**.
- Một số nguồn công bố ngày chính xác của mùa 2026: ASDA 04/01/2026; AYDA 01/12/2026; INSPIRELI 30/06/2026 (ngày gia hạn); ARCASIA 10/06/2026 (hạn nộp đến hội thành viên, Việt Nam có thể khác); Tamayouz Graduation 16/08/2026. Lịch dự kiến 2027 đối chiếu ngày/tháng từ đó và không mặc định giờ chốt.
- Các cuộc thi còn lại có khoảng tháng tham khảo trong tệp gốc **CÁC CUỘC THI KIẾN TRÚC DÀNH CHO SINH VIÊN.docx**: tạo **dải xanh theo tháng** trên Calendar, tuyệt đối không tự chọn một ngày làm hạn nộp.
- Màu đỏ/xanh biển/xám **vẫn dùng cho điều kiện tham gia** ở các mốc chính thức và thẻ thông tin; màu xanh lá chỉ thể hiện **độ chắc chắn của lịch**.
- Không tạo mốc dự kiến cho workshop không được chọn, cuộc thi đã chấm dứt hoặc thiếu cả dữ liệu tháng lẫn ngày lịch sử.
- Khi có thông báo mùa mới đã xác minh, các mốc xanh tương ứng phải được thay bằng mốc chính thức.

Nguồn tham chiếu lịch sử:
- [American Standard công bố ASDA 2026](https://www.americanstandard.com.vn/press-room/american-standard-design-award-2026-calling-apac-design-students-to-reimagine-the-bathroom)
- [AYDA Việt Nam 2026](https://ayda.com.vn/thiet-ke-kien-truc/)
- [INSPIRELI](https://www.inspireli.com/en/)
- [ARCASIA 2026 theo JIA](https://jia-intl.org/2026-4-23/)
- [Tamayouz Graduation Projects](https://tamayouz-award.com/architecture-graduation-projects-award/)
