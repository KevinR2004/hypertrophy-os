-- Create progress_logs table if it doesn't exist
CREATE TABLE IF NOT EXISTS `progress_logs` (
  `id` int AUTO_INCREMENT NOT NULL,
  `user_id` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `weight` decimal(5, 2) NOT NULL,
  `chest` decimal(5, 2),
  `waist` decimal(5, 2),
  `arms` decimal(5, 2),
  `legs` decimal(5, 2),
  `front_photo` longtext,
  `back_photo` longtext,
  `side_photo` longtext,
  `notes` text,
  CONSTRAINT `progress_logs_id` PRIMARY KEY(`id`)
);
