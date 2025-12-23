CREATE TABLE `notification_preferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`workout_reminder` int NOT NULL DEFAULT 1,
	`progress_reminder` int NOT NULL DEFAULT 1,
	`supplement_reminder` int NOT NULL DEFAULT 1,
	`achievement_notification` int NOT NULL DEFAULT 1,
	`workout_reminder_time` varchar(5) DEFAULT '18:00',
	`progress_reminder_day` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') DEFAULT 'sunday',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notification_preferences_id` PRIMARY KEY(`id`)
);
