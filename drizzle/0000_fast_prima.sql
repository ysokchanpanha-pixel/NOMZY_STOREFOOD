CREATE TABLE `addresses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`label` varchar(40) NOT NULL,
	`recipient_name` varchar(100) NOT NULL,
	`phone` varchar(30) NOT NULL,
	`street_address` text NOT NULL,
	`instructions` varchar(200) NOT NULL DEFAULT '',
	`is_default` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `addresses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`description` varchar(1000) NOT NULL DEFAULT '',
	`image_url` text NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_name_unique` UNIQUE(`name`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`product_id` int,
	`product_name` varchar(100) NOT NULL,
	`product_image` text NOT NULL,
	`unit_price_cents` int NOT NULL,
	`quantity` int NOT NULL,
	`options_text` varchar(500) NOT NULL DEFAULT '',
	`line_total_cents` int NOT NULL,
	CONSTRAINT `order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`order_number` varchar(32) NOT NULL,
	`user_id` int,
	`customer_name` varchar(100) NOT NULL,
	`customer_email` varchar(120) NOT NULL DEFAULT '',
	`customer_phone` varchar(30) NOT NULL,
	`fulfillment_type` varchar(20) NOT NULL,
	`delivery_address` varchar(240) NOT NULL DEFAULT '',
	`delivery_instructions` varchar(200) NOT NULL DEFAULT '',
	`pickup_time` varchar(60) NOT NULL DEFAULT '',
	`payment_method` varchar(40) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'Pending',
	`subtotal_cents` int NOT NULL,
	`delivery_fee_cents` int NOT NULL,
	`discount_cents` int NOT NULL DEFAULT 0,
	`total_cents` int NOT NULL,
	`promo_code` varchar(32) NOT NULL DEFAULT '',
	`estimated_minutes` int NOT NULL DEFAULT 25,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_order_number_unique` UNIQUE(`order_number`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`category_id` int,
	`category_name` varchar(100) NOT NULL,
	`sub_category` varchar(60) NOT NULL DEFAULT '',
	`description` text NOT NULL,
	`price_cents` int NOT NULL,
	`image_url` text NOT NULL,
	`available` boolean NOT NULL DEFAULT true,
	`featured` boolean NOT NULL DEFAULT false,
	`is_signature_drink` boolean NOT NULL DEFAULT false,
	`badge` varchar(30),
	`rating_tenths` int NOT NULL DEFAULT 48,
	`customizations_json` json NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `store_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`store_name` varchar(100) NOT NULL DEFAULT 'NOMZY',
	`tagline` varchar(255) NOT NULL DEFAULT 'Good Food. Better Moments.',
	`phone` varchar(30) NOT NULL,
	`email` varchar(255) NOT NULL,
	`address` varchar(500) NOT NULL,
	`latitude` varchar(32) NOT NULL,
	`longitude` varchar(32) NOT NULL,
	`delivery_areas` varchar(500) NOT NULL,
	`delivery_fee_cents` int NOT NULL DEFAULT 200,
	`min_order_cents` int NOT NULL DEFAULT 800,
	`estimated_delivery_text` varchar(50) NOT NULL DEFAULT '25–35 mins',
	`opening_hours_json` json NOT NULL,
	`admin_passcode_hash` text,
	`updated_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `store_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uid` varchar(100) NOT NULL,
	`email` varchar(255) NOT NULL,
	`full_name` varchar(100) NOT NULL,
	`phone` varchar(30) NOT NULL DEFAULT '',
	`password_hash` text,
	`role` varchar(20) NOT NULL DEFAULT 'customer',
	`auth_provider` varchar(20) NOT NULL DEFAULT 'password',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_uid_unique` UNIQUE(`uid`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
ALTER TABLE `addresses` ADD CONSTRAINT `addresses_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_order_id_orders_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_product_id_products_id_fk` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE set null ON UPDATE no action;