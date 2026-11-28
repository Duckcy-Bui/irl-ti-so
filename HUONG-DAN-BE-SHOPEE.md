# Team Be vs Team Shopee — 30/11/2026

Trận riêng: `be-vs-shopee-2026-11-30`. Đội có tổng tiền cao hơn thắng. Team Be dùng vàng `#FFD200` và đen; Team Shopee dùng cam `#EE4D2D`. Theo yêu cầu bổ sung của owner Đức ngày 28/11/2026, logo chính thức đặt cạnh tên đội ở bảng OBS và các ô nhập.

## Nguồn logo

- **Be (ứng dụng be tại Việt Nam):** lấy nguyên tệp logo đang dùng ở header [website chính thức be.com.vn](https://be.com.vn/), [tệp gốc trên CDN của Be](https://imgmainsite.be.com.vn/2023/03/2d01eebb-logo2022-07-1.png). Lưu tại `be-shopee/assets/be-logo.png`. Header chính thức cung cấp PNG 60×60; giữ nguyên PNG và màu xanh của chữ be, không vẽ lại hoặc chuyển giả thành SVG. Chỉ hiển thị ảnh ở kích thước nhỏ hơn ảnh gốc, trên nền vàng tròn.
- **Shopee:** SVG từ [Wikimedia Commons — File:Shopee logo.svg](https://commons.wikimedia.org/wiki/File:Shopee_logo.svg), [tệp SVG gốc](https://upload.wikimedia.org/wikipedia/commons/0/0e/Shopee_logo.svg). Trang nguồn ghi trích xuất từ HTML chính thức `shopee.sg`, tác giả tải lên Begoon; Commons ghi PD-textlogo và nhãn trademark. Lưu tại `be-shopee/assets/shopee-logo.svg`, giữ nguyên màu và hình dạng, trên nền sáng tròn.
- Tải ngày **28/11/2026**. Hai tệp được lưu nguyên byte trong repo và đi cùng bản build Hosting; không hotlink. CSS `object-fit: contain` giữ tỉ lệ, nền/viền chỉ thuộc khung bao ngoài. Nền trang overlay tiếp tục trong suốt.
- Kiểm tra bổ sung bằng Firefox + emulator: **2/2 PASS**, logo tải thành công từ cùng origin ở trang nhập 390 px và overlay 1920×1080, nằm cạnh tên đội, không tràn tiêu đề; đồng bộ tiền **119 ms**. Ảnh mới: `artifacts/trang-nhap-logo-390.png`, `artifacts/obs-logo-1920x1080.png`.

## Đường dẫn

- Trang nhập: https://irl-ti-so.web.app/be-shopee/?admin=1
- OBS nền trong suốt: https://irl-ti-so.web.app/be-shopee/?overlay=1
- Trang xem thông thường: https://irl-ti-so.web.app/be-shopee/
- Trang Midfeed đang phát hành được giữ nguyên tại https://irl-ti-so.web.app/ và có thêm đường dẫn lưu trữ `/sblt-midfeed-2026-11-05/`; trận Xóm Nghiện trong repo có đường dẫn `/sblt-xomnghien-2026-10-29/`. Không thay đổi dữ liệu và thời hạn cũ. Đã đối chiếu Firebase thật: bổ sung lại rules của `sblt-midfeed-2026-11-05` đang có trên server nhưng thiếu trong repo, giữ nguyên biểu thức và thời hạn của trận đó.

## Năm dòng cho Đăng Phương

1. Mở trang nhập trên điện thoại hoặc máy tính, đăng nhập bằng email và mật khẩu Đức gửi riêng.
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

## Quyền nhập và bàn giao mật khẩu

Trang nhập dùng Firebase Authentication **Email/Password**, không dùng PIN ngắn. Rules chỉ cho UID được cấp tại `matchAdmins/be-vs-shopee-2026-11-30/<uid>` ghi đúng trận này; tài khoản khác dù đăng nhập vẫn bị từ chối. Người xem không cần đăng nhập. Không có chức năng tự cấp quyền trong ứng dụng.

Tài khoản điều khiển được cấp bằng script `node scripts/provision-admin.mjs`. Script tạo mật khẩu ngẫu nhiên mạnh và ghi tệp riêng tại `~/.local/share/irl-ti-so/be-shopee-admin.json` (thư mục `0700`, tệp `0600`, ngoài repo). Script chỉ in đường dẫn, không in mật khẩu hoặc token. Đức mở tệp trên máy, gửi riêng email/mật khẩu cho Đăng Phương; không gửi trong nhóm hay đưa lên GitHub. Trình duyệt chỉ giữ phiên đăng nhập trong phiên tab. Email/Password được bật thành công bằng `npx firebase-tools deploy --only auth --project irl-ti-so --non-interactive`; không cần owner đăng nhập lại hay thao tác Console.

Thu hồi quyền: dùng Firebase Console → Realtime Database → xoá đúng UID ở nhánh `matchAdmins/be-vs-shopee-2026-11-30`, hoặc vô hiệu hoá tài khoản ở Authentication. Không sửa nhánh trận cũ. Rules dùng danh sách quyền nên việc xoá UID chặn ghi ngay cả khi phiên đăng nhập cũ chưa hết hạn.

Đọc công khai và ghi có quyền đều hết hạn lúc **00:00 ngày 02/12/2026 giờ Việt Nam**, tức hết ngày 01/12; không xoá dữ liệu. Muốn dùng lại sau hạn phải đổi mốc trong rules, build/test nếu sửa giao diện và deploy rules.

## Kiểm thử và tái hiện

```sh
npm ci
npm run build
npx playwright install firefox
npm run emulators
```

Ở terminal riêng, chạy `npm run test:e2e`. Dùng project giả `demo-irl-ti-so`, chỉ emulator Auth/Database/Hosting; tham số `emulator=1` chỉ được chấp nhận ở máy loopback. Không dùng dữ liệu thật để chạy bộ test.

Kết quả Firefox + emulator ngày 28/11/2026: **2/2 PASS**, nhận thay đổi từ trang nhập sang OBS ở hai browser context riêng **119 ms** (ngưỡng 2.000 ms, lần chạy cuối có logo trên thư mục build dùng để phát hành). Đã kiểm tra hoàn tác; nhập tiền khác; sửa/xoá; huỷ từng bước và xác nhận đủ hai bước đặt lại; tải lại; kết nối lại; đăng xuất; bố cục 390 px; dữ liệu trận cũ không đổi. Rules từ chối khách, tài khoản không có quyền, tự cấp quyền, dữ liệu sai định dạng, đường dẫn ngoài phạm vi và đọc danh sách quyền. Test xác nhận trang gốc vẫn là Midfeed, đường dẫn lưu trữ Xóm Nghiện hoạt động và Hosting không phục vụ script/tài liệu.

Ảnh local (dữ liệu thử emulator): `artifacts/trang-nhap-390.png`, `artifacts/obs-1920x1080.png`; số đo: `artifacts/test-summary.json`. Ảnh OBS chụp bằng Firefox có nền canvas của trình duyệt; CSS nền `html/body` đã được kiểm tra là trong suốt. Chưa thao tác trong ứng dụng OBS thực tế.

Build đóng gói Firebase SDK vào `be-shopee/app.js`, không phụ thuộc CDN khi tải mã. Sau khi sửa `src/be-shopee.js`, chạy `npm run build` và commit cả bundle. Script build chỉ sao chép 12 tệp HTML/CSS/JS và 2 tệp logo đã chỉ định vào `public/`; thư mục này không commit. Trang gốc lấy nguyên byte từ bản Midfeed đã lưu ở `legacy/`, trang Xóm Nghiện lấy từ source gốc của repo. Hosting không chứa brief, hướng dẫn, source, scripts, tests, logs, artifacts, package files, file ẩn hay tệp tài khoản. Luôn build trước deploy.

Triển khai: `npm run build`, rồi `npx firebase-tools deploy --only hosting,database --project irl-ti-so`. Nếu phiên CLI hết hạn: `npx firebase-tools login --no-localhost` và Đức hoàn thành đăng nhập. Nếu khôi phục project từ đầu: bật nhà cung cấp bằng `npx firebase-tools deploy --only auth --project irl-ti-so`, rồi chạy script cấp tài khoản. Chỉ deploy Hosting và Database sau khi tạo tài khoản/cấp quyền, merge PR và kiểm tra sạch bí mật.

Tài liệu Firebase tham chiếu: [Email/Password](https://firebase.google.com/docs/auth/web/password-auth), [Rules theo UID và dữ liệu](https://firebase.google.com/docs/database/security/rules-conditions).

## Tin nhắn Đức gửi anh Nam

> Anh Nam ơi, em gửi bảng Team Be – Team Shopee cho buổi quay thứ Hai 30/11. Link OBS: https://irl-ti-so.web.app/be-shopee/?overlay=1 — Browser source 1920×1080, nền trong suốt. Link nhập ở nhà cho Đăng Phương: https://irl-ti-so.web.app/be-shopee/?admin=1; em gửi tài khoản riêng. Mỗi đội có nút cộng nhanh, lịch sử, sửa/xoá và hoàn tác; số tiền lên OBS tự động. Anh cho người nhập thử một lượt trước buổi quay giúp em nhé.

## Trạng thái phát hành

PR: https://github.com/Duckcy-Bui/irl-ti-so/pull/4. Sau deploy, chạy `node scripts/verify-live.mjs` để kiểm tra Firefox trên production: đăng nhập, nhập một đơn thử 15.000 ₫, đo OBS cập nhật trong 2 giây, hoàn tác và xác nhận DB sạch; kiểm tra khách bị từ chối ghi, dữ liệu/rules trận cũ và ba tệp trang gốc không đổi. Script chỉ chạy phần ghi khi trận chưa có đơn thật và không in tài khoản/token. Kết quả lưu ở `artifacts/live-summary.json`; ảnh production ở `artifacts/live-trang-nhap-390.png`, `artifacts/live-obs-1920x1080.png`.
