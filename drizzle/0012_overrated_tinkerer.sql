CREATE TABLE `supplement_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`supplement_id` int NOT NULL,
	`session_id` int,
	`dose_consumed` decimal(4,2) NOT NULL,
	`consumed_at` timestamp NOT NULL DEFAULT (now()),
	`trigger_type` enum('workout_end','daily_dashboard','manual') NOT NULL,
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `supplement_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `supplements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(200) NOT NULL,
	`brand` varchar(100),
	`category` enum('Pre-Workout','Post-Workout','General Health','Sleep','Stimulant') NOT NULL,
	`total_units` int NOT NULL,
	`current_units` int NOT NULL,
	`unit_type` varchar(20) NOT NULL,
	`default_dose` decimal(4,2) NOT NULL,
	`trigger` enum('workout_end','daily_dashboard') NOT NULL,
	`low_stock_alert` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `supplements_id` PRIMARY KEY(`id`)
);
