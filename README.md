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

Ngày 20/12/2026, danh mục có **83 mục**, trong đó 80 mục hiển thị trên Radar. Bản cập nhật bổ sung 6 mục từ Trung Quốc, 12 mục từ Nhật Bản và giữ nguyên mã UIA-HYP Cup để người dùng không mất dấu trang. Trong 18 mục mới, 9 mục có ngày chính thức, 2 mục có lịch chờ kiểm chứng và 7 mục theo dõi mùa tiếp theo.

## Phân loại tiêu biểu
- ASDA: thể lệ ASDA 2026 cho sinh viên kiến trúc/nội thất từ năm 2 trở lên.
- TADA NEXTGEN: có hạng mục cho sinh viên, nhưng Architectural Home of the Year không tương đương NEXTGEN.
- NZ Timber Design Awards Student Design: sinh viên năm 3 tại New Zealand được tham gia, **sinh viên tại Việt Nam không đáp ứng điều kiện trường học**.
- Loa Thành và Tamayouz Graduation Projects: cần đồ án tốt nghiệp.
- Holcim Foundation Awards: BTC thông báo chương trình Awards kết thúc chu kỳ cuối năm 2025, **không tự dự đoán có mùa 2028**.

## Hệ thống nguồn
- Lọc theo quốc gia trong mục **Khu vực** hoặc mở thẳng [Trung Quốc](https://khoinekbayyyy-max.github.io/arch-os/?country=cn) và [Nhật Bản](https://khoinekbayyyy-max.github.io/arch-os/?country=jp). Cả hai vẫn nằm trong nhóm Châu Á. Trường `country` dùng mã `cn` hoặc `jp`. Ô tìm kiếm nhận tên tiếng Việt không dấu và tên gốc trong `nativeName`.
- Khi hai bản thể lệ chỉ thống nhất ngày, lưu ngày với `precision: date_only` và ghi chú trong `clockNote`. Khi chỉ có bài đăng lại, giữ `verified: false` và `deadlineReported: true`. Các mốc này không được xuất sang tệp .ics.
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


## Cao Bằng — Nhà vệ sinh công cộng phục vụ du lịch (đối chiếu 03/12/2026)
- **Thông tin mới do người dùng sao chép từ bài truyền thông Facebook:** hạn tiếp nhận hồ sơ **17:00 ngày 31/01/2027 (Asia/Ho_Chi_Minh)**, có bảng thi riêng cho sinh viên; cá nhân, nhóm hoặc đơn vị tư vấn đều được nêu là có thể tham gia; miễn phí.
- Bảng sinh viên: giải Nhất **20 triệu đồng**; 02 giải Nhì **10 triệu/giải**; 03 giải Ba **5 triệu/giải**; 05 giải Khuyến khích **3 triệu/giải**. Tổng quỹ giải thưởng toàn cuộc thi theo bài đăng **280 triệu đồng**.
- Hồ sơ theo bài đăng: 03 pano A1; 01 thuyết minh A4 kèm khái toán; PDF/JPG; phong bì mã tác giả 6 ký tự.
- **15–28/02/2027**: chấm giải; **tháng 03/2027**: dự kiến triển lãm, trao giải. Không chuyển các giai đoạn này thành deadline.
- Bài đăng do người dùng cung cấp: https://www.facebook.com/share/p/1Mn76F1TEM/ ; chưa mở được nội dung trực tiếp hoặc tìm thấy tài liệu cập nhật từ BTC để đối chiếu. Cổng Sở Xây dựng được bài viết dẫn: https://soxaydung.caobang.gov.vn
- **Xung đột:** Báo Cao Bằng ngày 29/10/2026 ghi hạn **09/11/2026** và chấm tháng 01/2027. Nguồn: https://baocaobang.vn/phat-dong-thi-tuyen-phuong-an-kien-truc-nha-ve-sinh-cong-cong-phuc-vu-du-lich-cao-bang-3193866.html
- Vì thông tin mới hiện chỉ dựa trên bản chép bài Facebook, record lưu `verified:false`, `deadlineReported:true`, `eligibilityClass:year3_eligible`. **Màu đỏ phân loại năm 3**, nhưng badge bắt buộc ghi **"BÀI ĐĂNG · CHỜ BTC XÁC NHẬN"**. Không xuất ngày này vào tệp `.ics` chỉ dành cho lịch đã xác minh độc lập.
- Hạn cũ, nguồn cũ và thay đổi lịch được giữ trong `supersededAnnouncement` và `changeLog` để truy vết. Khi có văn bản cập nhật chính thức, xác minh lại và chuyển `verified:true`.

## Quỹ AIF — Facebook Architectural Innovation Fund (03/12/2026)
- Kênh ban tổ chức: https://www.facebook.com/ArchitecturalInnovationFund
- **Facebook không có nguồn bài đăng công khai ổn định cho trình quét không được cấp quyền API**. Không báo sai rằng Radar đã quét trực tiếp fanpage. Trang web có liên kết để kiểm tra thủ công, còn bộ quét theo dõi kênh đại học công khai như https://archihau.edu.vn/ và nguồn báo chí.
- Cuộc thi **AIF Competition PSP03 — QUÁN (2026)** đã được kiểm tra với thông báo của Khoa Kiến trúc HAU https://archihau.edu.vn/buoi-giao-giang-de-cuoc-thi-psp03-public-spaces-for-people/: sinh viên kiến trúc tham gia cá nhân hoặc nhóm tối đa 3 người, hạn nộp 20/08/2026, ngày chấm chọn 29/08/2026.
- Chỉ đặt **20/08/2027 bằng màu xanh lá, nhãn DỰ KIẾN**, suy theo lịch sử; không có lịch công bố chính thức cho PSP 2027.
- Thông tin từ Facebook hoặc từ trường chỉ được gắn thành deadline chính thức sau khi đối chiếu đúng mùa, ngày và thể lệ; có thể bổ sung phương thức Facebook Graph API nếu được cấp quyền phù hợp.

## Bài Facebook do người dùng cung cấp ngày 03/12/2026
- https://www.facebook.com/share/p/1Mn76F1TEM/ — người dùng đã cung cấp nội dung bài đăng trong chat. Bài được đánh dấu đã đọc trong `data/submitted-links.json` và liên kết với cuộc thi Cao Bằng. Deadline mới hiển thị trên Calendar kèm nhãn **chờ BTC xác nhận** như giải thích ở trên.


## Facebook Source Radar — 03/12/2026

Facebook source registry: data/social-sources.json (AIF, Vietnam Architecture Bamboo Competition, KienViet, TOTO Information Center, HUCE Architecture Club). First three pages have been read directly via a user's signed-in TinyFish Facebook browser; the others are indexed only and have NOT been tested. Facebook evidence log: data/social-discoveries.json, with categories needs_review, cataloged_pending_organizer, closed and closed_deadline_passed. Reviewed AIF Cao Bang remains organizer-unconfirmed; PSP03 2026 results are closed; Bamboo Expo 2026 submissions closed 30 Nov 2026, results expected 15 Dec 2026. Bamboo Expo 2027 is NOT announced; its Nov 30 2027 green calendar marker is a historical guess only.

An existing ChatGPT automation ARCH OS Radar cuộc thi + Facebook is scheduled daily 21:33 Asia/Ho_Chi_Minh and tries authenticated TinyFish Facebook reading if available. It may report candidate posts and, if tools permit, write only non-verified leads to data/social-discoveries.json. It must NOT automatically publish new official dates into catalog.json. GitHub Actions scans only public webpages and does not have Facebook cookies, passwords or a signed-in browser. The website displays social snapshots and does not claim real-time synchronization.


UX note: Calendar now has two accessible month/year dropdown controls so users can jump directly to future months (e.g. 11/2027) without pressing Next repeatedly; it keeps tentative green vs official deadline provenance distinct.

## Radar v2 — Evidence Intelligence (03/12/2026)

- Daily GitHub Actions scans registered public pages and then reads up to 100 source URLs, prioritizing the catalog. The evidence scanner looks for date, eligibility, fee and prize terms in Vietnamese, English, Chinese and Japanese. Each read has its own status. PDF text is supported when pdftotext is available. Scanned PDFs, login pages and blocked sources require manual review.
- Extracts verbatim snippets about deadline, eligibility, fees and prizes. Compares deadline/eligibility evidence hashes with prior successful snapshots and shows change alerts with before/after quotes. First successful scan establishes baseline. Source errors retain prior evidence marked stale, not a fresh finding.
- Expands public sources using previously cataloged organizer domains. Existing source health and Facebook snapshots remain separate.
- Optional AI review: set repository Actions secret OPENAI_API_KEY and repository variable ARCH_AI_MODEL to a model supporting JSON response format. No key is embedded; no calls without both settings. Maximum eight calls per run, only evidence snippets; outputs and exact quotes are unverified suggestions. This uses a paid API if enabled; no automatic enrollment.
- The v2 evidence feed is automatically published by GitHub Actions to data/intelligence.json. It is NOT a verified calendar. The curated catalog and existing calendar are deliberately preserved. No automatic promotion of dates from regex/AI, no guaranteed Facebook access, no push notifications, and no proof of complete coverage. Review evidence with the organizer before editing catalog.json. Changes in evidence are possible changes, not confirmed extensions.
- UI displays evidence queue, source errors, AI configuration status and change log. If the feed is missing, it explicitly shows no scan result. Existing local saves and calendar remain unchanged.
