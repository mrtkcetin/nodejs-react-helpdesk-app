CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

CREATE TABLE IF NOT EXISTS `tickets` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `status` ENUM('open', 'in_progress', 'closed') NOT NULL DEFAULT 'open',
  `priority` ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tickets_user_id` (`user_id`),
  CONSTRAINT `fk_tickets_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,

  KEY `idx_tickets_status` (`status`),
  KEY `idx_tickets_priority` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

CREATE TABLE IF NOT EXISTS `comments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `ticket_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),

  KEY `idx_comments_ticket_id` (`ticket_id`),
  CONSTRAINT `fk_comments_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE,

  KEY `idx_comments_user_id` (`user_id`),
  CONSTRAINT `fk_comments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

INSERT INTO `users` (`id`, `username`, `password_hash`, `role`, `created_at`) VALUES
(1, 'Mert', '$2b$10$8GL.NccVNEw5JhfS23YR1.ll0ioHCBTxVfrBqMxAkS31sDGtlvRlu', 'admin', '2026-12-18 00:41:38'),
(2, 'Yigit', '$2b$10$dQ22gIt5Ga06QrQmOUVoJOiGIyl5AA2Zo10t7y5gm2WEHYTR2pyKe', 'user', '2026-12-18 00:41:38'),
(3, 'Ahmet', '$2b$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstu', 'user', '2026-12-18 00:41:38'),
(4, 'Alya', '$2b$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstu', 'user', '2026-12-18 00:41:38');

INSERT INTO `tickets` (`id`, `user_id`, `title`, `description`, `status`, `priority`, `created_at`, `updated_at`) VALUES
(1, 2, '500 Internal Server Error on login', 'Even with the correct password, clicking the login button throws a server error.', 'in_progress', 'high', '2026-12-18 00:41:38', '2026-12-18 01:25:52'),
(2, 3, 'Invoice download link is broken', 'Trying to download last month\'s invoice as a PDF opens a blank page.', 'in_progress', 'medium', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(3, 4, 'Profile picture won\'t update', 'The save button stays disabled after uploading a new profile image.', 'closed', 'low', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(4, 2, 'Menu overflow on mobile view', 'The top-right navigation menu overflows outside the screen on mobile devices.', 'open', 'low', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(5, 3, 'Subscription not activated after payment', 'My card was charged, but my account is still showing the free plan.', 'in_progress', 'high', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(6, 4, 'Password reset email not arriving', 'Requested a password reset twice, nothing in the inbox or spam folder.', 'open', 'high', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(7, 2, 'Cannot mute notification sounds', 'Notification sounds keep playing for new messages even after muting in settings.', 'open', 'low', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(8, 3, 'CSV export encoding issue', 'Special characters appear corrupted when opening the exported CSV report.', 'in_progress', 'medium', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(9, 4, 'Account deletion request', 'I would like to permanently delete my account and all associated data.', 'closed', 'medium', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(10, 2, 'API key regeneration not working', 'Clicking generate new token keeps displaying the old API key.', 'open', 'high', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(11, 3, '2FA code rejected as invalid', 'Entering the correct code from my authenticator app returns an invalid code error.', 'in_progress', 'high', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(12, 4, 'Unreadable text in dark mode', 'Table headers blend into the background color when dark mode is enabled.', 'open', 'low', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(13, 2, 'Search bar resets active filters', 'Typing in the search bar clears the status filter I previously selected.', 'closed', 'medium', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(14, 3, 'Team invite link expired immediately', 'Newly generated invite links show an expired warning as soon as they are clicked.', 'open', 'medium', '2026-12-18 00:41:38', '2026-12-18 00:41:38'),
(15, 4, 'Session times out too quickly', 'The system logs me out automatically after about 10 minutes of inactivity.', 'closed', 'low', '2026-12-18 00:41:38', '2026-12-18 00:41:38');

INSERT INTO `comments` (`ticket_id`, `user_id`, `message`, `created_at`) VALUES
(1, 2, 'Just tried again from an incognito window and cleared my cache, still getting the exact same 500 error.', '2026-12-18 00:41:10'),
(1, 1, 'Thanks for checking. Could you share the approximate timestamp of your last attempt and which browser you are using?', '2026-12-18 00:41:11'),
(1, 2, 'Sure, last attempt was around 14:25 UTC on Chrome 131 (Windows 11). The network tab shows POST /api/auth/login returning 500 with an empty response body.', '2026-12-18 00:41:12'),
(1, 1, 'Found it in the logs. A recent update to the session middleware is throwing an unhandled exception when legacy tokens are still present in the database for older accounts.', '2026-12-18 00:41:13'),
(1, 2, 'Makes sense, my account is pretty old. Is there anything I can do on my end, or should I wait for a patch?', '2026-12-18 00:41:14'),
(1, 1, 'Nothing needed on your end. We are deploying a hotfix right now to handle those legacy records properly. Should be live in about 10 minutes.', '2026-12-18 00:41:15'),
(1, 1, 'The hotfix is live. Could you please try logging in again and let us know if it works?', '2026-12-18 00:41:16'),
(1, 2, 'Just tested and logged in without any issues. Appreciate the quick turnaround!', '2026-12-18 00:41:17'),
(1, 1, 'Glad to hear it. Keeping this ticket open for a bit in case anything else pops up, otherwise feel free to close it.', '2026-12-18 00:41:18');