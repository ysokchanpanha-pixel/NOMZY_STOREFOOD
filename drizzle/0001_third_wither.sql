ALTER TABLE `categories` MODIFY COLUMN `image_url` mediumtext NOT NULL;--> statement-breakpoint
ALTER TABLE `order_items` MODIFY COLUMN `product_image` mediumtext NOT NULL;--> statement-breakpoint
ALTER TABLE `products` MODIFY COLUMN `image_url` mediumtext NOT NULL;