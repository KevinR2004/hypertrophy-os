ALTER TABLE `custom_exercises` ADD `metric_type` varchar(20) DEFAULT 'reps';--> statement-breakpoint
ALTER TABLE `exercise_logs` ADD `added_weight` decimal(5,2);--> statement-breakpoint
ALTER TABLE `exercise_logs` ADD `duration` int;--> statement-breakpoint
ALTER TABLE `exercises` ADD `metric_type` varchar(20) DEFAULT 'reps';