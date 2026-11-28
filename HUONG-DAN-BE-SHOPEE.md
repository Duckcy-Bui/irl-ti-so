# Team Be vs Team Shopee — 30/11/2026

Trận riêng: `be-vs-shopee-2026-11-30`. Đội có tổng tiền cao hơn thắng. Team Be dùng vàng `#FFD200` và đen; Team Shopee dùng cam `#EE4D2D`. Chỉ dùng chữ, không dùng logo.

## Đường dẫn

- Trang nhập: https://irl-ti-so.web.app/be-shopee/?admin=1
- OBS nền trong suốt: https://irl-ti-so.web.app/be-shopee/?overlay=1
- Trang xem thông thường: https://irl-ti-so.web.app/be-shopee/
- Trang trận cũ được giữ tại https://irl-ti-so.web.app/; mã nguồn, dữ liệu, rules và thời hạn cũ được giữ nguyên.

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

Tài khoản điều khiển sẽ được tạo bằng script `node scripts/provision-admin.mjs` sau khi bật Authentication. Script tạo mật khẩu ngẫu nhiên mạnh và ghi tệp riêng tại `~/.local/share/irl-ti-so/be-shopee-admin.json` (thư mục `0700`, tệp `0600`, ngoài repo). Script chỉ in đường dẫn, không in mật khẩu hoặc token. Đức mở tệp trên máy, gửi riêng email/mật khẩu cho Đăng Phương; không gửi trong nhóm hay đưa lên GitHub. Trình duyệt chỉ giữ phiên đăng nhập trong phiên tab.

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

Kết quả Firefox + emulator ngày 28/11/2026: **2/2 PASS**, nhận thay đổi từ trang nhập sang OBS ở hai browser context riêng **56 ms** (ngưỡng 2.000 ms). Đã kiểm tra hoàn tác; nhập tiền khác; sửa/xoá; huỷ từng bước và xác nhận đủ hai bước đặt lại; tải lại; kết nối lại; đăng xuất; bố cục 390 px; dữ liệu trận cũ không đổi. Rules từ chối khách, tài khoản không có quyền, tự cấp quyền, dữ liệu sai định dạng, đường dẫn ngoài phạm vi và đọc danh sách quyền.

Ảnh local (dữ liệu thử emulator): `artifacts/trang-nhap-390.png`, `artifacts/obs-1920x1080.png`; số đo: `artifacts/test-summary.json`. Ảnh OBS chụp bằng Firefox có nền canvas của trình duyệt; CSS nền `html/body` đã được kiểm tra là trong suốt. Chưa thao tác trong ứng dụng OBS thực tế.

Build đóng gói Firebase SDK vào `be-shopee/app.js`, không phụ thuộc CDN khi tải mã. Sau khi sửa `src/be-shopee.js`, chạy `npm run build` và commit cả bundle. Hosting bỏ qua brief, hướng dẫn, source, scripts, tests, logs, artifacts, package files và file ẩn; không phục vụ tệp tài khoản.

Triển khai: `npx firebase-tools deploy --only hosting,database --project irl-ti-so`. Nếu phiên CLI hết hạn: `npx firebase-tools login --no-localhost` và Đức hoàn thành đăng nhập. Chỉ deploy sau khi tạo tài khoản/cấp quyền, merge PR và kiểm tra sạch bí mật.

Tài liệu Firebase tham chiếu: [Email/Password](https://firebase.google.com/docs/auth/web/password-auth), [Rules theo UID và dữ liệu](https://firebase.google.com/docs/database/security/rules-conditions).

## Tin nhắn Đức gửi anh Nam

> Anh Nam ơi, em gửi bảng Team Be – Team Shopee cho buổi quay thứ Hai 30/11. Link OBS: https://irl-ti-so.web.app/be-shopee/?overlay=1 — Browser source 1920×1080, nền trong suốt. Link nhập ở nhà cho Đăng Phương: https://irl-ti-so.web.app/be-shopee/?admin=1; em gửi tài khoản riêng. Mỗi đội có nút cộng nhanh, lịch sử, sửa/xoá và hoàn tác; số tiền lên OBS tự động. Anh cho người nhập thử một lượt trước buổi quay giúp em nhé.

## Trạng thái phát hành

Đã kiểm thử emulator. Đang chờ Đức bật Authentication để tạo tài khoản riêng; chưa deploy hoặc xác nhận production.
