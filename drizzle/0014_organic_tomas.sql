CREATE TABLE `nutrition_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`meal_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`amount` varchar(50) NOT NULL,
	`category` enum('protein','carb','veggie','fat','supp','liquid') DEFAULT 'protein',
	`detail` text,
	`equivalents` text,
	`order_index` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `nutrition_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `nutrition_meals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plan_id` int NOT NULL,
	`time` varchar(10) NOT NULL,
	`meal_type` enum('activation','breakfast','lunch','pre_workout','supplements','dinner','snack') NOT NULL,
	`title` varchar(100) NOT NULL,
	`order_index` int NOT NULL,
	`swap_option` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `nutrition_meals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `nutrition_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(200) NOT NULL,
	`target_calories` int NOT NULL,
	`is_active` int NOT NULL DEFAULT 1,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `nutrition_plans_id` PRIMARY KEY(`id`)
);
