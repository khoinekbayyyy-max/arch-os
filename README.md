# ARCH Competition — Competition Radar & Deadline Calendar

ARCH Competition tập trung vào: chỉ có **Cuộc thi** và **Lịch hạn nộp**.

**Website:** https://khoinekbayyyy-max.github.io/arch-os/

## Nguồn dữ liệu
- `data/catalog.json` gồm 17 đầu mối ban đầu, cộng thêm mùa giải 2027 được xác minh từ nguồn chính thức.
- Chỉ các bản ghi có `verified: true` và `deadline.isoUtc` được đưa lên Calendar.
- Múi giờ của ban tổ chức được lưu riêng; lịch hiển thị theo `Asia/Ho_Chi_Minh`.
- `data/discoveries.json` là **liên kết tiềm năng**, không phải bằng chứng cuộc thi đang mở.
- `data/status.json` thể hiện kiểm tra nguồn nào thành công hoặc thất bại.

## Tự động cập nhật
GitHub Actions: `.github/workflows/competition-radar.yml`
- Chạy theo lịch mỗi ngày lúc **21:33 giờ Việt Nam** (14:33 UTC) và có thể chạy thủ công.
- `scripts/scan.py` đọc trang công bố từ các đơn vị và nguồn tin được chọn, ghi nhận liên kết mới.
- Không tự suy luận hạn đăng ký, phí hoặc điều kiện từ bài cũ.
- Để công bố **mùa thi mới xác minh** và đưa vào lịch, cập nhật `data/catalog.json` bằng dữ liệu chính thức sau bước kiểm chứng.

**Lưu ý quan trọng:** GitHub Pages là hosting tĩnh. Các thay đổi do bộ quét ghi lại không đồng nghĩa dữ liệu được thẩm định; định kỳ cần review để chuyển liên kết tiềm năng thành mục đã xác minh. GitHub Actions `schedule` có thể chạy trễ, bị ngừng khi repo public lâu không hoạt động, hoặc bị website nguồn chặn.

## Giao diện
- `index.html` + `style.css` + `app.js` (không cần Node.js)
- Không có AI Advisor, portfolio, roadmap, account, backend hay auto-scrape chạy từ trình duyệt.
- Bản prototype cũ vẫn còn trong **lịch sử Git commit**, không bị xóa vĩnh viễn.
- Dữ liệu `localStorage` cũ (`archos_v2`) không bị xóa bởi bản giao diện mới.

## Kiểm chứng nguồn chính thức
- ArchDaily Student Project Awards 2027: https://www.archdaily.com/campus/awards/2027/terms-conditions
- iF DESIGN STUDENT AWARD 2027: https://ifdesign.com/en/if-design-student-award and https://ifdesign.com/en/if-design-student-award-faqs
