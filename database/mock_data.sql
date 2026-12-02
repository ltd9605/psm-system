-- ==========================================
-- DỮ LIỆU MẪU CHO DATABASE PHÁT TRIỂN
-- Dữ liệu nghiệp vụ lấy từ psm_system, thông tin riêng tư dùng dữ liệu mẫu.
-- Giữ tài khoản và mật khẩu demo đã có. Chỉ dùng với schema mới, chưa có dữ liệu.
-- ==========================================

SET NAMES utf8mb4;
START TRANSACTION;

INSERT INTO `roles` (`id`, `name`) VALUES
(1, 'ADMIN'),
(2, 'EMPLOYEE'),
(3, 'MANAGER');

INSERT INTO `brands` (`id`, `name`, `description`, `status`, `created_at`) VALUES
(1, 'Apple', 'iPhone chạy iOS, nổi bật ở chip Apple silicon, hệ sinh thái và tính năng quyền riêng tư.', 'ACTIVE', '2026-11-07 07:41:11'),
(2, 'Samsung', 'Galaxy S, Galaxy Z và Galaxy A với màn hình AMOLED, camera, Galaxy AI và điện thoại gập.', 'ACTIVE', '2026-11-07 07:41:11'),
(3, 'Xiaomi', 'Xiaomi và Redmi với camera Leica trên dòng flagship, HyperOS và nhiều phân khúc giá.', 'ACTIVE', '2026-11-07 07:41:11'),
(4, 'Oppo', 'OPPO Find và Reno, tập trung nhiếp ảnh Hasselblad, SUPERVOOC và ColorOS.', 'ACTIVE', '2026-11-07 07:41:11'),
(5, 'Vivo', 'vivo X và V với hệ thống camera ZEISS, chụp chân dung, pin lớn và OriginOS.', 'ACTIVE', '2026-11-07 07:41:11');

INSERT INTO `employees` (`id`, `full_name`, `username`, `password`, `phone`, `status`, `role_id`, `created_at`, `updated_at`, `email`) VALUES
(1, 'Nhân viên 1', 'emp1', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000001', 'ACTIVE', 1, '2026-11-07 07:41:11', '2026-11-28 07:08:39', NULL),
(2, 'Nhân viên 2', 'emp2', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000002', 'ACTIVE', 1, '2026-11-07 07:41:11', '2026-11-28 07:12:02', NULL),
(3, 'Nhân viên 3', 'emp3', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000003', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(4, 'Nhân viên 4', 'emp4', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000004', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(5, 'Nhân viên 5', 'emp5', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000005', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(6, 'Nhân viên 6', 'emp6', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000006', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(7, 'Nhân viên 7', 'emp7', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000007', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(8, 'Nhân viên 8', 'emp8', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000008', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-28 07:12:02', NULL),
(9, 'Nhân viên 9', 'emp9', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000009', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(10, 'Nhân viên 10', 'emp10', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000010', 'ACTIVE', 3, '2026-11-07 07:41:11', '2026-11-28 07:12:02', NULL),
(11, 'Nhân viên 11', 'emp11', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000011', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(12, 'Nhân viên 12', 'emp12', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000012', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(13, 'Nhân viên 13', 'emp13', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000013', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(14, 'Nhân viên 14', 'emp14', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000014', 'ACTIVE', 3, '2026-11-07 07:41:11', '2026-11-28 07:12:02', NULL),
(15, 'Nhân viên 15', 'emp15', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000015', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(16, 'Nhân viên 16', 'emp16', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000016', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(17, 'Nhân viên 17', 'emp17', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000017', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(18, 'Nhân viên 18', 'emp18', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000018', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(19, 'Nhân viên 19', 'emp19', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000019', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL),
(20, 'Nhân viên 20', 'emp20', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', '0902000020', 'ACTIVE', 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11', NULL);

INSERT INTO `customers` (`id`, `full_name`, `username`, `phone`, `password`, `email`, `address`, `created_at`, `updated_at`, `status`) VALUES
(1, 'Khách hàng 1', 'cust1', '0912000001', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust1@gmail.com', 'Số 1 Đường ABC, Quận 6, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(2, 'Khách hàng 2', 'cust2', '0912000002', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust2@gmail.com', 'Số 2 Đường ABC, Quận 11, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(3, 'Khách hàng 3', 'cust3', '0912000003', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust3@gmail.com', 'Số 3 Đường ABC, Quận 3, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(4, 'Khách hàng 4', 'cust4', '0912000004', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust4@gmail.com', 'Số 4 Đường ABC, Quận 10, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(5, 'Khách hàng 5', 'cust5', '0912000005', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust5@gmail.com', 'Số 5 Đường ABC, Quận 3, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(6, 'Khách hàng 6', 'cust6', '0912000006', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust6@gmail.com', 'Số 6 Đường ABC, Quận 7, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(7, 'Khách hàng 7', 'cust7', '0912000007', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust7@gmail.com', 'Số 7 Đường ABC, Quận 8, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(8, 'Khách hàng 8', 'cust8', '0912000008', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust8@gmail.com', 'Số 8 Đường ABC, Quận 8, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(9, 'Khách hàng 9', 'cust9', '0912000009', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust9@gmail.com', 'Số 9 Đường ABC, Quận 10, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(10, 'Khách hàng 10', 'cust10', '0912000010', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust10@gmail.com', 'Số 10 Đường ABC, Quận 3, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(11, 'Khách hàng 11', 'cust11', '0912000011', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust11@gmail.com', 'Số 11 Đường ABC, Quận 6, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(12, 'Khách hàng 12', 'cust12', '0912000012', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust12@gmail.com', 'Số 12 Đường ABC, Quận 5, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(13, 'Khách hàng 13', 'cust13', '0912000013', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust13@gmail.com', 'Số 13 Đường ABC, Quận 8, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(14, 'Khách hàng 14', 'cust14', '0912000014', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust14@gmail.com', 'Số 14 Đường ABC, Quận 12, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(15, 'Khách hàng 15', 'cust15', '0912000015', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust15@gmail.com', 'Số 15 Đường ABC, Quận 7, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(16, 'Khách hàng 16', 'cust16', '0912000016', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust16@gmail.com', 'Số 16 Đường ABC, Quận 10, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(17, 'Khách hàng 17', 'cust17', '0912000017', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust17@gmail.com', 'Số 17 Đường ABC, Quận 6, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(18, 'Khách hàng 18', 'cust18', '0912000018', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust18@gmail.com', 'Số 18 Đường ABC, Quận 9, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(19, 'Khách hàng 19', 'cust19', '0912000019', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust19@gmail.com', 'Số 19 Đường ABC, Quận 1, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE'),
(20, 'Khách hàng 20', 'cust20', '0912000020', '$2b$10$rzSp2Hmc8xdbg0XWqrzQJut1.NOjOyAlD/EO5wU66s0iyBiqKzNUS', 'cust20@gmail.com', 'Số 20 Đường ABC, Quận 10, TP.HCM', '2026-11-07 07:41:11', '2026-11-07 07:41:11', 'ACTIVE');

INSERT INTO `products` (`id`, `brand_id`, `name`, `storage`, `p_color`, `description`, `price`, `quantity`, `image_url`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'iPhone 18 Pro Max - Đỏ Burgundy', '256GB', 'Đỏ Burgundy', 'Flagship 2026 của Apple với chip A20 Pro, camera Fusion 48MP có khẩu độ thay đổi, ProMotion 120Hz và Apple Intelligence. Phiên bản 256GB, màu Đỏ Burgundy.', 41999000.00, 25, 'https://static.iphoned.nl/orca/products/31301/apple-iphone-18-pro-max.png', 'DELETED', '2026-11-07 07:41:11', '2026-11-28 07:06:27'),
(2, 1, 'iPhone 18 Pro Max - Đỏ Burgundy', '512GB', 'Đỏ Burgundy', 'Flagship 2026 của Apple với chip A20 Pro, camera Fusion 48MP có khẩu độ thay đổi, ProMotion 120Hz và Apple Intelligence. Phiên bản 512GB, màu Đỏ Burgundy.', 48499000.00, 42, 'https://static.iphoned.nl/orca/products/31301/apple-iphone-18-pro-max.png', 'DELETED', '2026-11-07 07:41:11', '2026-11-28 07:06:31'),
(3, 1, 'iPhone 18 Pro Max - Đỏ Burgundy', '1TB', 'Đỏ Burgundy', 'Flagship 2026 của Apple với chip A20 Pro, camera Fusion 48MP có khẩu độ thay đổi, ProMotion 120Hz và Apple Intelligence. Phiên bản 1TB, màu Đỏ Burgundy.', 61499000.00, 59, 'https://static.iphoned.nl/orca/products/31301/apple-iphone-18-pro-max.png', 'DELETED', '2026-11-07 07:41:11', '2026-11-28 07:06:33'),
(4, 1, 'iPhone 18 Pro Max - Đỏ Burgundy', '2TB', 'Đỏ Burgundy', 'Flagship 2026 của Apple với chip A20 Pro, camera Fusion 48MP có khẩu độ thay đổi, ProMotion 120Hz và Apple Intelligence. Phiên bản 2TB, màu Đỏ Burgundy.', 80999000.00, 13, 'https://static.iphoned.nl/orca/products/31301/apple-iphone-18-pro-max.png', 'DELETED', '2026-11-07 07:41:11', '2026-11-28 07:06:35'),
(5, 1, 'iPhone 18 Pro - Băng Thanh', '256GB', 'Băng Thanh', 'iPhone Pro 2026 với chip A20 Pro, camera Fusion 48MP có khẩu độ thay đổi, màn hình ProMotion và kết nối 5G. Phiên bản 256GB, màu Băng Thanh.', 38999000.00, 30, 'https://www.mobiledokan.com/media/apple-iphone-18-pro-glacier-official-image.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(6, 1, 'iPhone 18 Pro - Băng Thanh', '512GB', 'Băng Thanh', 'iPhone Pro 2026 với chip A20 Pro, camera Fusion 48MP có khẩu độ thay đổi, màn hình ProMotion và kết nối 5G. Phiên bản 512GB, màu Băng Thanh.', 45499000.00, 47, 'https://www.mobiledokan.com/media/apple-iphone-18-pro-glacier-official-image.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(7, 1, 'iPhone 18 Pro - Băng Thanh', '1TB', 'Băng Thanh', 'iPhone Pro 2026 với chip A20 Pro, camera Fusion 48MP có khẩu độ thay đổi, màn hình ProMotion và kết nối 5G. Phiên bản 1TB, màu Băng Thanh.', 58499000.00, 64, 'https://www.mobiledokan.com/media/apple-iphone-18-pro-glacier-official-image.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(8, 1, 'iPhone 17 Pro Max - Xanh Đậm', '256GB', 'Xanh Đậm', 'iPhone cao cấp với A19 Pro, camera Fusion 48MP, ProMotion 120Hz và hệ điều hành iOS. Phiên bản 256GB, màu Xanh Đậm.', 34990000.00, 18, 'https://re.now/cdn/shop/files/OPM-3146_Apple_iPhone17ProMax_blue_image1_df5a3eed-3930-4238-a97d-6751f4318212.png?v=1768291851&width=1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(9, 1, 'iPhone 17 Pro Max - Xanh Đậm', '512GB', 'Xanh Đậm', 'iPhone cao cấp với A19 Pro, camera Fusion 48MP, ProMotion 120Hz và hệ điều hành iOS. Phiên bản 512GB, màu Xanh Đậm.', 40990000.00, 35, 'https://re.now/cdn/shop/files/OPM-3146_Apple_iPhone17ProMax_blue_image1_df5a3eed-3930-4238-a97d-6751f4318212.png?v=1768291851&width=1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(10, 1, 'iPhone 17 Pro Max - Xanh Đậm', '1TB', 'Xanh Đậm', 'iPhone cao cấp với A19 Pro, camera Fusion 48MP, ProMotion 120Hz và hệ điều hành iOS. Phiên bản 1TB, màu Xanh Đậm.', 52990000.00, 52, 'https://re.now/cdn/shop/files/OPM-3146_Apple_iPhone17ProMax_blue_image1_df5a3eed-3930-4238-a97d-6751f4318212.png?v=1768291851&width=1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(11, 1, 'iPhone 17 - Tím Lavender', '256GB', 'Tím Lavender', 'iPhone thế hệ 17 với chip A19, màn hình ProMotion 120Hz, camera Fusion 48MP và kết nối 5G. Phiên bản 256GB, màu Tím Lavender.', 22990000.00, 69, 'https://creativehub.teliacompany.com/m/7563704398a3da5f/original/iPhone_17_Lavender_PDP_Image_Position_1__WWEN.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(12, 1, 'iPhone 17 - Tím Lavender', '512GB', 'Tím Lavender', 'iPhone thế hệ 17 với chip A19, màn hình ProMotion 120Hz, camera Fusion 48MP và kết nối 5G. Phiên bản 512GB, màu Tím Lavender.', 28490000.00, 23, 'https://creativehub.teliacompany.com/m/7563704398a3da5f/original/iPhone_17_Lavender_PDP_Image_Position_1__WWEN.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(13, 2, 'Samsung Galaxy S26 Ultra - Tím Cobalt', '256GB', 'Tím Cobalt', 'Galaxy S26 Ultra với camera chính 200MP, bút S Pen, Galaxy AI và màn hình chống nhìn trộm. Phiên bản 256GB, màu Tím Cobalt.', 33990000.00, 40, 'https://pdaplaza.com/cdn/shop/files/buy-samsung-galaxy-s26-ultra-5g-dual-sim-sm-s9480-12gb-256gb-cobalt-972.webp?v=1772134099&width=1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(14, 2, 'Samsung Galaxy S26 Ultra - Tím Cobalt', '512GB', 'Tím Cobalt', 'Galaxy S26 Ultra với camera chính 200MP, bút S Pen, Galaxy AI và màn hình chống nhìn trộm. Phiên bản 512GB, màu Tím Cobalt.', 38990000.00, 57, 'https://pdaplaza.com/cdn/shop/files/buy-samsung-galaxy-s26-ultra-5g-dual-sim-sm-s9480-12gb-256gb-cobalt-972.webp?v=1772134099&width=1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(15, 2, 'Samsung Galaxy S26 Ultra - Tím Cobalt', '1TB', 'Tím Cobalt', 'Galaxy S26 Ultra với camera chính 200MP, bút S Pen, Galaxy AI và màn hình chống nhìn trộm. Phiên bản 1TB, màu Tím Cobalt.', 46990000.00, 11, 'https://pdaplaza.com/cdn/shop/files/buy-samsung-galaxy-s26-ultra-5g-dual-sim-sm-s9480-12gb-256gb-cobalt-972.webp?v=1772134099&width=1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(16, 2, 'Samsung Galaxy S26+ - Xanh Dương', '256GB', 'Xanh Dương', 'Galaxy S26+ với màn hình AMOLED 120Hz, hệ sinh thái Galaxy AI, camera nhiều tiêu cự và kết nối 5G. Phiên bản 256GB, màu Xanh Dương.', 26990000.00, 28, 'https://eurosuper.vtexassets.com/arquivos/ids/213731/image-bd3de113944047b88317adc0db73c799.jpg?v=639154311393170000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(17, 2, 'Samsung Galaxy S26+ - Xanh Dương', '512GB', 'Xanh Dương', 'Galaxy S26+ với màn hình AMOLED 120Hz, hệ sinh thái Galaxy AI, camera nhiều tiêu cự và kết nối 5G. Phiên bản 512GB, màu Xanh Dương.', 30990000.00, 45, 'https://eurosuper.vtexassets.com/arquivos/ids/213731/image-bd3de113944047b88317adc0db73c799.jpg?v=639154311393170000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(18, 2, 'Samsung Galaxy Z Fold8 - Tím Lavender', '256GB', 'Tím Lavender', 'Điện thoại gập kiểu sách với màn hình lớn linh hoạt, đa nhiệm Galaxy AI và Snapdragon 8 Elite Gen 5 for Galaxy. Phiên bản 256GB, màu Tím Lavender.', 44990000.00, 62, 'https://image.coolblue.nl/500x500/products/597576397', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(19, 2, 'Samsung Galaxy Z Fold8 - Tím Lavender', '512GB', 'Tím Lavender', 'Điện thoại gập kiểu sách với màn hình lớn linh hoạt, đa nhiệm Galaxy AI và Snapdragon 8 Elite Gen 5 for Galaxy. Phiên bản 512GB, màu Tím Lavender.', 48990000.00, 16, 'https://image.coolblue.nl/500x500/products/597576397', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(20, 2, 'Samsung Galaxy Z Fold8 - Tím Lavender', '1TB', 'Tím Lavender', 'Điện thoại gập kiểu sách với màn hình lớn linh hoạt, đa nhiệm Galaxy AI và Snapdragon 8 Elite Gen 5 for Galaxy. Phiên bản 1TB, màu Tím Lavender.', 54990000.00, 33, 'https://image.coolblue.nl/500x500/products/597576397', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(21, 2, 'Samsung Galaxy A57 5G - Đen', '128GB', 'Đen', 'Galaxy A57 tầm trung với màn hình Super AMOLED, camera chống rung OIS, kết nối 5G và sạc nhanh. Phiên bản 128GB, màu Đen.', 9490000.00, 50, 'https://nova.sn/42610-large_default/samsung-galaxy-a57-5g-512-go-12-go-ram.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(22, 2, 'Samsung Galaxy A57 5G - Đen', '256GB', 'Đen', 'Galaxy A57 tầm trung với màn hình Super AMOLED, camera chống rung OIS, kết nối 5G và sạc nhanh. Phiên bản 256GB, màu Đen.', 11490000.00, 67, 'https://nova.sn/42610-large_default/samsung-galaxy-a57-5g-512-go-12-go-ram.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(23, 2, 'Samsung Galaxy Z Flip8 - Xanh Mint', '256GB', 'Xanh Mint', 'Điện thoại gập vỏ sò Galaxy Z Flip8 với FlexWindow lớn, FlexCam 50MP và hỗ trợ Galaxy AI. Phiên bản 256GB, màu Xanh Mint.', 27990000.00, 21, 'https://backend.paiinternational.in/media/images/1_zfJkrqc.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(24, 2, 'Samsung Galaxy Z Flip8 - Xanh Mint', '512GB', 'Xanh Mint', 'Điện thoại gập vỏ sò Galaxy Z Flip8 với FlexWindow lớn, FlexCam 50MP và hỗ trợ Galaxy AI. Phiên bản 512GB, màu Xanh Mint.', 31990000.00, 38, 'https://backend.paiinternational.in/media/images/1_zfJkrqc.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(25, 3, 'Xiaomi 18 Pro Max - Đen', '256GB', 'Đen', 'Flagship Xiaomi 2026 với Leica dual 200MP, màn hình phụ phía sau, hiệu năng Snapdragon và HyperOS 4. Phiên bản 256GB, màu Đen.', 26990000.00, 55, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/d/i/dien-thoai-xiaomi-18-pro-max-2_1_1_1.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(26, 3, 'Xiaomi 18 Pro Max - Đen', '512GB', 'Đen', 'Flagship Xiaomi 2026 với Leica dual 200MP, màn hình phụ phía sau, hiệu năng Snapdragon và HyperOS 4. Phiên bản 512GB, màu Đen.', 30990000.00, 9, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/d/i/dien-thoai-xiaomi-18-pro-max-2_1_1_1.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(27, 3, 'Xiaomi 18 Pro Max - Đen', '1TB', 'Đen', 'Flagship Xiaomi 2026 với Leica dual 200MP, màn hình phụ phía sau, hiệu năng Snapdragon và HyperOS 4. Phiên bản 1TB, màu Đen.', 36990000.00, 26, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/d/i/dien-thoai-xiaomi-18-pro-max-2_1_1_1.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(28, 3, 'Xiaomi 18 Pro - Trắng', '256GB', 'Trắng', 'Flagship Xiaomi 18 Pro với Leica dual 200MP, màn hình phụ phía sau và HyperOS 4. Phiên bản 256GB, màu Trắng.', 22990000.00, 43, 'https://www.superplanshet.ru/images/Xiaomi_18_Pro_94122.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(29, 3, 'Xiaomi 18 Pro - Trắng', '512GB', 'Trắng', 'Flagship Xiaomi 18 Pro với Leica dual 200MP, màn hình phụ phía sau và HyperOS 4. Phiên bản 512GB, màu Trắng.', 25990000.00, 60, 'https://www.superplanshet.ru/images/Xiaomi_18_Pro_94122.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(30, 3, 'Xiaomi 18 Pro - Trắng', '1TB', 'Trắng', 'Flagship Xiaomi 18 Pro với Leica dual 200MP, màn hình phụ phía sau và HyperOS 4. Phiên bản 1TB, màu Trắng.', 31990000.00, 14, 'https://www.superplanshet.ru/images/Xiaomi_18_Pro_94122.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(31, 3, 'Xiaomi 17 Ultra - Đen', '512GB', 'Đen', 'Xiaomi 17 Ultra với hệ thống camera hợp tác Leica, màn hình OLED 120Hz và sạc nhanh HyperCharge. Phiên bản 512GB, màu Đen.', 29990000.00, 31, 'https://www.pbtech.co.nz/imgprod/M/P/MPHMIX03117110__1.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(32, 3, 'Xiaomi 17 Ultra - Đen', '1TB', 'Đen', 'Xiaomi 17 Ultra với hệ thống camera hợp tác Leica, màn hình OLED 120Hz và sạc nhanh HyperCharge. Phiên bản 1TB, màu Đen.', 35990000.00, 48, 'https://www.pbtech.co.nz/imgprod/M/P/MPHMIX03117110__1.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(33, 3, 'Redmi Note 15 Pro+ 5G - Nâu Mocha', '256GB', 'Nâu Mocha', 'Dòng Redmi Note cao cấp với kết nối 5G, màn hình AMOLED, camera độ phân giải cao và pin lớn. Phiên bản 256GB, màu Nâu Mocha.', 10990000.00, 65, 'https://rimage.ripley.com.pe/home.ripley/Attachment/MKP/5258/PMP20001310769/full_image-1.jpeg', 'DELETED', '2026-11-07 07:41:11', '2026-11-28 07:06:41'),
(34, 3, 'Redmi Note 15 Pro+ 5G - Nâu Mocha', '512GB', 'Nâu Mocha', 'Dòng Redmi Note cao cấp với kết nối 5G, màn hình AMOLED, camera độ phân giải cao và pin lớn. Phiên bản 512GB, màu Nâu Mocha.', 12990000.00, 19, 'https://rimage.ripley.com.pe/home.ripley/Attachment/MKP/5258/PMP20001310769/full_image-1.jpeg', 'DELETED', '2026-11-07 07:41:11', '2026-11-28 07:06:44'),
(35, 3, 'Xiaomi 17 - Xanh Dương', '256GB', 'Xanh Dương', 'Xiaomi 17 nhỏ gọn với camera Leica, màn hình LTPO AMOLED và hiệu năng Snapdragon. Phiên bản 256GB, màu Xanh Dương.', 18990000.00, 36, 'https://www.stephanis.com.cy/media/products/XIA_E179BD1A09024.jpg?dimensions=1000x1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(36, 3, 'Xiaomi 17 - Xanh Dương', '512GB', 'Xanh Dương', 'Xiaomi 17 nhỏ gọn với camera Leica, màn hình LTPO AMOLED và hiệu năng Snapdragon. Phiên bản 512GB, màu Xanh Dương.', 21990000.00, 53, 'https://www.stephanis.com.cy/media/products/XIA_E179BD1A09024.jpg?dimensions=1000x1000', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(37, 4, 'OPPO Find X10 Pro Max - Xám Titan', '256GB', 'Xám Titan', 'Flagship OPPO 2026 với ba camera Hasselblad 200MP, Dimensity 9600 Pro, màn hình LTPO và ColorOS 17. Phiên bản 256GB, màu Xám Titan.', 29990000.00, 70, 'https://cdn.beebom.com/mobile/oppo-find-x10-pro-max-front-and-back3.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(38, 4, 'OPPO Find X10 Pro Max - Xám Titan', '512GB', 'Xám Titan', 'Flagship OPPO 2026 với ba camera Hasselblad 200MP, Dimensity 9600 Pro, màn hình LTPO và ColorOS 17. Phiên bản 512GB, màu Xám Titan.', 33990000.00, 24, 'https://cdn.beebom.com/mobile/oppo-find-x10-pro-max-front-and-back3.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(39, 4, 'OPPO Find X10 Pro Max - Xám Titan', '1TB', 'Xám Titan', 'Flagship OPPO 2026 với ba camera Hasselblad 200MP, Dimensity 9600 Pro, màn hình LTPO và ColorOS 17. Phiên bản 1TB, màu Xám Titan.', 39990000.00, 41, 'https://cdn.beebom.com/mobile/oppo-find-x10-pro-max-front-and-back3.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(40, 4, 'OPPO Find X10 - Xanh Băng', '256GB', 'Xanh Băng', 'OPPO Find X10 với hệ thống camera Hasselblad, màn hình LTPO 144Hz và ColorOS 17. Phiên bản 256GB, màu Xanh Băng.', 22990000.00, 58, 'https://www.mobiledokan.com/media/oppo-find-x10-glacier-blue-official-image.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(41, 4, 'OPPO Find X10 - Xanh Băng', '512GB', 'Xanh Băng', 'OPPO Find X10 với hệ thống camera Hasselblad, màn hình LTPO 144Hz và ColorOS 17. Phiên bản 512GB, màu Xanh Băng.', 26990000.00, 12, 'https://www.mobiledokan.com/media/oppo-find-x10-glacier-blue-official-image.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(42, 4, 'OPPO Find X9 Ultra - Trắng', '256GB', 'Trắng', 'Flagship tập trung nhiếp ảnh với hệ thống camera Hasselblad, màn hình AMOLED và sạc nhanh. Phiên bản 256GB, màu Trắng.', 25990000.00, 29, 'https://i.ebayimg.com/images/g/awUAAeSwE8Zp6X9z/s-l1200.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(43, 4, 'OPPO Find X9 Ultra - Trắng', '512GB', 'Trắng', 'Flagship tập trung nhiếp ảnh với hệ thống camera Hasselblad, màn hình AMOLED và sạc nhanh. Phiên bản 512GB, màu Trắng.', 29990000.00, 46, 'https://i.ebayimg.com/images/g/awUAAeSwE8Zp6X9z/s-l1200.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(44, 4, 'OPPO Find X9 Ultra - Trắng', '1TB', 'Trắng', 'Flagship tập trung nhiếp ảnh với hệ thống camera Hasselblad, màn hình AMOLED và sạc nhanh. Phiên bản 1TB, màu Trắng.', 35990000.00, 63, 'https://i.ebayimg.com/images/g/awUAAeSwE8Zp6X9z/s-l1200.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(45, 4, 'OPPO Reno16 Pro 5G - Trắng Pop', '256GB', 'Trắng Pop', 'OPPO Reno16 Pro 5G với camera chân dung AI, selfie góc siêu rộng và ColorOS 16. Phiên bản 256GB, màu Trắng Pop.', 16990000.00, 17, 'https://dmau.imgix.net/media/catalog/product/1/-/1-oppo_reno16_pro_5g_pop-white_front-back-logo-hero_4jnstuzgkm105qrn.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(46, 4, 'OPPO Reno16 Pro 5G - Trắng Pop', '512GB', 'Trắng Pop', 'OPPO Reno16 Pro 5G với camera chân dung AI, selfie góc siêu rộng và ColorOS 16. Phiên bản 512GB, màu Trắng Pop.', 19990000.00, 34, 'https://dmau.imgix.net/media/catalog/product/1/-/1-oppo_reno16_pro_5g_pop-white_front-back-logo-hero_4jnstuzgkm105qrn.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(47, 4, 'OPPO Reno16 5G - Trắng Pop', '256GB', 'Trắng Pop', 'OPPO Reno16 5G với chụp ảnh AI, camera selfie góc siêu rộng và sạc nhanh SUPERVOOC. Phiên bản 256GB, màu Trắng Pop.', 12990000.00, 51, 'https://images.fyndiq.se/images/f_auto/t_600x600/prod/6fd6ac82bf214875/b1a64cad97cd/smartphone-oppo-reno16-512-gb-6-32-5g', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(48, 4, 'OPPO Reno16 5G - Trắng Pop', '512GB', 'Trắng Pop', 'OPPO Reno16 5G với chụp ảnh AI, camera selfie góc siêu rộng và sạc nhanh SUPERVOOC. Phiên bản 512GB, màu Trắng Pop.', 15990000.00, 68, 'https://images.fyndiq.se/images/f_auto/t_600x600/prod/6fd6ac82bf214875/b1a64cad97cd/smartphone-oppo-reno16-512-gb-6-32-5g', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(49, 5, 'vivo X300 Ultra - Trắng Snow Peak', '256GB', 'Trắng Snow Peak', 'vivo X300 Ultra với camera ZEISS, màn hình AMOLED 144Hz, hiệu năng Snapdragon và sạc nhanh 100W. Phiên bản 256GB, màu Trắng Snow Peak.', 29990000.00, 22, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1776159225629/ca705be3437f29bdf6b7e5d5d842ed22.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(50, 5, 'vivo X300 Ultra - Trắng Snow Peak', '512GB', 'Trắng Snow Peak', 'vivo X300 Ultra với camera ZEISS, màn hình AMOLED 144Hz, hiệu năng Snapdragon và sạc nhanh 100W. Phiên bản 512GB, màu Trắng Snow Peak.', 33990000.00, 39, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1776159225629/ca705be3437f29bdf6b7e5d5d842ed22.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(51, 5, 'vivo X300 Ultra - Trắng Snow Peak', '1TB', 'Trắng Snow Peak', 'vivo X300 Ultra với camera ZEISS, màn hình AMOLED 144Hz, hiệu năng Snapdragon và sạc nhanh 100W. Phiên bản 1TB, màu Trắng Snow Peak.', 40990000.00, 56, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1776159225629/ca705be3437f29bdf6b7e5d5d842ed22.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(52, 5, 'vivo X300 Pro - Đen', '256GB', 'Đen', 'vivo X300 Pro tập trung camera ZEISS tele 200MP, hiệu năng Dimensity và OriginOS 6. Phiên bản 256GB, màu Đen.', 22990000.00, 10, 'https://img.yec.tw/zp/MerchandiseImages/519754B01A-SP-21309041.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(53, 5, 'vivo X300 Pro - Đen', '512GB', 'Đen', 'vivo X300 Pro tập trung camera ZEISS tele 200MP, hiệu năng Dimensity và OriginOS 6. Phiên bản 512GB, màu Đen.', 26990000.00, 27, 'https://img.yec.tw/zp/MerchandiseImages/519754B01A-SP-21309041.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(54, 5, 'vivo X300 Pro - Đen', '1TB', 'Đen', 'vivo X300 Pro tập trung camera ZEISS tele 200MP, hiệu năng Dimensity và OriginOS 6. Phiên bản 1TB, màu Đen.', 31990000.00, 44, 'https://img.yec.tw/zp/MerchandiseImages/519754B01A-SP-21309041.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(55, 5, 'vivo X300 - Xanh Mist', '256GB', 'Xanh Mist', 'vivo X300 với camera ZEISS độ phân giải cao, màn hình AMOLED nhỏ gọn và OriginOS 6. Phiên bản 256GB, màu Xanh Mist.', 16990000.00, 61, 'https://exstatic-in.vivo.com/Oz84QB3Wo0uns8j1/in/1764592213045/f852bfdeb290306ca89868f82362b63b.png_w860-h860.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(56, 5, 'vivo X300 - Xanh Mist', '512GB', 'Xanh Mist', 'vivo X300 với camera ZEISS độ phân giải cao, màn hình AMOLED nhỏ gọn và OriginOS 6. Phiên bản 512GB, màu Xanh Mist.', 19990000.00, 15, 'https://exstatic-in.vivo.com/Oz84QB3Wo0uns8j1/in/1764592213045/f852bfdeb290306ca89868f82362b63b.png_w860-h860.webp', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(57, 5, 'vivo V70 5G - Xám Ánh Kim', '256GB', 'Xám Ánh Kim', 'vivo V70 5G với camera chân dung ZEISS, màn hình AMOLED 120Hz, pin lớn và sạc nhanh 90W. Phiên bản 256GB, màu Xám Ánh Kim.', 15990000.00, 32, 'https://cdnv2.tgdd.vn/mwg-static/tgdd/Products/Images/42/363464/vivo-v70-gray-1-639100364888365838.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(58, 5, 'vivo V70 5G - Xám Ánh Kim', '512GB', 'Xám Ánh Kim', 'vivo V70 5G với camera chân dung ZEISS, màn hình AMOLED 120Hz, pin lớn và sạc nhanh 90W. Phiên bản 512GB, màu Xám Ánh Kim.', 18990000.00, 49, 'https://cdnv2.tgdd.vn/mwg-static/tgdd/Products/Images/42/363464/vivo-v70-gray-1-639100364888365838.jpg', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(59, 5, 'vivo V70 FE (8GB RAM) - Xanh Đại Dương', '256GB', 'Xanh Đại Dương', 'vivo V70 FE với camera 200MP, màn hình AMOLED, pin 7000mAh, sạc 90W và RAM 8GB. Phiên bản 256GB, màu Xanh Đại Dương.', 13990000.00, 66, 'https://dwecxxryy5p59.cloudfront.net/catalogs/7/8/e/6/78e6bcb36cb23d36add3d430d8a939b030b89ba3_Screenshot_2026_04_12_143143.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(60, 5, 'vivo V70 FE (12GB RAM) - Xanh Đại Dương', '256GB', 'Xanh Đại Dương', 'vivo V70 FE với camera 200MP, màn hình AMOLED, pin 7000mAh, sạc 90W và RAM 12GB. Phiên bản 256GB, màu Xanh Đại Dương.', 15990000.00, 20, 'https://dwecxxryy5p59.cloudfront.net/catalogs/7/8/e/6/78e6bcb36cb23d36add3d430d8a939b030b89ba3_Screenshot_2026_04_12_143143.png', 'ACTIVE', '2026-11-07 07:41:11', '2026-11-07 07:41:11');

-- BEGIN DEMO_PRODUCT_EXTENSION
-- Bổ sung 56 SKU: sau khi nạp, mỗi hãng có 22 sản phẩm ACTIVE (tổng 110).
-- Một SKU là một phiên bản dung lượng/màu, không phải một dòng máy khác nhau.
-- Mô tả và dung lượng đối chiếu trang hãng bên dưới, ảnh là ảnh sản phẩm thực.
-- p_color = NULL khi ảnh hãng hiển thị nhiều màu, tránh gán sai màu cụ thể.
-- Giá bán (VND) và số lượng là dữ liệu demo, không phải báo giá hiện hành.
INSERT INTO `products` (`id`, `brand_id`, `name`, `storage`, `p_color`, `description`, `price`, `quantity`, `image_url`, `status`, `created_at`, `updated_at`) VALUES
-- 61-62: https://support.apple.com/en-us/121029
-- Ảnh: https://cellphones.com.vn/iphone-16.html
(61, 1, 'iPhone 16 - Đen', '128GB', 'Đen', 'Chip A18, màn hình OLED Super Retina XDR 6.1 inch, camera Fusion 48MP, Camera Control và cổng USB-C. Bộ nhớ 128GB. Màu Đen.', 15990000, 10, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(62, 1, 'iPhone 16 - Đen', '256GB', 'Đen', 'Chip A18, màn hình OLED Super Retina XDR 6.1 inch, camera Fusion 48MP, Camera Control và cổng USB-C. Bộ nhớ 256GB. Màu Đen.', 18490000, 17, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 63-64: https://support.apple.com/en-us/121030
-- Ảnh: https://cellphones.com.vn/iphone-16-plus.html
(63, 1, 'iPhone 16 Plus - Đen', '128GB', 'Đen', 'Chip A18, màn hình OLED Super Retina XDR 6.7 inch, camera Fusion 48MP, Camera Control và cổng USB-C. Bộ nhớ 128GB. Màu Đen.', 18990000, 24, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-plus-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(64, 1, 'iPhone 16 Plus - Đen', '256GB', 'Đen', 'Chip A18, màn hình OLED Super Retina XDR 6.7 inch, camera Fusion 48MP, Camera Control và cổng USB-C. Bộ nhớ 256GB. Màu Đen.', 21490000, 31, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-plus-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 65-66: https://support.apple.com/en-us/121031
-- Ảnh: https://cellphones.com.vn/iphone-16-pro.html
(65, 1, 'iPhone 16 Pro - Titan Đen', '128GB', 'Titan Đen', 'Chip A18 Pro, màn hình OLED 6.3 inch ProMotion 120Hz, camera Fusion 48MP, góc siêu rộng 48MP và tele 5x 12MP. Bộ nhớ 128GB. Màu Titan Đen.', 23990000, 38, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-pro-titan-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(66, 1, 'iPhone 16 Pro - Titan Đen', '256GB', 'Titan Đen', 'Chip A18 Pro, màn hình OLED 6.3 inch ProMotion 120Hz, camera Fusion 48MP, góc siêu rộng 48MP và tele 5x 12MP. Bộ nhớ 256GB. Màu Titan Đen.', 26490000, 10, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-pro-titan-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 67-68: https://support.apple.com/en-us/121032
-- Ảnh: https://cellphones.com.vn/iphone-16-pro-max.html
(67, 1, 'iPhone 16 Pro Max - Titan Đen', '256GB', 'Titan Đen', 'Chip A18 Pro, màn hình OLED 6.9 inch ProMotion 120Hz, camera Fusion 48MP, tele 5x 12MP và Camera Control. Bộ nhớ 256GB. Màu Titan Đen.', 28990000, 17, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-pro-max-titan-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(68, 1, 'iPhone 16 Pro Max - Titan Đen', '512GB', 'Titan Đen', 'Chip A18 Pro, màn hình OLED 6.9 inch ProMotion 120Hz, camera Fusion 48MP, tele 5x 12MP và Camera Control. Bộ nhớ 512GB. Màu Titan Đen.', 34490000, 24, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-16-pro-max-titan-den.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 69-70: https://support.apple.com/en-us/111831
-- Ảnh: https://cellphones.com.vn/iphone-15.html
(69, 1, 'iPhone 15 - Xanh dương', '128GB', 'Xanh dương', 'Chip A16 Bionic, màn hình OLED Super Retina XDR 6.1 inch, Dynamic Island, camera chính 48MP và cổng USB-C. Bộ nhớ 128GB. Màu Xanh dương.', 13990000, 31, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-15-128gb-xanh-duong.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(70, 1, 'iPhone 15 - Xanh dương', '256GB', 'Xanh dương', 'Chip A16 Bionic, màn hình OLED Super Retina XDR 6.1 inch, Dynamic Island, camera chính 48MP và cổng USB-C. Bộ nhớ 256GB. Màu Xanh dương.', 16490000, 38, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-15-128gb-xanh-duong.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 71-72: https://support.apple.com/en-us/111830
-- Ảnh: https://cellphones.com.vn/iphone-15-plus.html
(71, 1, 'iPhone 15 Plus - Đen', '128GB', 'Đen', 'Chip A16 Bionic, màn hình OLED Super Retina XDR 6.7 inch, Dynamic Island, camera chính 48MP và cổng USB-C. Bộ nhớ 128GB. Màu Đen.', 15990000, 10, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-15-plus-update-01_7.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(72, 1, 'iPhone 15 Plus - Đen', '256GB', 'Đen', 'Chip A16 Bionic, màn hình OLED Super Retina XDR 6.7 inch, Dynamic Island, camera chính 48MP và cổng USB-C. Bộ nhớ 256GB. Màu Đen.', 18490000, 17, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/i/p/iphone-15-plus-update-01_7.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 73-74: https://support.apple.com/en-us/111850
-- Ảnh: https://cellphones.com.vn/iphone-14.html
(73, 1, 'iPhone 14 - Xanh', '128GB', 'Xanh', 'Chip A15 Bionic, màn hình OLED Super Retina XDR 6.1 inch, camera kép 12MP, Face ID và cổng Lightning. Bộ nhớ 128GB. Màu Xanh.', 11990000, 24, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/p/h/photo_2022-09-28_21-58-51_1.jpg', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(74, 1, 'iPhone 14 - Xanh', '256GB', 'Xanh', 'Chip A15 Bionic, màn hình OLED Super Retina XDR 6.1 inch, camera kép 12MP, Face ID và cổng Lightning. Bộ nhớ 256GB. Màu Xanh.', 14490000, 31, 'https://cdn2.cellphones.com.vn/x/media/catalog/product/p/h/photo_2022-09-28_21-58-51_1.jpg', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 75-76: https://www.samsung.com/uk/smartphones/galaxy-s25/specs/
(75, 2, 'Samsung Galaxy S25 - Xanh Navy', '128GB', 'Xanh Navy', 'Snapdragon 8 Elite for Galaxy, màn hình Dynamic AMOLED 2X 6.2 inch 120Hz, camera chính 50MP và pin 4000mAh. Bộ nhớ 128GB. Màu Xanh Navy.', 16990000, 38, 'https://images.samsung.com/is/image/samsung/assets/uk/2501/smartphones/galaxy-s25/specs/p1_163x346_Navy.jpg?$163_346_PNG$', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(76, 2, 'Samsung Galaxy S25 - Xanh Navy', '256GB', 'Xanh Navy', 'Snapdragon 8 Elite for Galaxy, màn hình Dynamic AMOLED 2X 6.2 inch 120Hz, camera chính 50MP và pin 4000mAh. Bộ nhớ 256GB. Màu Xanh Navy.', 18490000, 10, 'https://images.samsung.com/is/image/samsung/assets/uk/2501/smartphones/galaxy-s25/specs/p1_163x346_Navy.jpg?$163_346_PNG$', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 77-78: https://www.samsung.com/uk/smartphones/galaxy-s25/specs/
(77, 2, 'Samsung Galaxy S25+ - Xanh Navy', '256GB', 'Xanh Navy', 'Snapdragon 8 Elite for Galaxy, màn hình Dynamic AMOLED 2X 6.7 inch 120Hz, camera chính 50MP, pin 4900mAh và sạc 45W. Bộ nhớ 256GB. Màu Xanh Navy.', 21990000, 17, 'https://images.samsung.com/is/image/samsung/assets/uk/2501/smartphones/galaxy-s25/specs/p2_163x346_Navy.jpg?$163_346_PNG$', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(78, 2, 'Samsung Galaxy S25+ - Xanh Navy', '512GB', 'Xanh Navy', 'Snapdragon 8 Elite for Galaxy, màn hình Dynamic AMOLED 2X 6.7 inch 120Hz, camera chính 50MP, pin 4900mAh và sạc 45W. Bộ nhớ 512GB. Màu Xanh Navy.', 24990000, 24, 'https://images.samsung.com/is/image/samsung/assets/uk/2501/smartphones/galaxy-s25/specs/p2_163x346_Navy.jpg?$163_346_PNG$', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 79-80: https://www.samsung.com/uk/smartphones/galaxy-s25-ultra/specs/
(79, 2, 'Samsung Galaxy S25 Ultra - Titan Đen', '256GB', 'Titan Đen', 'Snapdragon 8 Elite for Galaxy, màn hình Dynamic AMOLED 2X 6.9 inch 120Hz, camera chính 200MP, bút S Pen và pin 5000mAh. Bộ nhớ 256GB. Màu Titan Đen.', 26990000, 31, 'https://images.samsung.com/is/image/samsung/assets/uk/2501/smartphones/galaxy-s25-ultra/specs/p3_163x346_TitaniumBlack.jpg?$163_346_PNG$', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(80, 2, 'Samsung Galaxy S25 Ultra - Titan Đen', '512GB', 'Titan Đen', 'Snapdragon 8 Elite for Galaxy, màn hình Dynamic AMOLED 2X 6.9 inch 120Hz, camera chính 200MP, bút S Pen và pin 5000mAh. Bộ nhớ 512GB. Màu Titan Đen.', 30990000, 38, 'https://images.samsung.com/is/image/samsung/assets/uk/2501/smartphones/galaxy-s25-ultra/specs/p3_163x346_TitaniumBlack.jpg?$163_346_PNG$', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 81-82: https://www.samsungmobilepress.com/media-assets/galaxy-a56-5g?tab=specs
-- Thông số A56/A36: https://news.samsung.com/global/samsung-marks-a-step-forward-with-ai-for-everyone-by-introducing-new-galaxy-a56-5g-galaxy-a36-5g-and-galaxy-a26-5g
(81, 2, 'Samsung Galaxy A56 5G', '128GB', NULL, 'Exynos 1580, màn hình Super AMOLED 6.7 inch 120Hz, camera chính 50MP có OIS, pin 5000mAh và sạc nhanh 45W. Bộ nhớ 128GB.', 8490000, 10, 'https://api.samsungmobilepress.com/api/v1/file/40C8A8320E66A4CAC1D4C645A46F70A08A6D3C1507FC8C4E8B5824624F49D488520B61EDFFEB06BFCA15F1EBBCAE7E12A54C4F5DEA14FB8E988573124D9F9D5CE6FEA7132429C5C5BA97F28D0AD1D02ACF46167294946C7BFF3383555E03789FB445E76A0C97032FAB04199698385B4326A14D6D82F1172D6DE91F72028D4AFC6022AF43EBD8CBAC88561FE5A8DEC663', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(82, 2, 'Samsung Galaxy A56 5G', '256GB', NULL, 'Exynos 1580, màn hình Super AMOLED 6.7 inch 120Hz, camera chính 50MP có OIS, pin 5000mAh và sạc nhanh 45W. Bộ nhớ 256GB.', 9490000, 17, 'https://api.samsungmobilepress.com/api/v1/file/40C8A8320E66A4CAC1D4C645A46F70A08A6D3C1507FC8C4E8B5824624F49D488520B61EDFFEB06BFCA15F1EBBCAE7E12A54C4F5DEA14FB8E988573124D9F9D5CE6FEA7132429C5C5BA97F28D0AD1D02ACF46167294946C7BFF3383555E03789FB445E76A0C97032FAB04199698385B4326A14D6D82F1172D6DE91F72028D4AFC6022AF43EBD8CBAC88561FE5A8DEC663', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 83-84: https://www.samsungmobilepress.com/media-assets/galaxy-a36-5g?tab=specs
(83, 2, 'Samsung Galaxy A36 5G', '128GB', NULL, 'Snapdragon 6 Gen 3, màn hình Super AMOLED 6.7 inch 120Hz, camera chính 50MP có OIS, pin 5000mAh và sạc nhanh 45W. Bộ nhớ 128GB.', 6490000, 24, 'https://api.samsungmobilepress.com/api/v1/file/E6E2205D573E1C5065C8035B83D136994B125017B73A8B04FCFE2DFC0917D74E66D9B6FB8742ACA31B3D8E61C4E2E5B28EC875AB3DBC7DE0C1018E55DAD5208C5D4AD55E568C7D46939D39E279A73640AA4C17D5A5486F8712A4CEB03AB8DEDDD4F8B23B7402F5467F52D76137945DFC8B3BB5913D9D6820BDC329E69DBA23257B19065CE666CE0C56A52008866FC361', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(84, 2, 'Samsung Galaxy A36 5G', '256GB', NULL, 'Snapdragon 6 Gen 3, màn hình Super AMOLED 6.7 inch 120Hz, camera chính 50MP có OIS, pin 5000mAh và sạc nhanh 45W. Bộ nhớ 256GB.', 7490000, 31, 'https://api.samsungmobilepress.com/api/v1/file/E6E2205D573E1C5065C8035B83D136994B125017B73A8B04FCFE2DFC0917D74E66D9B6FB8742ACA31B3D8E61C4E2E5B28EC875AB3DBC7DE0C1018E55DAD5208C5D4AD55E568C7D46939D39E279A73640AA4C17D5A5486F8712A4CEB03AB8DEDDD4F8B23B7402F5467F52D76137945DFC8B3BB5913D9D6820BDC329E69DBA23257B19065CE666CE0C56A52008866FC361', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 85-86: https://www.mi.com/global/product/xiaomi-15/specs/
(85, 3, 'Xiaomi 15', '256GB', NULL, 'Snapdragon 8 Elite, màn hình AMOLED 6.36 inch 120Hz, ba camera Leica 50MP, pin 5240mAh và sạc HyperCharge 90W. Bộ nhớ 256GB.', 16990000, 38, 'https://i02.appmifile.com/807_operator_sg/18/02/2025/a290256932c83688e1cb4e8fe6321f59.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(86, 3, 'Xiaomi 15', '512GB', NULL, 'Snapdragon 8 Elite, màn hình AMOLED 6.36 inch 120Hz, ba camera Leica 50MP, pin 5240mAh và sạc HyperCharge 90W. Bộ nhớ 512GB.', 18990000, 10, 'https://i02.appmifile.com/807_operator_sg/18/02/2025/a290256932c83688e1cb4e8fe6321f59.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 87-88: https://www.mi.com/global/product/xiaomi-14t/specs/
(87, 3, 'Xiaomi 14T', '256GB', NULL, 'Dimensity 8300-Ultra, màn hình AMOLED 6.67 inch 144Hz, camera chính Leica 50MP có OIS, pin 5000mAh và sạc 67W. Bộ nhớ 256GB.', 8990000, 17, 'https://i02.appmifile.com/393_operator_sg/18/09/2024/ac807f103095f792c841202e365152ce.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(88, 3, 'Xiaomi 14T', '512GB', NULL, 'Dimensity 8300-Ultra, màn hình AMOLED 6.67 inch 144Hz, camera chính Leica 50MP có OIS, pin 5000mAh và sạc 67W. Bộ nhớ 512GB.', 9990000, 24, 'https://i02.appmifile.com/393_operator_sg/18/09/2024/ac807f103095f792c841202e365152ce.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 89-90: https://www.mi.com/global/product/xiaomi-14t-pro/specs/
(89, 3, 'Xiaomi 14T Pro', '256GB', NULL, 'Dimensity 9300+, màn hình AMOLED 6.67 inch 144Hz, camera Leica 50MP, pin 5000mAh và sạc HyperCharge 120W. Bộ nhớ 256GB.', 11990000, 31, 'https://i02.appmifile.com/785_operator_sg/18/09/2024/f0aa644ae7eda00b99ce4da08a4ab0e8.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(90, 3, 'Xiaomi 14T Pro', '512GB', NULL, 'Dimensity 9300+, màn hình AMOLED 6.67 inch 144Hz, camera Leica 50MP, pin 5000mAh và sạc HyperCharge 120W. Bộ nhớ 512GB.', 13490000, 38, 'https://i02.appmifile.com/785_operator_sg/18/09/2024/f0aa644ae7eda00b99ce4da08a4ab0e8.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 91-92: https://www.mi.com/global/product/redmi-note-14/specs/
(91, 3, 'Redmi Note 14', '128GB', NULL, 'Helio G99-Ultra, màn hình AMOLED 6.67 inch 120Hz, camera chính 108MP, pin 5500mAh và sạc 33W. Phiên bản 4G. Bộ nhớ 128GB.', 3990000, 10, 'https://i02.appmifile.com/307_operator_sg/06/05/2025/ce9090dc91f9f42c3e9465bdefde3540.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(92, 3, 'Redmi Note 14', '256GB', NULL, 'Helio G99-Ultra, màn hình AMOLED 6.67 inch 120Hz, camera chính 108MP, pin 5500mAh và sạc 33W. Phiên bản 4G. Bộ nhớ 256GB.', 4490000, 17, 'https://i02.appmifile.com/307_operator_sg/06/05/2025/ce9090dc91f9f42c3e9465bdefde3540.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 93-94: https://www.mi.com/global/product/redmi-note-14-pro-5g/specs/
(93, 3, 'Redmi Note 14 Pro 5G', '256GB', NULL, 'Dimensity 7300-Ultra, màn hình AMOLED 6.67 inch 120Hz, camera chính 200MP có OIS, pin 5110mAh và sạc 45W. Bộ nhớ 256GB.', 7490000, 24, 'https://i02.appmifile.com/877_operator_sg/06/05/2025/1c75c963cd6fdccb1080767037d80e98.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(94, 3, 'Redmi Note 14 Pro 5G', '512GB', NULL, 'Dimensity 7300-Ultra, màn hình AMOLED 6.67 inch 120Hz, camera chính 200MP có OIS, pin 5110mAh và sạc 45W. Bộ nhớ 512GB.', 8490000, 31, 'https://i02.appmifile.com/877_operator_sg/06/05/2025/1c75c963cd6fdccb1080767037d80e98.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 95-96: https://www.mi.com/global/product/redmi-note-14-pro-plus-5g/specs/
(95, 3, 'Redmi Note 14 Pro+ 5G', '256GB', NULL, 'Snapdragon 7s Gen 3, màn hình AMOLED 6.67 inch 120Hz, camera chính 200MP có OIS, pin 5110mAh và sạc HyperCharge 120W. Bộ nhớ 256GB.', 9490000, 38, 'https://i02.appmifile.com/399_operator_sg/10/03/2025/5247d417292a5de5b12e18330b648b12.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(96, 3, 'Redmi Note 14 Pro+ 5G', '512GB', NULL, 'Snapdragon 7s Gen 3, màn hình AMOLED 6.67 inch 120Hz, camera chính 200MP có OIS, pin 5110mAh và sạc HyperCharge 120W. Bộ nhớ 512GB.', 10490000, 10, 'https://i02.appmifile.com/399_operator_sg/10/03/2025/5247d417292a5de5b12e18330b648b12.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 97-98: https://www.oppo.com/en/smartphones/series-find-x/find-x8/specs/
(97, 4, 'OPPO Find X8', '256GB', NULL, 'Dimensity 9400, màn hình AMOLED 6.59 inch 120Hz, ba camera sau 50MP, pin 5630mAh và sạc SUPERVOOC 80W. Bộ nhớ 256GB.', 15990000, 17, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/find-x8-series-en/find-x8/products/black-pink-titanium.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(98, 4, 'OPPO Find X8', '512GB', NULL, 'Dimensity 9400, màn hình AMOLED 6.59 inch 120Hz, ba camera sau 50MP, pin 5630mAh và sạc SUPERVOOC 80W. Bộ nhớ 512GB.', 17990000, 24, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/find-x8-series-en/find-x8/products/black-pink-titanium.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 99-100: https://www.oppo.com/en/smartphones/series-find-x/find-x8-pro/specs/
(99, 4, 'OPPO Find X8 Pro - Đen Space Black', '512GB', 'Đen Space Black', 'Dimensity 9400, màn hình AMOLED 6.78 inch 120Hz, bốn camera sau 50MP, pin 5910mAh và sạc SUPERVOOC 80W. Bộ nhớ 512GB. Màu Đen Space Black.', 22990000, 31, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/find-x8-series-en/find-x8-pro/products/932-720.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(100, 4, 'OPPO Find X8 Pro - Trắng Pearl White', '512GB', 'Trắng Pearl White', 'Dimensity 9400, màn hình AMOLED 6.78 inch 120Hz, bốn camera sau 50MP, pin 5910mAh và sạc SUPERVOOC 80W. Bộ nhớ 512GB. Màu Trắng Pearl White.', 22990000, 38, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/find-x8-series-en/find-x8-pro/products/932-720.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 101-102: https://www.oppo.com/en/smartphones/series-reno/reno13/specs/
(101, 4, 'OPPO Reno13 5G', '256GB', NULL, 'Dimensity 8350, màn hình AMOLED 6.59 inch 120Hz, camera chính 50MP có OIS, camera trước 50MP và pin 5600mAh. Bộ nhớ 256GB.', 9990000, 10, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/reno13-series/specs/reno13-5g/white-blue.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(102, 4, 'OPPO Reno13 5G', '512GB', NULL, 'Dimensity 8350, màn hình AMOLED 6.59 inch 120Hz, camera chính 50MP có OIS, camera trước 50MP và pin 5600mAh. Bộ nhớ 512GB.', 11490000, 17, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/reno13-series/specs/reno13-5g/white-blue.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 103-104: https://www.oppo.com/en/smartphones/series-reno/reno13-f-5g/specs/
(103, 4, 'OPPO Reno13 F 5G', '256GB', NULL, 'Snapdragon 6 Gen 1, màn hình AMOLED 6.67 inch 120Hz, camera chính 50MP có OIS, pin 5800mAh và sạc 45W. Bộ nhớ 256GB.', 6990000, 24, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/reno13-series/specs/reno13-f-5g/grey-purple-darkblue-v1.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(104, 4, 'OPPO Reno13 F 5G', '512GB', NULL, 'Snapdragon 6 Gen 1, màn hình AMOLED 6.67 inch 120Hz, camera chính 50MP có OIS, pin 5800mAh và sạc 45W. Bộ nhớ 512GB.', 7990000, 31, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/reno13-series/specs/reno13-f-5g/grey-purple-darkblue-v1.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 105-106: https://www.oppo.com/en/smartphones/series-a/a5-pro-5g/specs/
(105, 4, 'OPPO A5 Pro 5G', '128GB', NULL, 'Dimensity 6300, màn hình LCD 6.67 inch 120Hz, camera chính 50MP, pin 5800mAh và sạc SUPERVOOC 45W. Bộ nhớ 128GB.', 4990000, 38, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/a5-pro/specs/a5-pro-5g/brown-pink-v1.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(106, 4, 'OPPO A5 Pro 5G', '256GB', NULL, 'Dimensity 6300, màn hình LCD 6.67 inch 120Hz, camera chính 50MP, pin 5800mAh và sạc SUPERVOOC 45W. Bộ nhớ 256GB.', 5990000, 10, 'https://www.oppo.com/content/dam/oppo/common/mkt/v2-2/a5-pro/specs/a5-pro-5g/brown-pink-v1.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 107-108: https://www.vivo.com/en/products/param/x200
(107, 5, 'vivo X200 - Đen', '256GB', 'Đen', 'Dimensity 9400, màn hình AMOLED 6.67 inch 120Hz, ba camera sau 50MP, pin 5800mAh và sạc FlashCharge 90W. Bộ nhớ 256GB. Màu Đen.', 15990000, 17, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1731293786306/b9492bb0c7a9d646007d909652af03bc.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(108, 5, 'vivo X200 - Đen', '512GB', 'Đen', 'Dimensity 9400, màn hình AMOLED 6.67 inch 120Hz, ba camera sau 50MP, pin 5800mAh và sạc FlashCharge 90W. Bộ nhớ 512GB. Màu Đen.', 18490000, 24, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1731293786306/b9492bb0c7a9d646007d909652af03bc.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 109-110: https://www.vivo.com/en/products/param/x200-pro
(109, 5, 'vivo X200 Pro - Đen', '512GB', 'Đen', 'Dimensity 9400, màn hình AMOLED 6.78 inch 120Hz, camera tele 200MP, pin 6000mAh và sạc FlashCharge 90W. Bộ nhớ 512GB. Màu Đen.', 24990000, 31, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1731293584584/d9d41d0bd9d4c41001a7fef2ef2b42b4.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(110, 5, 'vivo X200 Pro - Titan', '512GB', 'Titan', 'Dimensity 9400, màn hình AMOLED 6.78 inch 120Hz, camera tele 200MP, pin 6000mAh và sạc FlashCharge 90W. Bộ nhớ 512GB. Màu Titan.', 24990000, 38, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1731293591023/9e4fa6877ae4b32eea20a3a4c6d616a9.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 111-112: https://www.vivo.com/en/products/param/v50
(111, 5, 'vivo V50 - Đen Satin', '256GB', 'Đen Satin', 'Snapdragon 7 Gen 3, màn hình AMOLED 6.77 inch 120Hz, camera chính 50MP có OIS, pin 6000mAh và sạc 90W. Bộ nhớ 256GB. Màu Đen Satin.', 10990000, 10, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1740648614551/84e0b06ba0b6f335656000012418e0bc.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(112, 5, 'vivo V50 - Đỏ Ancora', '256GB', 'Đỏ Ancora', 'Snapdragon 7 Gen 3, màn hình AMOLED 6.77 inch 120Hz, camera chính 50MP có OIS, pin 6000mAh và sạc 90W. Bộ nhớ 256GB. Màu Đỏ Ancora.', 10990000, 17, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1741157751159/3c4dd54fd2b122f2769b8877599f9886.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 113-114: https://www.vivo.com/en/products/param/v40
(113, 5, 'vivo V40 - Tím', '256GB', 'Tím', 'Snapdragon 7 Gen 3, màn hình AMOLED 6.78 inch 120Hz, camera chính ZEISS 50MP có OIS, pin 5500mAh và sạc 80W. Bộ nhớ 256GB. Màu Tím.', 9490000, 24, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1724299274550/c3ec6883e368956ed04f64504e860273.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(114, 5, 'vivo V40 - Tím', '512GB', 'Tím', 'Snapdragon 7 Gen 3, màn hình AMOLED 6.78 inch 120Hz, camera chính ZEISS 50MP có OIS, pin 5500mAh và sạc 80W. Bộ nhớ 512GB. Màu Tím.', 10990000, 31, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1724299274550/c3ec6883e368956ed04f64504e860273.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
-- 115-116: https://www.vivo.com/vn/products/param/y29-4g
(115, 5, 'vivo Y29 - Nâu Mocha', '128GB', 'Nâu Mocha', 'Snapdragon 685, màn hình LCD 6.68 inch 120Hz, camera chính 50MP, pin 6500mAh và sạc FlashCharge 44W. Phiên bản 4G. Bộ nhớ 128GB. Màu Nâu Mocha.', 4490000, 38, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1739864749246/1ee60a89d535b91e9e807c961ff07569.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
(116, 5, 'vivo Y29 - Nâu Mocha', '256GB', 'Nâu Mocha', 'Snapdragon 685, màn hình LCD 6.68 inch 120Hz, camera chính 50MP, pin 6500mAh và sạc FlashCharge 44W. Phiên bản 4G. Bộ nhớ 256GB. Màu Nâu Mocha.', 4990000, 10, 'https://asia-exstatic-vivofs.vivo.com/PSee2l50xoirPK7y/1739864749246/1ee60a89d535b91e9e807c961ff07569.png', 'ACTIVE', '2026-12-01 09:00:00', '2026-12-01 09:00:00');

-- Thay URL ảnh Xiaomi 17 Ultra cũ bị 403 bằng ảnh hãng: https://www.mi.com/global/product/xiaomi-17-ultra/specs/
UPDATE `products` SET `image_url` = 'https://i02.appmifile.com/809_operator_sg/07/02/2026/befa336850fc137b9a0bb3fabcfca3f5.png'
WHERE `id` IN (31, 32) AND `name` = 'Xiaomi 17 Ultra - Đen';
-- END DEMO_PRODUCT_EXTENSION

INSERT INTO `discounts` (`id`, `name`, `code`, `brand_id`, `product_id`, `percentage`, `starts_at`, `ends_at`, `active`, `created_at`) VALUES
(1, 'Khuyến mãi mẫu 1', 'DEMO-1', NULL, 7, 20.00, NULL, NULL, 1, '2026-11-07 07:42:01'),
(2, 'Khuyến mãi mẫu 2', NULL, NULL, NULL, 15.00, NULL, NULL, 1, '2026-11-07 07:46:44');

INSERT INTO `orders` (`id`, `order_code`, `customer_id`, `employee_id`, `customer_name`, `customer_phone`, `shipping_address`, `status`, `total_amount`, `created_at`, `confirmed_at`, `completed_at`, `cancelled_at`, `cancel_reason`, `original_amount`, `discount_amount`, `discount_code`) VALUES
(1, 'ORD87192', 9, 4, 'Khách hàng 9', '0912000009', 'Số 9 Đường ABC, Quận 10, TP.HCM', 'COMPLETED', 59980000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(2, 'ORD48484', 16, 17, 'Khách hàng 16', '0912000016', 'Số 16 Đường ABC, Quận 10, TP.HCM', 'COMPLETED', 29990000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(3, 'ORD28893', 1, 14, 'Khách hàng 1', '0912000001', 'Số 1 Đường ABC, Quận 6, TP.HCM', 'COMPLETED', 53980000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(4, 'ORD70618', 20, 19, 'Khách hàng 20', '0912000020', 'Số 20 Đường ABC, Quận 10, TP.HCM', 'COMPLETED', 22990000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(5, 'ORD45551', 10, 7, 'Khách hàng 10', '0912000010', 'Số 10 Đường ABC, Quận 3, TP.HCM', 'COMPLETED', 61499000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(6, 'ORD85003', 14, 13, 'Khách hàng 14', '0912000014', 'Số 14 Đường ABC, Quận 12, TP.HCM', 'COMPLETED', 97970000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(7, 'ORD12995', 13, 8, 'Khách hàng 13', '0912000013', 'Số 13 Đường ABC, Quận 8, TP.HCM', 'COMPLETED', 15990000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(8, 'ORD83149', 3, 2, 'Khách hàng 3', '0912000003', 'Số 3 Đường ABC, Quận 3, TP.HCM', 'COMPLETED', 109980000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(9, 'ORD17168', 5, 4, 'Khách hàng 5', '0912000005', 'Số 5 Đường ABC, Quận 3, TP.HCM', 'COMPLETED', 75980000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(10, 'ORD43307', 7, 7, 'Khách hàng 7', '0912000007', 'Số 7 Đường ABC, Quận 8, TP.HCM', 'COMPLETED', 119998000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(11, 'ORD52949', 10, 2, 'Khách hàng 10', '0912000010', 'Số 10 Đường ABC, Quận 3, TP.HCM', 'COMPLETED', 79980000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(12, 'ORD71429', 10, 6, 'Khách hàng 10', '0912000010', 'Số 10 Đường ABC, Quận 3, TP.HCM', 'COMPLETED', 94970000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(13, 'ORD12986', 9, 18, 'Khách hàng 9', '0912000009', 'Số 9 Đường ABC, Quận 10, TP.HCM', 'COMPLETED', 231968000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(14, 'ORD73895', 5, 15, 'Khách hàng 5', '0912000005', 'Số 5 Đường ABC, Quận 3, TP.HCM', 'COMPLETED', 105960000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(15, 'ORD99846', 5, 7, 'Khách hàng 5', '0912000005', 'Số 5 Đường ABC, Quận 3, TP.HCM', 'COMPLETED', 101950000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(16, 'ORD58565', 8, 16, 'Khách hàng 8', '0912000008', 'Số 8 Đường ABC, Quận 8, TP.HCM', 'COMPLETED', 80999000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(17, 'ORD31722', 6, 8, 'Khách hàng 6', '0912000006', 'Số 6 Đường ABC, Quận 7, TP.HCM', 'COMPLETED', 53980000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(18, 'ORD62030', 11, 9, 'Khách hàng 11', '0912000011', 'Số 11 Đường ABC, Quận 6, TP.HCM', 'COMPLETED', 27990000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(19, 'ORD49232', 15, 9, 'Khách hàng 15', '0912000015', 'Số 15 Đường ABC, Quận 7, TP.HCM', 'COMPLETED', 29990000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(20, 'ORD21126', 6, 16, 'Khách hàng 6', '0912000006', 'Số 6 Đường ABC, Quận 7, TP.HCM', 'COMPLETED', 305457000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(21, 'ORD86235', 4, 17, 'Khách hàng 4', '0912000004', 'Số 4 Đường ABC, Quận 10, TP.HCM', 'COMPLETED', 161998000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(22, 'ORD25568', 20, 12, 'Khách hàng 20', '0912000020', 'Số 20 Đường ABC, Quận 10, TP.HCM', 'COMPLETED', 295900000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(23, 'ORD82654', 7, 18, 'Khách hàng 7', '0912000007', 'Số 7 Đường ABC, Quận 8, TP.HCM', 'COMPLETED', 33990000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(24, 'ORD35286', 8, 1, 'Khách hàng 8', '0912000008', 'Số 8 Đường ABC, Quận 8, TP.HCM', 'COMPLETED', 18990000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL),
(25, 'ORD43111', 20, 5, 'Khách hàng 20', '0912000020', 'Số 20 Đường ABC, Quận 10, TP.HCM', 'COMPLETED', 76980000.00, '2026-11-07 07:41:11', NULL, '2026-11-07 07:41:11', NULL, NULL, 0.00, 0.00, NULL);

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `quantity`, `unit_price`, `subtotal`, `original_unit_price`, `discount_amount`, `discount_id`, `discount_name`, `discount_percentage`) VALUES
(1, 1, 31, 'Xiaomi 17 Ultra - Đen', 1, 29990000.00, 29990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(2, 1, 43, 'OPPO Find X9 Ultra - Trắng', 1, 29990000.00, 29990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(3, 2, 43, 'OPPO Find X9 Ultra - Trắng', 1, 29990000.00, 29990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(4, 3, 16, 'Samsung Galaxy S26+ - Xanh Dương', 2, 26990000.00, 53980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(5, 4, 52, 'vivo X300 Pro - Đen', 1, 22990000.00, 22990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(6, 5, 3, 'iPhone 18 Pro Max - Đỏ Burgundy', 1, 61499000.00, 61499000.00, 0.00, 0.00, NULL, NULL, 0.00),
(7, 6, 12, 'iPhone 17 - Tím Lavender', 2, 28490000.00, 56980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(8, 6, 51, 'vivo X300 Ultra - Trắng Snow Peak', 1, 40990000.00, 40990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(9, 7, 60, 'vivo V70 FE (12GB RAM) - Xanh Đại Dương', 1, 15990000.00, 15990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(10, 8, 20, 'Samsung Galaxy Z Fold8 - Tím Lavender', 2, 54990000.00, 109980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(11, 9, 39, 'OPPO Find X10 Pro Max - Xám Titan', 1, 39990000.00, 39990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(12, 9, 44, 'OPPO Find X9 Ultra - Trắng', 1, 35990000.00, 35990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(13, 10, 4, 'iPhone 18 Pro Max - Đỏ Burgundy', 1, 80999000.00, 80999000.00, 0.00, 0.00, NULL, NULL, 0.00),
(14, 10, 5, 'iPhone 18 Pro - Băng Thanh', 1, 38999000.00, 38999000.00, 0.00, 0.00, NULL, NULL, 0.00),
(15, 11, 39, 'OPPO Find X10 Pro Max - Xám Titan', 2, 39990000.00, 79980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(16, 12, 18, 'Samsung Galaxy Z Fold8 - Tím Lavender', 1, 44990000.00, 44990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(17, 12, 27, 'Xiaomi 18 Pro Max - Đen', 1, 36990000.00, 36990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(18, 12, 47, 'OPPO Reno16 5G - Trắng Pop', 1, 12990000.00, 12990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(19, 13, 3, 'iPhone 18 Pro Max - Đỏ Burgundy', 2, 61499000.00, 122998000.00, 0.00, 0.00, NULL, NULL, 0.00),
(20, 13, 9, 'iPhone 17 Pro Max - Xanh Đậm', 2, 40990000.00, 81980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(21, 13, 53, 'vivo X300 Pro - Đen', 1, 26990000.00, 26990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(22, 14, 44, 'OPPO Find X9 Ultra - Trắng', 2, 35990000.00, 71980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(23, 14, 55, 'vivo X300 - Xanh Mist', 2, 16990000.00, 33980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(24, 15, 31, 'Xiaomi 17 Ultra - Đen', 1, 29990000.00, 29990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(25, 15, 35, 'Xiaomi 17 - Xanh Dương', 2, 18990000.00, 37980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(26, 15, 55, 'vivo X300 - Xanh Mist', 2, 16990000.00, 33980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(27, 16, 4, 'iPhone 18 Pro Max - Đỏ Burgundy', 1, 80999000.00, 80999000.00, 0.00, 0.00, NULL, NULL, 0.00),
(28, 17, 16, 'Samsung Galaxy S26+ - Xanh Dương', 2, 26990000.00, 53980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(29, 18, 23, 'Samsung Galaxy Z Flip8 - Xanh Mint', 1, 27990000.00, 27990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(30, 19, 37, 'OPPO Find X10 Pro Max - Xám Titan', 1, 29990000.00, 29990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(31, 20, 2, 'iPhone 18 Pro Max - Đỏ Burgundy', 2, 48499000.00, 96998000.00, 0.00, 0.00, NULL, NULL, 0.00),
(32, 20, 7, 'iPhone 18 Pro - Băng Thanh', 1, 58499000.00, 58499000.00, 0.00, 0.00, NULL, NULL, 0.00),
(33, 20, 18, 'Samsung Galaxy Z Fold8 - Tím Lavender', 2, 44990000.00, 89980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(34, 20, 31, 'Xiaomi 17 Ultra - Đen', 2, 29990000.00, 59980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(35, 21, 4, 'iPhone 18 Pro Max - Đỏ Burgundy', 2, 80999000.00, 161998000.00, 0.00, 0.00, NULL, NULL, 0.00),
(36, 22, 8, 'iPhone 17 Pro Max - Xanh Đậm', 2, 34990000.00, 69980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(37, 22, 37, 'OPPO Find X10 Pro Max - Xám Titan', 2, 29990000.00, 59980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(38, 22, 42, 'OPPO Find X9 Ultra - Trắng', 2, 25990000.00, 51980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(39, 22, 51, 'vivo X300 Ultra - Trắng Snow Peak', 2, 40990000.00, 81980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(40, 22, 60, 'vivo V70 FE (12GB RAM) - Xanh Đại Dương', 2, 15990000.00, 31980000.00, 0.00, 0.00, NULL, NULL, 0.00),
(41, 23, 50, 'vivo X300 Ultra - Trắng Snow Peak', 1, 33990000.00, 33990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(42, 24, 35, 'Xiaomi 17 - Xanh Dương', 1, 18990000.00, 18990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(43, 25, 44, 'OPPO Find X9 Ultra - Trắng', 1, 35990000.00, 35990000.00, 0.00, 0.00, NULL, NULL, 0.00),
(44, 25, 51, 'vivo X300 Ultra - Trắng Snow Peak', 1, 40990000.00, 40990000.00, 0.00, 0.00, NULL, NULL, 0.00);

INSERT INTO `invoices` (`id`, `invoice_code`, `order_id`, `employee_id`, `total_amount`, `created_at`) VALUES
(1, 'INV80240', 1, 7, 59980000.00, '2026-11-07 07:41:11'),
(2, 'INV57279', 2, 15, 29990000.00, '2026-11-07 07:41:11'),
(3, 'INV39143', 3, 15, 53980000.00, '2026-11-07 07:41:11'),
(4, 'INV94861', 4, 18, 22990000.00, '2026-11-07 07:41:11'),
(5, 'INV75485', 5, 15, 61499000.00, '2026-11-07 07:41:11'),
(6, 'INV69550', 6, 19, 97970000.00, '2026-11-07 07:41:11'),
(7, 'INV39124', 7, 17, 15990000.00, '2026-11-07 07:41:11'),
(8, 'INV21589', 8, 19, 109980000.00, '2026-11-07 07:41:11'),
(9, 'INV77736', 9, 9, 75980000.00, '2026-11-07 07:41:11'),
(10, 'INV44277', 10, 16, 119998000.00, '2026-11-07 07:41:11'),
(11, 'INV83248', 11, 16, 79980000.00, '2026-11-07 07:41:11'),
(12, 'INV17143', 12, 18, 94970000.00, '2026-11-07 07:41:11'),
(13, 'INV29878', 13, 9, 231968000.00, '2026-11-07 07:41:11'),
(14, 'INV57026', 14, 12, 105960000.00, '2026-11-07 07:41:11'),
(15, 'INV17519', 15, 16, 101950000.00, '2026-11-07 07:41:11'),
(16, 'INV15923', 16, 5, 80999000.00, '2026-11-07 07:41:11'),
(17, 'INV56105', 17, 19, 53980000.00, '2026-11-07 07:41:11'),
(18, 'INV67762', 18, 4, 27990000.00, '2026-11-07 07:41:11'),
(19, 'INV13496', 19, 6, 29990000.00, '2026-11-07 07:41:11'),
(20, 'INV48856', 20, 4, 305457000.00, '2026-11-07 07:41:11'),
(21, 'INV18622', 21, 3, 161998000.00, '2026-11-07 07:41:11'),
(22, 'INV38168', 22, 20, 295900000.00, '2026-11-07 07:41:11'),
(23, 'INV44039', 23, 17, 33990000.00, '2026-11-07 07:41:11'),
(24, 'INV86478', 24, 2, 18990000.00, '2026-11-07 07:41:11'),
(25, 'INV56513', 25, 18, 76980000.00, '2026-11-07 07:41:11');

INSERT INTO `carts` (`id`, `customer_id`, `created_at`, `updated_at`) VALUES
(1, 1, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(2, 2, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(3, 3, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(4, 4, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(5, 5, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(6, 6, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(7, 7, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(8, 8, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(9, 9, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(10, 10, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(11, 11, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(12, 12, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(13, 13, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(14, 14, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(15, 15, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(16, 16, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(17, 17, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(18, 18, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(19, 19, '2026-11-07 07:41:11', '2026-11-07 07:41:11'),
(20, 20, '2026-11-07 07:41:11', '2026-11-07 07:41:11');

INSERT INTO `cart_items` (`id`, `cart_id`, `product_id`, `quantity`) VALUES
(1, 1, 25, 1),
(2, 13, 26, 3),
(3, 9, 57, 1),
(4, 10, 21, 2),
(5, 3, 58, 2),
(6, 6, 28, 3),
(7, 11, 13, 1),
(8, 4, 3, 3),
(9, 10, 56, 3),
(10, 5, 44, 1),
(11, 6, 15, 2),
(12, 11, 7, 1),
(13, 10, 7, 2),
(14, 10, 30, 1),
(15, 14, 7, 3),
(16, 6, 54, 2),
(17, 6, 9, 3),
(18, 11, 42, 2),
(19, 13, 10, 2),
(20, 7, 19, 2),
(21, 18, 42, 1),
(22, 11, 57, 2),
(23, 5, 16, 2),
(24, 5, 40, 3),
(25, 8, 53, 3),
(26, 18, 52, 2),
(27, 6, 30, 2),
(28, 8, 38, 2),
(29, 11, 55, 1),
(30, 7, 38, 3),
(31, 11, 26, 1),
(32, 6, 60, 2),
(33, 17, 15, 1),
(34, 3, 41, 2),
(35, 7, 7, 1),
(36, 17, 54, 3),
(37, 10, 18, 3),
(38, 10, 57, 2),
(39, 16, 37, 3),
(40, 18, 50, 2),
(41, 17, 43, 3),
(42, 8, 11, 3),
(43, 10, 5, 3),
(44, 7, 52, 3),
(45, 8, 12, 1);

INSERT INTO `support_tickets` (`id`, `customer_id`, `name`, `phone`, `topic`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'Khách hàng 1', '0912000001', 'Hỏi thông tin đơn hàng', 'ANSWERED', '2026-11-07 07:48:48', '2026-11-07 07:49:22');

INSERT INTO `support_messages` (`id`, `ticket_id`, `customer_id`, `employee_id`, `message`, `created_at`) VALUES
(1, 1, 1, NULL, 'Tôi cần được hỗ trợ về đơn hàng.', '2026-11-07 07:48:48'),
(2, 1, NULL, 10, 'Nhân viên sẽ kiểm tra và phản hồi thông tin đơn hàng.', '2026-11-07 07:49:22');

INSERT INTO `support_notifications` (`id`, `ticket_id`, `customer_id`, `employee_id`, `read_at`, `created_at`) VALUES
(1, 1, NULL, 1, NULL, '2026-11-07 07:48:48'),
(2, 1, NULL, 2, NULL, '2026-11-07 07:48:48'),
(3, 1, NULL, 3, NULL, '2026-11-07 07:48:48'),
(4, 1, NULL, 4, NULL, '2026-11-07 07:48:48'),
(5, 1, NULL, 5, NULL, '2026-11-07 07:48:48'),
(6, 1, NULL, 6, NULL, '2026-11-07 07:48:48'),
(7, 1, NULL, 7, NULL, '2026-11-07 07:48:48'),
(8, 1, NULL, 8, NULL, '2026-11-07 07:48:48'),
(9, 1, NULL, 9, NULL, '2026-11-07 07:48:48'),
(10, 1, NULL, 10, '2026-11-07 07:49:18', '2026-11-07 07:48:48'),
(11, 1, NULL, 11, NULL, '2026-11-07 07:48:48'),
(12, 1, NULL, 12, NULL, '2026-11-07 07:48:48'),
(13, 1, NULL, 13, NULL, '2026-11-07 07:48:48'),
(14, 1, NULL, 14, NULL, '2026-11-07 07:48:48'),
(15, 1, NULL, 15, NULL, '2026-11-07 07:48:48'),
(16, 1, NULL, 16, NULL, '2026-11-07 07:48:48'),
(17, 1, NULL, 17, NULL, '2026-11-07 07:48:48'),
(18, 1, NULL, 18, NULL, '2026-11-07 07:48:48'),
(19, 1, NULL, 19, NULL, '2026-11-07 07:48:48'),
(20, 1, NULL, 20, NULL, '2026-11-07 07:48:48'),
(32, 1, 1, NULL, '2026-11-07 07:49:34', '2026-11-07 07:49:22');

COMMIT;
