# PSM System - API Documentation

Tài liệu tham chiếu API HTTP cho website bán hàng và POS.

## Quy ước chung

- Base URL: `http://localhost:3000/api`
- Header xác thực:

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

- Trạng thái sản phẩm:
  - `ACTIVE`: khách hàng và nhân viên có thể xem.
  - `INACTIVE`: chỉ dùng để ẩn/hiện trong quản trị; không hiển thị ở catalog public.
  - `DELETED`: xóa mềm; không được trả về cho catalog public hoặc endpoint quản trị sản phẩm.
- Trạng thái đơn hàng: `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`.
- Lỗi từ error handler dùng JSON dưới đây; một số middleware xác thực dùng `message`:

```json
{
  "error": "Nội dung lỗi"
}
```

HTTP 500 chỉ trả `Internal Server Error`, không chứa SQL hoặc stack trace. Server log
ghi mã lỗi, route và vị trí mã nguồn; không ghi body, password, token hoặc SQL chứa dữ liệu.

ID dùng số nguyên dương trong phạm vi MySQL INT. `limit` từ 1 đến 100 và `offset`
là số nguyên không âm. Với danh sách khách hàng, nhân viên, đơn và hóa đơn, gửi
`limit` khi dùng `offset`. Danh mục sản phẩm có `limit` mặc định là 10. Các giá trị
lặp hoặc dạng mảng trong bộ lọc đơn trị được trả HTTP 400.

### Response phiên bản 2

Gửi header `X-PSM-API-Version: 2`. Thành công có dạng `{ "data": ... }`,
kèm `pagination` khi endpoint có metadata phân trang. API giữ nguyên HTTP status
và trả lại header phiên bản. Lỗi có dạng:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "quantity must be an integer between 1 and 999",
    "details": [{ "field": "quantity", "code": "INVALID_INTEGER" }]
  }
}
```

`details` là tùy chọn. Thuộc tính dữ liệu của v2 dùng snake_case. Request ưu tiên
`full_name`, `product_id`, `brand_id`, `min_price`, `max_price`, `image_url`,
`p_color`, `role_id`, `order_id`, `employee_id`, `customer_id`, `start_date`
và `end_date` ở các endpoint tương ứng. Dạng camelCase trong tài liệu cũ vẫn được
nhận. Gửi cả hai tên của cùng một trường trả HTTP 400.

Frontend gửi header phiên bản 2. Request không có header phiên bản nhận JSON legacy.
Dùng PATCH để sửa từng trường của hãng,
hồ sơ khách, sản phẩm và thông tin giao hàng. PUT cũ vẫn dùng được ở các endpoint
đã có. Trạng thái đơn dùng action approve, complete hoặc cancel.

---

## Health

`GET /api/health` là endpoint công khai. Trả HTTP 200 khi truy vấn kiểm tra MySQL
thành công và HTTP 503 khi MySQL lỗi hoặc vượt thời gian chờ. Response có
`Cache-Control: no-store`.

## 1. Authentication

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/auth/customer/register` | `POST` | Public | Đăng ký khách hàng. Body: `full_name`, `username`, `password`, `phone`, `email`, `address`. |
| `/api/auth/customer/login` | `POST` | Public | Khách hàng đăng nhập. Body: `username`, `password`. |
| `/api/auth/employee/login` | `POST` | Public | Nhân viên/quản lý/admin đăng nhập. Body: `username`, `password`. |
| `/api/auth/me` | `GET` | Đã đăng nhập | Hồ sơ của chính người dùng và role hiện tại; không trả password hoặc token. |

Response đăng nhập chứa `data.token` và `data.user`.

Mỗi request kiểm tra tài khoản còn tồn tại; nhân viên phải `ACTIVE` và role được
đọc lại từ database. Role trong JWT không cấp quyền thay cho role hiện tại.
Frontend làm mới phiên qua `/auth/me`, nên thay đổi quyền có hiệu lực cả ở API và UI.
Khởi động yêu cầu `JWT_SECRET`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME` và khai báo
`DB_PASSWORD`; không có secret mặc định. `DB_PORT` phải nằm trong 1-65535.

Đăng ký và Admin tạo khách hàng dùng chung validation: họ tên 1-100 ký tự,
username 3-50 ký tự gồm chữ Latin, số, `.`, `_`, `-`; mật khẩu ít nhất 8 ký tự
và không quá 72 byte UTF-8; số điện thoại gồm 9-15 chữ số, có thể có dấu `+`
ở đầu. Email và địa chỉ là tùy chọn, tối đa 255 ký tự. Username đã tồn tại
trả HTTP 409. Mật khẩu luôn được hash bằng bcrypt và không xuất hiện trong response.

### Giới hạn yêu cầu

Hai endpoint login có bộ đếm riêng: 20 lần thất bại/IP/15 phút; đăng nhập thành công
không trừ hạn mức. Đăng ký giới hạn 50 lần/IP/giờ. Vượt hạn mức trả HTTP 429 với
JSON lỗi và các header `Retry-After`, `RateLimit`, `RateLimit-Policy`.
`GET /api/auth/me` không chịu hạn mức này. Username `walkin-pos` được dành riêng.

---

## 2. Brands

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/brands` | `GET` | Public | Danh sách hãng. Query: `search`, `status`. |
| `/api/brands/:id` | `GET` | Public | Chi tiết hãng. |
| `/api/brands` | `POST` | Manager/Admin | Tạo hãng. |
| `/api/brands/:id` | `PATCH` / `PUT` cũ | Manager/Admin | Cập nhật từng trường của hãng. |
| `/api/brands/:id` | `DELETE` | Manager/Admin | Xóa hãng. |

---

## 3. Products

### Catalog public

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/products` | `GET` | Public | Sản phẩm `ACTIVE` thuộc brand `ACTIVE`. Query: `search`, `min_price`, `max_price`, `brand_id`, `page`, `limit` (1-100, mặc định 10), `offset` (mặc định 0). |
| `/api/products/:id` | `GET` | Public | Chi tiết sản phẩm được phép hiển thị; không có/ẩn/brand ẩn trả 404. |
| `/api/products/:id/quantity` | `GET` | Public | Kiểm tra tồn kho. Query tùy chọn: `quantity`. |

`GET /api/products` không trả về sản phẩm `INACTIVE` hoặc `DELETED`.

Response v2 có `data` và `pagination`. Metadata gồm `total`, `page`, `limit`,
`offset` và `total_pages` (legacy: `totalPages`). `total` áp dụng cùng bộ lọc với
danh sách, kể cả khi trang yêu cầu không có dữ liệu. Nếu gửi cả `page` và `offset`,
hai giá trị phải tương ứng.
Page/limit/offset sai, giá âm/không hữu hạn hoặc `min_price > max_price` trả HTTP 400.

### Quản trị sản phẩm

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/products/admin` | `GET` | Manager/Admin | Danh sách sản phẩm `ACTIVE` và `INACTIVE`, kể cả thuộc brand ẩn; không trả về `DELETED`. Query giống catalog public. |
| `/api/products` | `POST` | Manager/Admin | Tạo sản phẩm mới, mặc định `ACTIVE`. |
| `/api/products/:id` | `PATCH` | Manager/Admin | Partial update những trường được gửi; status chỉ gồm ACTIVE/INACTIVE/DELETED. Không sửa được sản phẩm đã DELETED. |
| `/api/products/:id` | `DELETE` | Manager/Admin | Xóa mềm bằng cách chuyển trạng thái sang `DELETED`. Sản phẩm không còn xuất hiện trên frontend. |

Body tạo/cập nhật sản phẩm:

```json
{
  "brand_id": 1,
  "name": "iPhone 14 Pro Max",
  "storage": "256GB",
  "p_color": "Tím",
  "description": "Mô tả sản phẩm",
  "price": 25000000,
  "quantity": 10,
  "image_url": "https://example.com/phone.jpg",
  "status": "ACTIVE"
}
```

PATCH không yêu cầu gửi lại name/price/quantity khi chỉ sửa trường khác. Brand phải
tồn tại; giá hữu hạn, không âm, tối đa hai chữ số thập phân; tồn kho là số nguyên
không âm. Chỉ chấp nhận các trường trong body mẫu. Image URL dùng HTTP/HTTPS.
Sản phẩm INACTIVE vẫn xóa mềm được; các snapshot trong đơn hàng được giữ nguyên.

---

## 4. Customers, Cart và Checkout

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/customers` | `GET` | Admin | Danh sách khách hàng. Query: `search`, `limit`, `offset`. |
| `/api/customers/:id` | `GET` | Chính khách hàng hoặc Admin | Chi tiết khách hàng. |
| `/api/customers` | `POST` | Admin | Tạo khách hàng an toàn. Body: `full_name`, `username`, `password`, `phone`, `email`, `address`. Khách tự đăng ký qua `/api/auth/customer/register`. |
| `/api/customers/:id` | `PATCH` / `PUT` cũ | Chính khách hàng hoặc Admin | Cập nhật các trường hồ sơ được gửi; username và mật khẩu được giữ nguyên khi không gửi. |
| `/api/customers/:id` | `DELETE` | Admin | Xóa mềm bằng status = DELETED; giữ đơn, hóa đơn và giỏ hàng. Token cũ và đăng nhập bị từ chối. |
| `/api/customers/:id/cart` | `GET` | Chính khách hàng | Xem giỏ hàng và `total_amount`. |
| `/api/customers/:id/cart` | `POST` | Chính khách hàng | Thêm sản phẩm. Body: `product_id`, `quantity`. |
| `/api/customers/:id/cart/:productId` | `PUT` | Chính khách hàng | Cập nhật số lượng. Body: `quantity`. |
| `/api/customers/:id/cart/:productId` | `DELETE` | Chính khách hàng | Xóa sản phẩm khỏi giỏ. |
| `/api/customers/:id/checkout` | `POST` | Chính khách hàng | Tạo đơn từ giỏ và trừ tồn kho. Body: `shipping_address`. |
| `/api/customers/:id/orders` | `GET` | Chính khách hàng | Danh sách đơn hàng. Query tùy chọn: `status`. |
| `/api/customers/:id/orders/:orderId` | `GET` | Chính khách hàng | Chi tiết đơn và danh sách `items`. |
| `/api/customers/:id/orders/:orderId/cancel` | `PUT` | Chính khách hàng | Khách chỉ hủy được đơn `PENDING`; tự động hoàn tồn kho đúng một lần. Bắt buộc body `cancel_reason`. |

Body hủy đơn:

```json
{
  "cancel_reason": "Đặt nhầm sản phẩm"
}
```

Lý do hủy được lưu tại `orders.cancel_reason` và trả về trong danh sách/chi tiết đơn hàng.

ID khách hàng trên URL phải khớp người dùng đã xác thực trong token. Chi tiết và
hủy đơn kiểm tra thêm chủ sở hữu đơn trong database. Thiếu xác thực trả HTTP 401;
truy cập customer ID khác trả 403; đơn không thuộc khách trả 404.
Checkout khóa và đọc lại giỏ trong transaction, lấy giá từ database và chỉ chấp nhận
sản phẩm `ACTIVE` còn đủ tồn kho. Sản phẩm không có trả 404; sản phẩm ngừng bán hoặc
thiếu tồn kho trả 409. Mọi lỗi rollback toàn bộ thao tác.

Giỏ hàng nhận `product_id` là số nguyên dương, `quantity` là số nguyên 1–999; chuỗi số
được chuẩn hóa trước phép cộng. Kiểm tra sản phẩm/brand ACTIVE và tổng số lượng trong
giỏ không vượt tồn kho. Thêm/cập nhật đồng thời dùng transaction và khóa để không
mất cập nhật hoặc cộng chuỗi. Checkout tiếp tục đọc lại giỏ và kiểm tra tồn kho.
Frontend giữ món ngừng bán trong giỏ để khách có thể xóa, không âm thầm bỏ món.

---

## 5. Employees

Danh sách vai trò được tải từ `GET /api/roles` (Employee/Manager/Admin).
Response v2 chứa mảng `{ id, name, role_key }` trong `data`; chỉ gồm `ADMIN`, `EMPLOYEE`, `MANAGER`.
Frontend kiểm tra quyền theo role key, không suy diễn từ ID cố định.
Form tạo/cập nhật gửi `role_id` lấy từ danh sách này; backend kiểm tra vai trò tồn tại
và được phép gán cho nhân viên. ID không hợp lệ hoặc role `CUSTOMER` trả HTTP 400.
Không tự động sửa quyền nhân viên hiện có hoặc xóa role trong database.

Email nhân viên là thông tin liên hệ tùy chọn, được lưu trong `employees.email`
(`VARCHAR(255) NULL`) và trả về ở API danh sách/chi tiết nhân viên. Email được trim,
kiểm tra định dạng và giới hạn 255 ký tự; sai định dạng trả HTTP 400. Khi tạo mà
không gửi email, giá trị là NULL. Khi cập nhật, không gửi email sẽ giữ nguyên;
gửi NULL hoặc chuỗi rỗng sẽ xóa email. Không áp đặt unique hoặc dùng email làm username.

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/employees` | `GET` | Admin | Danh sách nhân viên. Query: `search`, `status`, `role_id`, `limit`, `offset`. |
| `/api/employees/:id` | `GET` | Admin | Chi tiết nhân viên. |
| `/api/employees` | `POST` | Admin | Tạo nhân viên, mật khẩu được băm. |
| `/api/employees/:id` | `PUT` | Admin | Cập nhật nhân viên. |
| `/api/employees/:id` | `DELETE` | Admin | Khóa mềm bằng `status = INACTIVE`. |

---

## 6. Orders và POS

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/orders` | `GET` | Employee+ | Danh sách đơn. Query: `search`, `status`, `customer_id`, `employee_id`, `start_date`, `end_date`, `limit`, `offset`; ngày lọc theo `created_at`. |
| `/api/orders/stats` | `GET` | Manager/Admin | Thống kê đơn hàng/doanh thu. Query tùy chọn: `start_date`, `end_date`. |
| `/api/orders/:id` | `GET` | Khách sở hữu đơn hoặc Employee/Manager/Admin | Chi tiết đơn và `items`; đơn của khách khác trả 404. |
| `/api/orders` | `POST` | Employee+ | Tạo đơn POS. Gửi `complete_now: true` để hoàn tất và xuất hóa đơn trong cùng transaction. |
| `/api/orders/:id` | `PATCH` / `PUT` cũ | Employee+ | Sửa customer_name/customer_phone/shipping_address khi đơn PENDING/CONFIRMED. PATCH không nhận status. PUT cũ vẫn nhận chuyển trạng thái theo quy tắc cũ. |
| `/api/orders/:id/approve` | `PUT` | Employee+ | Duyệt đơn sang `CONFIRMED` và gán nhân viên xác nhận nếu đơn chưa có người xử lý. |
| `/api/orders/:id/complete` | `PUT` | Employee+ | Hoàn thành đơn và tạo hóa đơn trong cùng transaction; lỗi hóa đơn rollback cả trạng thái. |
| `/api/orders/:id/cancel` | `PUT` | Employee+ | Hủy đơn và hoàn kho đúng một lần; bắt buộc có `cancel_reason`. |
| `/api/orders/:id` | `DELETE` | Admin | Tương thích URL cũ bằng nghiệp vụ hủy; bắt buộc cancel_reason. Hoàn kho một lần, không hard delete. Đơn COMPLETED/CANCELLED trả 409. |

Body tạo đơn POS:

```json
{
  "customer_id": 1,
  "customer_name": "Nguyễn Văn A",
  "customer_phone": "0900000000",
  "shipping_address": "Mua tại quầy",
  "complete_now": true,
  "items": [
    { "product_id": 12, "quantity": 2 },
    { "product_id": 18, "quantity": 1 }
  ]
}
```

`items` bắt buộc có ít nhất một phần tử. Giá, thành tiền từng dòng và tổng tiền được
tính từ giá trong database theo đơn vị nhỏ nhất. Nếu tổng vượt miền lưu của
`DECIMAL(15,2)`, API trả HTTP 409 trước khi tạo đơn hoặc trừ kho.

Mặc định POST tạo đơn `PENDING`. Với `complete_now: true`, tồn kho, đơn và hóa đơn
được ghi trong cùng transaction, và HTTP 201 trả đơn `COMPLETED`. Nếu xuất hóa đơn
thất bại, transaction rollback cả đơn và tồn kho.

Người tạo POS lấy từ nhân viên đã xác thực, bỏ qua employee_id do client gửi.
Không cho cập nhật customer_id, employee_id, total_amount hoặc timestamp từ API PUT.
Nếu không gửi mã đơn POS, API sinh `ORD-<UUID>` như checkout. Mã được lưu với
unique index. Mã tự sinh bị trùng được thử lại tối đa hai lần; mã do client gửi bị trùng
trả HTTP 409.

POS khách lẻ gửi `customer_id: null` hoặc bỏ trường này. Đơn lưu customer_id NULL,
customer_name/customer_phone là snapshot; không tạo tài khoản `walkin-pos`.
Với khách có tài khoản, chỉ nhận customer_id ACTIVE; nếu không gửi tên/số điện thoại,
snapshot lấy từ hồ sơ đã khóa trong transaction. Khách đã xóa không được tạo giao dịch mới.
Chuyển trạng thái ghi người thao tác, trạng thái trước/sau và thời điểm vào log sau commit.

Đơn bắt đầu ở `PENDING`. POS hoàn tất ngay vẫn đi qua các bước dưới đây:

| Trạng thái hiện tại | Trạng thái tiếp theo |
| :--- | :--- |
| `PENDING` | `CONFIRMED`, `CANCELLED` |
| `CONFIRMED` | `COMPLETED`, `CANCELLED` |
| `COMPLETED` | Không có |
| `CANCELLED` | Không có |

Trạng thái không hợp lệ trả 400; chuyển trạng thái sai hoặc lặp lại trả 409.
Server thiết lập các timestamp chuyển trạng thái. Khi xác nhận, hệ thống gán
nhân viên từ token cho đơn chưa có người xử lý và giữ người đã được gán cho đơn
POS. Hóa đơn ghi nhận nhân viên hoàn thành từ token. Hủy đơn và hoàn thành khóa
cùng bản ghi đơn để ngăn hoàn kho hoặc xuất hóa đơn lặp khi có request đồng thời.

### Ngày báo cáo và ghi nhận doanh thu

`GET /api/orders`, `GET /api/orders/stats`, `GET /api/invoices` nhận `start_date`
và `end_date` dạng `YYYY-MM-DD`, có thể gửi một hoặc cả hai. Ngày phải tồn tại,
không được rỗng/lặp/dạng object; ngày bắt đầu không được sau ngày kết thúc.
Lỗi trả HTTP 400. Khoảng hỗ trợ là `1000-01-01` đến `9999-12-30`.
Ngày kết thúc bao gồm toàn bộ ngày đó: `timestamp < DATE_ADD(end_date, INTERVAL 1 DAY)`.

Ngày nghiệp vụ theo giờ Việt Nam (UTC+7). Pool cấu hình `timezone: +07:00` và
đặt timezone cho từng connection. JSON timestamp có timezone được frontend hiển thị
theo `Asia/Ho_Chi_Minh`, không phụ thuộc timezone máy chủ hoặc trình duyệt.

Các trường dưới đây nằm trong `data` của response v2:

| Trường | Ý nghĩa và mốc lọc ngày |
| :--- | :--- |
| `total_orders` | Đơn được tạo trong kỳ, theo `created_at`. |
| `pending_orders` | Đơn hiện `PENDING`, theo `created_at`. |
| `confirmed_orders` | Đơn hiện `CONFIRMED`, theo `confirmed_at`. |
| `completed_orders` | Đơn hiện `COMPLETED`, theo `completed_at`. |
| `cancelled_orders` | Đơn hiện `CANCELLED`, theo `cancelled_at`. |
| `total_revenue` | Tổng tiền đơn hiện `COMPLETED`, theo `completed_at`. |
| `undated_completed_orders` | Số đơn `COMPLETED` thiếu `completed_at`, trên toàn bộ dữ liệu. |
| `undated_completed_amount` | Tổng tiền các đơn thiếu ngày hoàn thành, trên toàn bộ dữ liệu. |

Các nhóm trạng thái dùng mốc khác nhau nên không nhất thiết cộng bằng `total_orders`.
Đây là thống kê trạng thái hiện tại, không tái dựng lịch sử chuyển trạng thái.
Đơn tạo tháng trước, hoàn thành tháng sau được ghi doanh thu vào tháng hoàn thành.
Đơn chưa hoàn thành hoặc đã hủy không đóng góp doanh thu.

Đơn hoàn thành thiếu `completed_at` được tính trong tổng toàn thời gian, nhưng không
thuộc thống kê theo khoảng ngày. Dashboard và trang hóa đơn hiển thị cảnh báo khi
có đơn thiếu thời điểm hoàn thành.
Với giao dịch mới, `invoices.created_at` dùng cùng thời điểm với `orders.completed_at`
trong transaction hoàn thành; thời gian được lưu ở độ chính xác giây của schema hiện có.
Danh sách hóa đơn lọc theo ngày xuất; danh sách đơn lọc theo ngày tạo.

Body nhân viên hủy đơn:

```json
{
  "cancel_reason": "Khách yêu cầu hủy đơn"
}
```

---

## 7. Invoices

| Endpoint | Method | Quyền | Mô tả |
| :--- | :--- | :--- | :--- |
| `/api/invoices` | `GET` | Employee+ | Danh sách hóa đơn. Query: `search`, `order_id`, `employee_id`, `start_date`, `end_date`, `limit`, `offset`. |
| `/api/invoices/:id` | `GET` | Employee+ | Chi tiết hóa đơn. |
| `/api/invoices` | `POST` | Employee+ | Trả 405; chỉ tạo hóa đơn trong nghiệp vụ hoàn thành đơn. |
| `/api/invoices/:id` | `PUT` | Manager/Admin | Trả 405; không sửa tiền hoặc chủ đơn của hóa đơn. |
| `/api/invoices/:id` | `DELETE` | Manager/Admin | Trả 405; bảo toàn lịch sử hóa đơn. |

Hóa đơn chỉ đọc.
Hóa đơn mới có mã `INV-O<order_id>`, được tạo trong transaction hoàn tất đơn.
Mã hóa đơn lịch sử được giữ nguyên.

---

## Database schema

Cài mới bằng [database/db.sql](database/db.sql). Schema sử dụng `employees.email`
cho email tùy chọn, `customers.status` cho trạng thái tài khoản, và
`orders.cancel_reason` cho lý do hủy. `orders.customer_id` cho phép NULL đối với
khách lẻ. `orders.order_code`, `invoices.invoice_code` và `invoices.order_id`
có unique index. Database được tạo bằng schema cũ cần đối chiếu các trường và
ràng buộc này trước khi khởi động.

Schema cũng giữ cấu trúc bảng khuyến mãi, chi tiết sản phẩm và hỗ trợ có trong
database hiện hữu. API bán hàng không yêu cầu dữ liệu trong các bảng này.
