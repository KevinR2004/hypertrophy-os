CREATE TABLE `custom_exercises` (
	`id` int AUTO_INCREMENT NOT NULL,
	`custom_workout_day_id` int NOT NULL,
	`order_index` int NOT NULL,
	`name` varchar(200) NOT NULL,
	`sets` int NOT NULL,
	`reps` varchar(50) NOT NULL,
	`rir` varchar(20) NOT NULL,
	`notes` text,
	`is_superset` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `custom_exercises_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `custom_workout_days` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`day_number` int NOT NULL,
	`day_name` varchar(100) NOT NULL,
	`focus` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `custom_workout_days_id` PRIMARY KEY(`id`)
);
