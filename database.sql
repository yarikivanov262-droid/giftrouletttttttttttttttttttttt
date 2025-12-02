-- База данных для Telegram Case Game
-- Создайте базу данных в phpMyAdmin и импортируйте этот файл

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint(20) NOT NULL,
  `username` varchar(255) NOT NULL,
  `first_name` varchar(255) NOT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `avatar` text DEFAULT NULL,
  `balance` decimal(10,2) DEFAULT 0.00,
  `stars` decimal(10,2) DEFAULT 0.00,
  `referrals` int(11) DEFAULT 0,
  `referral_balance` decimal(10,2) DEFAULT 0.00,
  `total_stars_earned` decimal(10,2) DEFAULT 0.00,
  `total_cases_opened` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица призов
CREATE TABLE IF NOT EXISTS `prizes` (
  `id` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `image` text NOT NULL,
  `type` enum('item','currency') NOT NULL,
  `currency_amount` decimal(10,2) DEFAULT NULL,
  `currency_name` varchar(100) DEFAULT NULL,
  `currency_image` varchar(10) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица кейсов
CREATE TABLE IF NOT EXISTS `cases` (
  `id` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `price_type` enum('stars','free','daily') NOT NULL,
  `rarity` enum('limited','rare','common','free') NOT NULL,
  `image` text NOT NULL,
  `total_opened` int(11) DEFAULT 0,
  `max_opened` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `rarity` (`rarity`),
  KEY `is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица призов в кейсах
CREATE TABLE IF NOT EXISTS `case_prizes` (
  `id` varchar(50) NOT NULL,
  `case_id` varchar(50) NOT NULL,
  `prize_id` varchar(50) NOT NULL,
  `chance` decimal(5,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `case_id` (`case_id`),
  KEY `prize_id` (`prize_id`),
  FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`prize_id`) REFERENCES `prizes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица инвентаря пользователей
CREATE TABLE IF NOT EXISTS `inventory` (
  `id` varchar(50) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `prize_id` varchar(50) NOT NULL,
  `prize_name` varchar(255) NOT NULL,
  `prize_image` text NOT NULL,
  `prize_type` enum('item','currency') NOT NULL,
  `currency_amount` decimal(10,2) DEFAULT NULL,
  `currency_image` varchar(10) DEFAULT NULL,
  `currency_name` varchar(100) DEFAULT NULL,
  `received_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `withdrawn` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `withdrawn` (`withdrawn`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`prize_id`) REFERENCES `prizes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица промокодов
CREATE TABLE IF NOT EXISTS `promo_codes` (
  `id` varchar(50) NOT NULL,
  `code` varchar(50) NOT NULL,
  `stars_reward` decimal(10,2) NOT NULL,
  `task_reward` varchar(50) DEFAULT NULL,
  `max_uses` int(11) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица использованных промокодов
CREATE TABLE IF NOT EXISTS `promo_code_uses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `promo_code_id` varchar(50) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `used_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `promo_code_id` (`promo_code_id`),
  KEY `user_id` (`user_id`),
  UNIQUE KEY `unique_use` (`promo_code_id`,`user_id`),
  FOREIGN KEY (`promo_code_id`) REFERENCES `promo_codes`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица заданий
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `type` enum('invite','subscribe','link','topup') NOT NULL,
  `reward` decimal(10,2) NOT NULL,
  `reward_currency` varchar(50) NOT NULL DEFAULT 'stars',
  `target_value` decimal(10,2) DEFAULT NULL,
  `target_url` text DEFAULT NULL,
  `target_channel` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица выполненных заданий
CREATE TABLE IF NOT EXISTS `task_completions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `task_id` varchar(50) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `completed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `task_id` (`task_id`),
  KEY `user_id` (`user_id`),
  UNIQUE KEY `unique_completion` (`task_id`,`user_id`),
  FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица запросов на вывод
CREATE TABLE IF NOT EXISTS `withdrawals` (
  `id` varchar(50) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `username` varchar(255) NOT NULL,
  `prize_id` varchar(50) NOT NULL,
  `prize_name` varchar(255) NOT NULL,
  `prize_image` text NOT NULL,
  `status` enum('pending','completed') DEFAULT 'pending',
  `requested_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `status` (`status`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`prize_id`) REFERENCES `prizes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица открытий кейсов (статистика)
CREATE TABLE IF NOT EXISTS `case_openings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `case_id` varchar(50) NOT NULL,
  `prize_id` varchar(50) NOT NULL,
  `opened_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `case_id` (`case_id`),
  KEY `opened_at` (`opened_at`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`prize_id`) REFERENCES `prizes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица пополнений (статистика)
CREATE TABLE IF NOT EXISTS `top_ups` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `topped_up_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `topped_up_at` (`topped_up_at`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Вставка дефолтных призов
INSERT INTO `prizes` (`id`, `name`, `image`, `type`) VALUES
('prize1', 'Золотое кольцо', '💍', 'item'),
('prize2', 'Розовый мишка', '🧸', 'item'),
('prize3', 'Зеленая зелье', '🧪', 'item'),
('prize4', 'Розовое зелье', '🧪', 'item'),
('prize5', 'Черная шляпа', '🎩', 'item'),
('prize6', 'Фиолетовый шар', '🔮', 'item');

-- Вставка дефолтных кейсов
INSERT INTO `cases` (`id`, `name`, `price`, `price_type`, `rarity`, `image`, `total_opened`, `max_opened`, `is_active`) VALUES
('case1', 'Базовый кейс', 0.10, 'stars', 'common', '📦', 0, NULL, 1),
('case2', 'Редкий кейс', 0.50, 'stars', 'rare', '📦', 0, NULL, 1),
('case3', 'Лимитированный кейс', 1.00, 'stars', 'limited', '📦', 0, 100, 1),
('case4', 'Бесплатный кейс', 0.00, 'free', 'free', '📦', 0, NULL, 1);

-- Вставка призов в кейсы
INSERT INTO `case_prizes` (`id`, `case_id`, `prize_id`, `chance`) VALUES
('cp1', 'case1', 'prize1', 20.00),
('cp2', 'case1', 'prize2', 20.00),
('cp3', 'case1', 'prize3', 20.00),
('cp4', 'case1', 'prize4', 20.00),
('cp5', 'case1', 'prize5', 10.00),
('cp6', 'case1', 'prize6', 10.00),
('cp7', 'case2', 'prize1', 30.00),
('cp8', 'case2', 'prize2', 30.00),
('cp9', 'case2', 'prize3', 20.00),
('cp10', 'case2', 'prize4', 20.00),
('cp11', 'case3', 'prize1', 50.00),
('cp12', 'case3', 'prize2', 50.00),
('cp13', 'case4', 'prize5', 50.00),
('cp14', 'case4', 'prize6', 50.00);

