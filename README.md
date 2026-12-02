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
- Một số nguồn công bố ngày chính xác của mùa 2026: ASDA 04/01/2026; AYDA 01/12/2026; ARCASIA 10/06/2026 (hạn nộp đến hội thành viên, Việt Nam có thể khác); Tamayouz Graduation 16/08/2026. Lịch dự kiến 2027 đối chiếu ngày/tháng từ đó và không mặc định giờ chốt.
- Các cuộc thi còn lại có khoảng tháng tham khảo trong tệp gốc **CÁC CUỘC THI KIẾN TRÚC DÀNH CHO SINH VIÊN.docx**: tạo **dải xanh theo tháng** trên Calendar, tuyệt đối không tự chọn một ngày làm hạn nộp.
- Màu đỏ/xanh biển/xám **vẫn dùng cho điều kiện tham gia** ở các mốc chính thức và thẻ thông tin; màu xanh lá chỉ thể hiện **độ chắc chắn của lịch**.
- Không tạo mốc dự kiến cho workshop không được chọn, cuộc thi đã chấm dứt hoặc thiếu cả dữ liệu tháng lẫn ngày lịch sử.
- Khi có thông báo mùa mới đã xác minh, các mốc xanh tương ứng phải được thay bằng mốc chính thức.

Nguồn tham chiếu lịch sử:
- [American Standard công bố ASDA 2026](https://www.americanstandard.com.vn/press-room/american-standard-design-award-2026-calling-apac-design-students-to-reimagine-the-bathroom)
- [AYDA Việt Nam 2026](https://ayda.com.vn/thiet-ke-kien-truc/)
- [INSPIRELI — lịch gia hạn theo khu vực](https://www.inspireli.com/en/awards/photogallery?country=61) (châu Á có thời hạn muộn hơn, nên **không dự đoán ngày chính xác**)
- [ARCASIA 2026 theo JIA](https://jia-intl.org/2026-4-23/)
- [Tamayouz Graduation Projects](https://tamayouz-award.com/architecture-graduation-projects-award/)

## Bản cải tiến sử dụng hằng ngày (v1.1)
- Trang Radar hiện toàn bộ cuộc thi có thể theo dõi, không giấu những cuộc thi chưa có deadline sau bộ lọc «đang mở».
- Lọc Tất cả / Phù hợp năm 3 / Có hạn chính thức / Chưa có lịch mới / Không phù hợp / Đã lưu.
- Có thể **lưu** cuộc thi vào trình duyệt. Danh sách lưu không đồng bộ đa thiết bị; không lưu mật khẩu.
- Calendar giữ một lớp màu cho **điều kiện** (đỏ năm 3, xanh dương không đủ điều kiện, xám chưa xác minh) và **xanh lá cho mốc lịch dự kiến từ mùa trước**. Không gắn ngày tùy tiện cho cuộc thi chỉ biết khoảng tháng.
- Có thể chọn **chỉ xem năm 3**; cả ô ngày, dải tháng và thẻ bên dưới đều được lọc.
- Tải tệp **.ics** chỉ chứa deadline *chính thức* có giờ/múi giờ rõ; không xuất ngày dự kiến hoặc thời điểm chưa xác nhận giờ.
- Hiện trạng thái nguồn quét, số nguồn lỗi và ngày quét. Quét quá 48 giờ sẽ cảnh báo. Khi GitHub Pages không tải được dữ liệu, trang có thể mở **bản lưu trên thiết bị** với cảnh báo không còn cập nhật.

### Chất lượng nguồn và vận hành
- 14 nguồn được khai báo trong `scripts/scan.py`, gồm nguồn quốc tế và trường kiến trúc/đơn vị tổ chức tại Việt Nam.
- Hệ thống lấy *candidate links*, không đọc và xác nhận mọi thể lệ tự động. Candidate được lọc theo tên/thể loại, URL HTTPS đúng miền, hạn chế bài cũ, giám khảo và tin người thắng; sau đó hiển thị với trạng thái **CHƯA XÁC MINH**.
- Trang chặn bot (403), lỗi 404, lịch theo khu vực khác nhau hoặc thông tin mâu thuẫn **không bị chuyển thành deadline chắc chắn**.
- Workflow `.github/workflows/competition-radar.yml` chạy hằng ngày và có thể kích hoạt thủ công. Nó chạy kiểm tra dữ liệu + JavaScript trước khi quét, ghi lại tình trạng nguồn và xuất bản Pages. GitHub có thể chạy trễ hoặc vô hiệu lịch định kỳ nếu repo công khai không hoạt động 60 ngày.
- Workflow `.github/workflows/quality.yml` kiểm tra mọi lần thay đổi: kiểm định JSON, các quy tắc lọc và hành vi Calendar.
- Workflow `.github/workflows/live-source-test.yml` kiểm tra truy cập thật khi thay đổi scanner, **không ghi đè dữ liệu công khai**.
- Nếu cần hệ thống *tự duyệt và xác nhận thông báo mới* hoàn toàn không cần người duyệt, phải bổ sung dịch vụ xác minh/đối soát nguồn chuyên dụng và quy trình đảm bảo chất lượng. Không nên tự đưa ngày AI suy đoán lên lịch.

### Quy tắc duyệt dữ liệu
Một lịch chính thức chỉ xuất hiện nếu có link nguồn, mùa cụ thể, ngày, phân loại hạn (đăng ký/nộp/ưu đãi), trạng thái `verified: true` và ngày rà soát `verifiedAt`. Mốc giờ không rõ phải có `precision: date_only`. Không suy diễn giờ chốt. Điều kiện năm 3 phải gắn hạng mục cụ thể, quốc gia/đơn vị đào tạo nếu có, và nguồn đối chiếu.


## Nguồn mới: Khoa Kiến trúc – Đại học Duy Tân (03/12/2026)
- Chuyên mục theo dõi: https://kkientruc.duytan.edu.vn/cac-cuoc-thi-kien-truc-thiet-ke
- `scripts/scan.py` chỉ lấy các bài viết nằm bên trong chuyên mục này, bỏ tin vinh danh / kết quả, và không đánh đồng bài giới thiệu với BTC.
- Thông báo **The Oak Moon Pavilion 2027** đã được kiểm chứng lại với trang trực tiếp của Buildner, đưa vào danh mục chính: đăng ký 28/01/2027, nộp 01/03/2027 lúc 23:59 London (06:59 02/03 giờ Việt Nam), đối tượng mở rộng cho sinh viên. Có phí đăng ký.
- Các bài mới khác trên nguồn Duy Tân nằm trong hàng chờ rà soát, **không tự gán deadline hoặc điều kiện năm 3**.


## Cao Bằng — Nhà vệ sinh công cộng phục vụ du lịch (cập nhật 03/12/2026)
- Cuộc thi do Sở Xây dựng và Hội Kiến trúc sư tỉnh Cao Bằng phát động ngày 29/10/2026.
- Báo Cao Bằng công bố **hạn nộp phương án trước 17:00 ngày 09/11/2026** (giờ Việt Nam), gửi câu hỏi trước ngày 03/11/2026.
- **Tháng 01/2027 là tháng dự kiến chấm thi, KHÔNG PHẢI hạn nộp hồ sơ.** Giao diện Calendar hiển thị một panel thông tin theo **tháng**; không tạo mốc deadline bất kỳ trong tháng 1.
- Thông tin công bố nhắc sinh viên được khuyến khích tham gia; **quy định pháp lý/tư cách dành riêng cho sinh viên năm 3 chưa được đối chiếu với toàn bộ thể lệ**, nên `eligibilityClass: needs_review` (xám), không tô đỏ sai.
- Nguồn: https://baocaobang.vn/phat-dong-thi-tuyen-phuong-an-kien-truc-nha-ve-sinh-cong-cong-phuc-vu-du-lich-cao-bang-3193866.html
- Nguồn đăng tải liên quan của tỉnh: https://caobangtourism.com.vn/vi/tin-tuc/phat-dong-thi-tuyen-phuong-an-kien-truc-nha-ve-sinh-cong-cong-phuc-vu-du-lich-cao-bang-277
- Bộ quét đã bổ sung chuyên mục Cuộc thi Trong nước của Tạp chí Kiến trúc để tìm những cuộc thi tương tự.


## Quỹ AIF — Facebook Architectural Innovation Fund (03/12/2026)
- Kênh ban tổ chức: https://www.facebook.com/ArchitecturalInnovationFund
- **Facebook không có nguồn bài đăng công khai ổn định cho trình quét không được cấp quyền API**. Không báo sai rằng Radar đã quét trực tiếp fanpage. Trang web có liên kết để kiểm tra thủ công, còn bộ quét theo dõi kênh đại học công khai như https://archihau.edu.vn/ và nguồn báo chí.
- Cuộc thi **AIF Competition PSP03 — QUÁN (2026)** đã được kiểm tra với thông báo của Khoa Kiến trúc HAU https://archihau.edu.vn/buoi-giao-giang-de-cuoc-thi-psp03-public-spaces-for-people/: sinh viên kiến trúc tham gia cá nhân hoặc nhóm tối đa 3 người, hạn nộp 20/08/2026, ngày chấm chọn 29/08/2026.
- Chỉ đặt **20/08/2027 bằng màu xanh lá, nhãn DỰ KIẾN**, suy theo lịch sử; không có lịch công bố chính thức cho PSP 2027.
- Thông tin từ Facebook hoặc từ trường chỉ được gắn thành deadline chính thức sau khi đối chiếu đúng mùa, ngày và thể lệ; có thể bổ sung phương thức Facebook Graph API nếu được cấp quyền phù hợp.

## Bài Facebook do người dùng cung cấp ngày 03/12/2026
- https://www.facebook.com/share/p/1Mn76F1TEM/
- Công cụ đọc trang Facebook và bộ tìm kiếm thay thế đều không truy xuất được nội dung bài đăng. Không có đủ bằng chứng xác nhận tên cuộc thi, người tổ chức, ngày nộp hay tư cách sinh viên năm 3.
- Link được lưu trong `data/submitted-links.json`, hiển thị ở Radar dưới **Bài đăng đang chờ kiểm tra**; không đồng bộ vào danh mục hoặc Calendar trước khi có ảnh chụp/nội dung bài đăng.
