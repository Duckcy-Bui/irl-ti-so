# Team Be vs Team Shopee — 30/11/2026

Trận riêng: `be-vs-shopee-2026-11-30`. Đội có tổng tiền cao hơn thắng. Team Be dùng vàng `#FFD200` và đen; Team Shopee dùng cam `#EE4D2D`. Theo yêu cầu bổ sung của owner Đức ngày 28/11/2026, logo chính thức đặt cạnh tên đội ở bảng OBS và các ô nhập.

## Nguồn logo

- **Be (ứng dụng be tại Việt Nam):** lấy nguyên tệp logo đang dùng ở header [website chính thức be.com.vn](https://be.com.vn/), [tệp gốc trên CDN của Be](https://imgmainsite.be.com.vn/2023/03/2d01eebb-logo2022-07-1.png). Lưu tại `be-shopee/assets/be-logo.png`. Header chính thức cung cấp PNG 60×60; giữ nguyên PNG và màu xanh của chữ be, không vẽ lại hoặc chuyển giả thành SVG. Chỉ hiển thị ảnh ở kích thước nhỏ hơn ảnh gốc, trên nền vàng tròn.
- **Shopee:** SVG từ [Wikimedia Commons — File:Shopee logo.svg](https://commons.wikimedia.org/wiki/File:Shopee_logo.svg), [tệp SVG gốc](https://upload.wikimedia.org/wikipedia/commons/0/0e/Shopee_logo.svg). Trang nguồn ghi trích xuất từ HTML chính thức `shopee.sg`, tác giả tải lên Begoon; Commons ghi PD-textlogo và nhãn trademark. Lưu tại `be-shopee/assets/shopee-logo.svg`, giữ nguyên màu và hình dạng, trên nền sáng tròn.
- Tải ngày **28/11/2026**. Hai tệp được lưu nguyên byte trong repo và đi cùng bản build Hosting; không hotlink. CSS `object-fit: contain` giữ tỉ lệ, nền/viền chỉ thuộc khung bao ngoài. Nền trang overlay tiếp tục trong suốt.
- Kiểm tra Firefox + emulator với bản mở nhập ngay: **3/3 PASS**, logo tải thành công từ cùng origin ở trang nhập 390 px và overlay 1920×1080, nằm cạnh tên đội, không tràn tiêu đề; đồng bộ tiền **133 ms**. Ảnh mới: `artifacts/trang-nhap-khong-dang-nhap-390.png`, `artifacts/obs-khong-dang-nhap-1920x1080.png`.

## Đường dẫn

- Trang nhập: https://irl-ti-so.web.app/be-shopee/?admin=1
- OBS nền trong suốt: https://irl-ti-so.web.app/be-shopee/?overlay=1
- Trang xem thông thường: https://irl-ti-so.web.app/be-shopee/
- Trang Midfeed đang phát hành được giữ nguyên tại https://irl-ti-so.web.app/ và có thêm đường dẫn lưu trữ `/sblt-midfeed-2026-11-05/`; trận Xóm Nghiện trong repo có đường dẫn `/sblt-xomnghien-2026-10-29/`. Không thay đổi dữ liệu và thời hạn cũ. Đã đối chiếu Firebase thật: bổ sung lại rules của `sblt-midfeed-2026-11-05` đang có trên server nhưng thiếu trong repo, giữ nguyên biểu thức và thời hạn của trận đó.

## Năm dòng cho Đăng Phương

1. Mở trang nhập trên điện thoại hoặc máy tính là dùng được ngay, không cần đăng nhập hay mã PIN.
2. Chọn đúng đội rồi bấm `+15k`, `+20k`, `+25k`, `+30k`; mỗi lần bấm tạo một đơn có giờ Việt Nam.
3. Tiền khác: nhập bằng đồng (`25000` hoặc `25.000`), bấm **Thêm đơn**, chờ thông báo **Đã thêm**.
4. Nhập nhầm: bấm **Hoàn tác đơn mới nhất**, hoặc **Sửa / Xoá** ở từng đơn; kiểm tra số đơn và tổng tiền.
5. Khi mất mạng, chờ kết nối lại và kiểm tra lịch sử, không nhập lặp; **Đặt lại trận** cần xác nhận rồi nhập `XOA`.

## Thêm vào OBS

1. Sources → **+** → **Browser**, đặt tên `Be vs Shopee`.
2. Dán URL OBS phía trên; Width **1920**, Height **1080**, FPS **30**.
3. Tham số `overlay=1` bật nền trong suốt và ẩn trang nhập. Giữ CSS mặc định của Browser source: `body { background-color: rgba(0,0,0,0); margin: 0; overflow: hidden; }`.
4. Bảng nằm ở phía trên, chính giữa; dùng Transform để di chuyển/thu nhỏ. Có thanh so sánh, chênh lệch, số đơn và hiệu ứng tăng tiền.
5. Mở trang nhập ở cửa sổ riêng. Browser source tự cập nhật, không cần refresh mỗi lần nhập. Trình duyệt cần mạng để đồng bộ.

## Phạm vi nhập công khai và thời hạn

Theo yêu cầu mới của owner Đức, `?admin=1` mở là nhập được ngay. Rules cho **đọc và ghi công khai chỉ tại** `matches/be-vs-shopee-2026-11-30`, đến **00:00 ngày 02/12/2026 giờ Việt Nam** (hết ngày 01/12). Tham số `admin=1` chọn giao diện nhập; bất kỳ người nào truy cập trận trong thời hạn đều có thể sửa dữ liệu. Trang OBS vẫn chỉ có giao diện xem.

Rules yêu cầu mỗi đơn có đúng đội `be` hoặc `shopee`, số tiền **nguyên dương từ 1 đến 10.000.000 đồng**, giờ tạo/giờ cập nhật hợp lệ; không cho đổi giờ tạo, thêm trường lạ hoặc thay cấu trúc trận/lịch sử bằng chuỗi hay số. Hoàn tác, sửa/xoá từng đơn và đặt lại trận vẫn dùng được; đặt lại yêu cầu xác nhận rồi nhập `XOA`.

Không mở đọc/ghi ở root database hay trận khác. Giữ nguyên toàn bộ rules ngoài path trận Be–Shopee, kể cả nhánh quyền cũ hiện không được ứng dụng dùng. Hết hạn tự chặn đọc/ghi, không xoá dữ liệu. Muốn dùng lại sau hạn phải đổi mốc trong rules và deploy lại.

## Kiểm thử và tái hiện

```sh
npm ci
npm run build
npx playwright install firefox
npm run emulators
```

Ở terminal riêng, chạy `npm run test:e2e`. Dùng project giả `demo-irl-ti-so`, chỉ emulator Database/Hosting, không cần Authentication; tham số `emulator=1` chỉ được chấp nhận ở máy loopback. Không dùng dữ liệu thật để chạy bộ test.

Kết quả Firefox + emulator ngày 28/11/2026: **3/3 PASS**, trang nhập không có form đăng nhập, browser context mới ghi được ngay; OBS ở context riêng nhận cập nhật trong **133 ms** (ngưỡng 2.000 ms). Đã kiểm tra hoàn tác, nhập tiền khác, sửa/xoá, huỷ/xác nhận đủ hai bước đặt lại, tải lại, kết nối lại, logo và bố cục 390 px/1920×1080. Rules chấp nhận đơn hợp lệ không có auth; từ chối tiền 0/âm/thập phân/chuỗi/boolean/quá giới hạn, trường lạ, giờ sai, cấu trúc sai, ghi sang trận khác/root và truy cập nhánh quyền. Test đánh giá biểu thức rules tại hai thời điểm sát mốc hết hạn bằng thay biến `now` trong bản rules emulator: trước mốc 1 ms cho phép, đúng mốc chặn đọc/ghi/xoá; sau đó khôi phục rules gốc. Test xác nhận dữ liệu trận cũ không đổi, trang gốc vẫn là Midfeed và Hosting không phục vụ script/tài liệu.

Ảnh local (dữ liệu thử emulator): `artifacts/trang-nhap-khong-dang-nhap-390.png`, `artifacts/obs-khong-dang-nhap-1920x1080.png`; số đo: `artifacts/test-summary.json`. Ảnh OBS chụp bằng Firefox có nền canvas của trình duyệt; CSS nền `html/body` đã được kiểm tra là trong suốt. Chưa thao tác trong ứng dụng OBS thực tế.

Build đóng gói Firebase SDK vào `be-shopee/app.js`, không phụ thuộc CDN khi tải mã. Sau khi sửa `src/be-shopee.js`, chạy `npm run build` và commit cả bundle. Script build chỉ sao chép 12 tệp HTML/CSS/JS và 2 tệp logo đã chỉ định vào `public/`; thư mục này không commit. Trang gốc lấy nguyên byte từ bản Midfeed đã lưu ở `legacy/`, trang Xóm Nghiện lấy từ source gốc của repo. Hosting không chứa brief, hướng dẫn, source, scripts, tests, logs, artifacts, package files hay file ẩn. Luôn build trước deploy.

Triển khai: `npm run build`, rồi `npx firebase-tools deploy --only hosting,database --project irl-ti-so`. Nếu phiên CLI quản trị hết hạn: `npx firebase-tools login --no-localhost` và Đức hoàn thành đăng nhập. Merge PR trước khi deploy. Không cần bật Authentication hoặc cấp quyền cho người nhập.

Tài liệu Firebase tham chiếu: [Điều kiện và kiểm tra dữ liệu](https://firebase.google.com/docs/database/security/rules-conditions), [RuleDataSnapshot.hasChildren](https://firebase.google.com/docs/reference/security/database).

## Tin nhắn Đức gửi anh Nam

> Anh Nam ơi, em gửi bảng Team Be – Team Shopee cho buổi quay thứ Hai 30/11. Link OBS: https://irl-ti-so.web.app/be-shopee/?overlay=1 — Browser source 1920×1080, nền trong suốt, đã có logo hai đội. Đăng Phương nhập tại https://irl-ti-so.web.app/be-shopee/?admin=1, mở là dùng được ngay. Có nút cộng nhanh, lịch sử, sửa/xoá và hoàn tác; tiền lên OBS tự động. Anh cho người nhập thử một lượt trước buổi quay giúp em nhé.

## Trạng thái phát hành

Các thay đổi ban đầu: PR #4, logo: PR #5; bản hiện tại giữ logo và mở nhập trực tiếp theo yêu cầu mới của Đức. Sau deploy, chạy `node scripts/verify-live.mjs` để kiểm tra Firefox trên production: browser mới không đăng nhập nhập đơn thử 15.000 ₫, đo OBS cập nhật trong 2 giây, hoàn tác và xác nhận DB sạch; dữ liệu sai bị rules từ chối, toàn bộ rules ngoài trận và dữ liệu/trang gốc cũ giữ nguyên. Script chỉ chạy phần ghi khi trận chưa có đơn thật; CLI quản trị chỉ dùng để đối chiếu snapshot và dọn đúng đơn thử khi gặp lỗi. Kết quả lưu ở `artifacts/live-summary.json`; ảnh production ở `artifacts/live-trang-nhap-khong-dang-nhap-390.png`, `artifacts/live-obs-khong-dang-nhap-1920x1080.png`.
