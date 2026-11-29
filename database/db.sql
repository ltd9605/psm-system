CREATE TABLE `employees` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `full_name` varchar(100),
  `username` varchar(50) UNIQUE,
  `password` varchar(255),
  `phone` varchar(20),
  `status` varchar(20) DEFAULT 'ACTIVE',
  `role_id` integer,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `email` varchar(255) DEFAULT NULL,
  KEY `role_id` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `roles` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `customers` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `full_name` varchar(100),
  `username` varchar(50) UNIQUE,
  `phone` varchar(20),
  `password` varchar(255),
  `email` varchar(255),
  `address` varchar(255),
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` varchar(20) NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `brands` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255),
  `description` varchar(255),
  `status` varchar(20),
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `products` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `brand_id` integer NOT NULL,
  `name` varchar(150) NOT NULL,
  `storage` varchar(50),
  `p_color` varchar(50),
  `description` text,
  `price` decimal(15,2) NOT NULL,
  `quantity` integer NOT NULL DEFAULT '0',
  `image_url` varchar(500),
  `status` varchar(20) NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `brand_id` (`brand_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `orders` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `order_code` varchar(255) NOT NULL UNIQUE,
  `customer_id` integer NULL,
  `employee_id` integer,
  `customer_name` varchar(100),
  `customer_phone` varchar(20),
  `shipping_address` varchar(255),
  `status` varchar(20) DEFAULT 'PENDING',
  `total_amount` decimal(15,2) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `confirmed_at` datetime,
  `completed_at` datetime,
  `cancelled_at` datetime,
  `cancel_reason` varchar(255),
  `original_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `discount_code` varchar(50),
  KEY `customer_id` (`customer_id`),
  KEY `employee_id` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `order_items` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `order_id` integer NOT NULL,
  `product_id` integer NOT NULL,
  `product_name` varchar(255),
  `quantity` integer NOT NULL,
  `unit_price` decimal(15,2) NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  `original_unit_price` decimal(15,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `discount_id` integer,
  `discount_name` varchar(150),
  `discount_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  KEY `product_id` (`product_id`),
  KEY `order_id` (`order_id`),
  KEY `discount_id` (`discount_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `invoices` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `invoice_code` varchar(20) UNIQUE,
  `order_id` integer UNIQUE,
  `employee_id` integer NOT NULL,
  `total_amount` decimal(15,2) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  KEY `employee_id` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `carts` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `customer_id` integer UNIQUE,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `cart_items` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `cart_id` integer NOT NULL,
  `product_id` integer NOT NULL,
  `quantity` integer NOT NULL,
  UNIQUE (cart_id, product_id),
  KEY `product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `discounts` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `code` varchar(50) UNIQUE,
  `brand_id` integer,
  `product_id` integer,
  `percentage` decimal(5,2) NOT NULL,
  `starts_at` datetime,
  `ends_at` datetime,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY `brand_id` (`brand_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `discounts_chk_1` CHECK (((`percentage` > 0) and (`percentage` <= 100))),
  CONSTRAINT `discounts_chk_2` CHECK (((`brand_id` is null) or (`product_id` is null))),
  CONSTRAINT `discounts_chk_3` CHECK (((`starts_at` is null) or (`ends_at` is null) or (`starts_at` < `ends_at`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `product_details` (
  `product_id` integer NOT NULL,
  `specs` text NOT NULL,
  `gallery` json NOT NULL,
  PRIMARY KEY (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `support_tickets` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `customer_id` integer NOT NULL,
  `name` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `topic` varchar(150) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'OPEN',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `customer_id` (`customer_id`),
  CONSTRAINT `support_tickets_chk_1` CHECK ((`status` in (_utf8mb4'OPEN',_utf8mb4'ANSWERED',_utf8mb4'CLOSED')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `support_messages` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `ticket_id` integer NOT NULL,
  `customer_id` integer,
  `employee_id` integer,
  `message` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY `ticket_id` (`ticket_id`),
  KEY `customer_id` (`customer_id`),
  KEY `employee_id` (`employee_id`),
  CONSTRAINT `support_messages_chk_1` CHECK (((`customer_id` is null) <> (`employee_id` is null)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `support_notifications` (
  `id` integer PRIMARY KEY AUTO_INCREMENT,
  `ticket_id` integer NOT NULL,
  `customer_id` integer,
  `employee_id` integer,
  `read_at` datetime,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY `ticket_id` (`ticket_id`),
  KEY `employee_unread` (`employee_id`,`read_at`),
  KEY `customer_unread` (`customer_id`,`read_at`),
  CONSTRAINT `support_notifications_chk_1` CHECK (((`customer_id` is null) <> (`employee_id` is null)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

ALTER TABLE `employees` ADD CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);

ALTER TABLE `products` ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`);

ALTER TABLE `orders` ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

ALTER TABLE `orders` ADD CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`);

ALTER TABLE `order_items` ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

ALTER TABLE `order_items` ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);

ALTER TABLE `order_items` ADD CONSTRAINT `order_items_ibfk_3` FOREIGN KEY (`discount_id`) REFERENCES `discounts` (`id`);

ALTER TABLE `invoices` ADD CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`);

ALTER TABLE `invoices` ADD CONSTRAINT `invoices_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`);

ALTER TABLE `carts` ADD CONSTRAINT `carts_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

ALTER TABLE `cart_items` ADD CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`);

ALTER TABLE `cart_items` ADD CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

ALTER TABLE `discounts` ADD CONSTRAINT `discounts_ibfk_1` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`);

ALTER TABLE `discounts` ADD CONSTRAINT `discounts_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

ALTER TABLE `product_details` ADD CONSTRAINT `product_details_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

ALTER TABLE `support_tickets` ADD CONSTRAINT `support_tickets_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

ALTER TABLE `support_messages` ADD CONSTRAINT `support_messages_ibfk_1` FOREIGN KEY (`ticket_id`) REFERENCES `support_tickets` (`id`) ON DELETE CASCADE;

ALTER TABLE `support_messages` ADD CONSTRAINT `support_messages_ibfk_2` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

ALTER TABLE `support_messages` ADD CONSTRAINT `support_messages_ibfk_3` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`);

ALTER TABLE `support_notifications` ADD CONSTRAINT `support_notifications_ibfk_1` FOREIGN KEY (`ticket_id`) REFERENCES `support_tickets` (`id`) ON DELETE CASCADE;

ALTER TABLE `support_notifications` ADD CONSTRAINT `support_notifications_ibfk_2` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

ALTER TABLE `support_notifications` ADD CONSTRAINT `support_notifications_ibfk_3` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`);
