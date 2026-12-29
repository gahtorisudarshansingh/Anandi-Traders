CREATE TABLE `shop_orders` (
	`receipt` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`customer` text NOT NULL,
	`phone` text NOT NULL,
	`items` text NOT NULL,
	`total_paise` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`payment_id` text,
	`created_at` integer NOT NULL,
	`paid_at` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `shop_orders_order_id_unique` ON `shop_orders` (`order_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `shop_orders_payment_id_unique` ON `shop_orders` (`payment_id`);