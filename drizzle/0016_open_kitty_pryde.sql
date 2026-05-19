CREATE TABLE `exercise_notes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`session_id` int NOT NULL,
	`exercise_id` int NOT NULL,
	`note` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `exercise_notes_id` PRIMARY KEY(`id`)
);
