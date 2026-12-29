CREATE TABLE `storefront` (
	`id` integer PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`config` text NOT NULL,
	`previous` text,
	`updated_at` integer NOT NULL
);
