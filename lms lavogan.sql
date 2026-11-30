-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.4.3 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Dumping structure for table lavogan_db.admins
CREATE TABLE IF NOT EXISTS `admins` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `admins_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.admins: ~0 rows (approximately)
INSERT INTO `admins` (`id`, `name`, `email`, `password`, `created_at`) VALUES
	(1, 'Super Admin', 'admin@lavogan.com', '$2b$10$dUEqI3GB7E.w1ji7tdls3uv1CHoSDgrLhYwCdJ291gSDW7DIwvNVC', '2026-08-19 17:46:22');

-- Dumping structure for table lavogan_db.certificates
CREATE TABLE IF NOT EXISTS `certificates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `scheme_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `issue_date` date DEFAULT NULL,
  `certificate_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','issued','revoked') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `certificates_certificate_number_key` (`certificate_number`),
  KEY `certificates_participant_id_fkey` (`participant_id`),
  KEY `certificates_scheme_id_fkey` (`scheme_id`),
  CONSTRAINT `certificates_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `certificates_scheme_id_fkey` FOREIGN KEY (`scheme_id`) REFERENCES `schemes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.certificates: ~1 rows (approximately)
INSERT INTO `certificates` (`id`, `participant_id`, `scheme_id`, `issue_date`, `certificate_number`, `status`, `created_at`) VALUES
	(20, 18, 'scheme-1794900059934', '2026-11-17', 'CERT-18-1794900643404', 'issued', '2026-11-17 00:30:43');

-- Dumping structure for table lavogan_db.materials
CREATE TABLE IF NOT EXISTS `materials` (
  `id` int NOT NULL AUTO_INCREMENT,
  `module_id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('video','document','quiz') COLLATE utf8mb4_unicode_ci NOT NULL,
  `size` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duration` int DEFAULT NULL,
  `pages` int DEFAULT NULL,
  `status` enum('draft','published','archived') COLLATE utf8mb4_unicode_ci DEFAULT 'published',
  `upload_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `url` text COLLATE utf8mb4_unicode_ci,
  `instructor` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `materials_module_id_fkey` (`module_id`),
  CONSTRAINT `materials_module_id_fkey` FOREIGN KEY (`module_id`) REFERENCES `modules` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.materials: ~0 rows (approximately)
INSERT INTO `materials` (`id`, `module_id`, `name`, `type`, `size`, `duration`, `pages`, `status`, `upload_date`, `created_at`, `url`, `instructor`) VALUES
	(18, 'mod-1793063765363', 'Mengenal Kompetensi yang Dibutuhkan di Dunia Kerja', 'video', '25 MB', 10, NULL, 'published', '2026-10-27', '2026-10-26 18:52:51', 'https://youtu.be/GZ7VDB5qvPQ', 'Instruktur 1'),
	(19, 'mod-1794900339783', 'Frontend Developer', 'video', '25 MB', 0, NULL, 'published', '2026-11-17', '2026-11-17 00:28:26', 'https://youtu.be/feOSksUwRRE?si=vkoBBzJruikS6vFI', '-');

-- Dumping structure for table lavogan_db.mentors
CREATE TABLE IF NOT EXISTS `mentors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `mentors_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.mentors: ~0 rows (approximately)
INSERT INTO `mentors` (`id`, `name`, `email`, `password`, `created_at`) VALUES
	(1, 'Budi Mentor', 'mentor@lavogan.com', '$2b$10$7rLDFN4oIaF7MDH/ctqaouGdfLTMj2j/unCmm5DGerSahRkxtCub2', '2026-08-25 23:57:02');

-- Dumping structure for table lavogan_db.modules
CREATE TABLE IF NOT EXISTS `modules` (
  `id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `section_topic_key` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `duration` int DEFAULT '30',
  `status` enum('draft','published','archived') COLLATE utf8mb4_unicode_ci DEFAULT 'draft',
  `has_quiz` tinyint(1) DEFAULT '0',
  `order_num` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.modules: ~10 rows (approximately)
INSERT INTO `modules` (`id`, `section_topic_key`, `title`, `description`, `duration`, `status`, `has_quiz`, `order_num`, `created_at`) VALUES
	('mod-1793063765363', '24', 'Mengenal Kompetensi yang Dibutuhkan di Dunia Kerja', '-', 10, 'published', 1, 1, '2026-10-26 18:16:05'),
	('mod-1793064223866', '24', 'Membangun Kompetensi di Dunia Kerja', '-', 10, 'draft', 0, 2, '2026-10-26 18:23:44'),
	('mod-1793064294678', '24', 'Pengembangan Diri di Dunia Kerja', '-', 8, 'draft', 0, 3, '2026-10-26 18:24:55'),
	('mod-1793064407758', '24', 'Mengenal Jenis Pelatihan yang Menunjang Karir', '-', 8, 'draft', 0, 4, '2026-10-26 18:26:48'),
	('mod-1793064450550', '24', 'Pentingnya Jenjang Karir di Dunia Kerja', '-', 8, 'draft', 0, 5, '2026-10-26 18:27:31'),
	('mod-1793064494508', '24', 'Menyusun Perencanaan Karir untuk Masa Depan', '-', 8, 'draft', 0, 6, '2026-10-26 18:28:15'),
	('mod-1793064561532', '24', 'Tanda - Tanda Karir Stagnan dan Penyebabnya', '-', 7, 'draft', 0, 7, '2026-10-26 18:29:22'),
	('mod-1793064642467', '24', 'Mengatasi Karir Stagnan', '-', 7, 'draft', 0, 8, '2026-10-26 18:30:42'),
	('mod-1793064679450', '24', 'Mengenal Konseling Karir', '-', 6, 'draft', 0, 9, '2026-10-26 18:31:19'),
	('mod-1793064728968', '24', 'Berkenalan dengan Pasar Tenaga Kerja', '-', 7, 'draft', 0, 10, '2026-10-26 18:32:09'),
	('mod-1794900339783', '25', 'Frontend Developer', '-', 0, 'published', 1, 1, '2026-11-17 00:25:40');

-- Dumping structure for table lavogan_db.participants
CREATE TABLE IF NOT EXISTS `participants` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `scheme_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('active','completed','dropped') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `progress` int DEFAULT '0',
  `join_date` date DEFAULT NULL,
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `address` text COLLATE utf8mb4_unicode_ci,
  `domicile` text COLLATE utf8mb4_unicode_ci,
  `gender` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `participants_email_key` (`email`),
  KEY `participants_scheme_id_fkey` (`scheme_id`),
  CONSTRAINT `participants_scheme_id_fkey` FOREIGN KEY (`scheme_id`) REFERENCES `schemes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participants: ~2 rows (approximately)
INSERT INTO `participants` (`id`, `name`, `email`, `password`, `phone`, `scheme_id`, `status`, `progress`, `join_date`, `avatar`, `created_at`, `address`, `domicile`, `gender`) VALUES
	(18, 'Muhammad Rohman Irsyadi', 'muhrohman@gmail.com', '$2b$10$SfQoCDdNVCx31EZ7hHbS9Okb5pQ5fqGaZs0J5VOVscH.QMxeG0GmW', '0895057700', 'scheme-1794900059934', 'active', 100, NULL, NULL, '2026-09-02 01:25:04', 'Jalan Ragunan 01', 'Jalan Ragunan 02', 'Laki-laki'),
	(24, 'Abimanyu', 'abimanyu@gmail.com', '$2b$10$BhD/IjpEmXJIuh1AkkBKLOG8hYVN77/hWUDJ6tMyFRBn8cP.cYYSu', NULL, 'scheme-1793063593506', 'active', 10, NULL, NULL, '2026-11-16 23:55:00', NULL, NULL, NULL);

-- Dumping structure for table lavogan_db.participant_achievements
CREATE TABLE IF NOT EXISTS `participant_achievements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `organizer` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `participant_achievements_participant_id_fkey` (`participant_id`),
  CONSTRAINT `participant_achievements_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participant_achievements: ~2 rows (approximately)

-- Dumping structure for table lavogan_db.participant_certifications
CREATE TABLE IF NOT EXISTS `participant_certifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `program` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `institution` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `major` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `participant_certifications_participant_id_fkey` (`participant_id`),
  CONSTRAINT `participant_certifications_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participant_certifications: ~2 rows (approximately)

-- Dumping structure for table lavogan_db.participant_educations
CREATE TABLE IF NOT EXISTS `participant_educations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `level` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `institution` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nim` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `graduation` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `participant_educations_participant_id_fkey` (`participant_id`),
  CONSTRAINT `participant_educations_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participant_educations: ~1 rows (approximately)
INSERT INTO `participant_educations` (`id`, `participant_id`, `level`, `institution`, `nim`, `graduation`, `created_at`) VALUES
	(26, 18, 'S1', 'Universitas Indonesia', '22081010024', '2026-09-17', '2026-09-16 21:43:46');

-- Dumping structure for table lavogan_db.participant_experiences
CREATE TABLE IF NOT EXISTS `participant_experiences` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `position` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `company` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `year` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `participant_experiences_participant_id_fkey` (`participant_id`),
  CONSTRAINT `participant_experiences_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participant_experiences: ~2 rows (approximately)

-- Dumping structure for table lavogan_db.participant_languages
CREATE TABLE IF NOT EXISTS `participant_languages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `language` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `level` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `participant_languages_participant_id_fkey` (`participant_id`),
  CONSTRAINT `participant_languages_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participant_languages: ~1 rows (approximately)

-- Dumping structure for table lavogan_db.participant_skills
CREATE TABLE IF NOT EXISTS `participant_skills` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `participant_skills_participant_id_fkey` (`participant_id`),
  CONSTRAINT `participant_skills_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participant_skills: ~1 rows (approximately)

-- Dumping structure for table lavogan_db.participant_trainings
CREATE TABLE IF NOT EXISTS `participant_trainings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `participant_id` int NOT NULL,
  `program` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `institution` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `major` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `participant_trainings_participant_id_fkey` (`participant_id`),
  CONSTRAINT `participant_trainings_participant_id_fkey` FOREIGN KEY (`participant_id`) REFERENCES `participants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.participant_trainings: ~2 rows (approximately)

-- Dumping structure for table lavogan_db.questions
CREATE TABLE IF NOT EXISTS `questions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `quiz_id` int NOT NULL,
  `question` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` json NOT NULL,
  `correct_answer_index` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `questions_quiz_id_fkey` (`quiz_id`),
  CONSTRAINT `questions_quiz_id_fkey` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.questions: ~9 rows (approximately)
INSERT INTO `questions` (`id`, `quiz_id`, `question`, `options`, `correct_answer_index`, `created_at`) VALUES
	(22, 13, 'Apa perbedaan utama antara soft skill dan hard skill dalam konteks profesional?', '["Soft skill dapat diukur dengan angka, sedangkan hard skill sangat sulit dinilai. Salah. Pernyataan ini terbalik. Hard skill lebih mudah diukur melalui tes objektif, sementara soft skill bersifat kualitatif dan subjektif.", "Soft skill berfokus pada kecerdasan sosial, sedangkan hard skill pada kemampuan teknis.", "Soft skill diperoleh dari pendidikan formal, sedangkan hard skill dari pengalaman.", "Soft skill hanya untuk para manajer, sedangkan hard skill untuk staf tingkat awal."]', 1, '2026-10-26 23:43:27'),
	(23, 13, 'Mengapa soft skill semakin krusial dan tidak bisa diabaikan di era dominasi Artificial Intelligence (AI)?', '["Mesin dirancang untuk bekerja secara lambat sehingga butuh kreativitas untuk mempercepatnya.", "Mesin belum mampu mereplikasi empati dan kecerdasan emosional manusia secara utuh.", "Mesin membutuhkan instruksi manual dari manusia untuk melakukan setiap tugas harian.", "Mesin sering mengalami kerusakan teknis yang hanya bisa diperbaiki dengan berbicara."]', 1, '2026-10-26 23:45:48'),
	(24, 13, 'Dalam kerangka 4C, bagaimana kemampuan Critical Thinking paling tepat diaplikasikan saat karyawan dihadapkan pada tumpukan data dari komputer?', '["Menghapus data yang dianggap terlalu rumit untuk dipahami oleh anggota tim lain.", "Menyimpan seluruh data tersebut ke dalam sistem arsip otomatis untuk keamanan.", "Membagikan data tersebut kepada seluruh staf agar mereka membacanya secara mandiri.", "Menganalisis data tersebut untuk mengambil keputusan yang relevan dengan tujuan."]', 3, '2026-10-26 23:48:19'),
	(25, 13, 'Apa dampak negatif utama jika seorang karyawan tidak memiliki kemampuan Collaboration saat bekerja dalam tim lintas divisi?', '["Mengubah struktur hierarki perusahaan menjadi lebih datar dan tidak terorganisir.", "Mengurangi jatah cuti tahunan yang diberikan oleh departemen sumber daya manusia.", "Meningkatkan biaya operasional harian karena penggunaan fasilitas kantor yang berlebihan.", "Menghambat penyelesaian tugas secara keseluruhan dan menurunkan produktivitas."]', 3, '2026-10-26 23:50:18'),
	(26, 13, 'Contextualized intelligence memungkinkan manusia untuk lebih unggul dari mesin dalam hal apa di lingkungan kerja?', '["Memproses jutaan baris kode pemrograman dalam hitungan detik.", "Melakukan perhitungan matematika logistik yang kompleks tanpa ada kesalahan.", "Memahami nuansa budaya dan intuisi saat mengambil keputusan.", "engingat seluruh instruksi manual operasional alat berat secara mendetail."]', 2, '2026-10-26 23:53:28'),
	(27, 13, 'Seorang karyawan tiba-tiba dipindahkan ke proyek baru dan dihadapkan pada perubahan rencana yang mendadak. Soft skill apa yang paling ia butuhkan?', '["Negotiation and persuasion.", "Cognitive flexibility.", "Contextualized intelligence.", "Entrepreneurial mindset."]', 1, '2026-10-27 00:05:11'),
	(28, 13, 'Pendekatan \'leading by example\' dalam kompetensi Leadership ditunjukkan melalui tindakan apa?', '["Mendelegasikan seluruh tugas sulit kepada staf agar manajer dapat bersantai.", "Memberikan perintah yang tegas tanpa menerima masukan dari para bawahan.", "Menunjukkan etos kerja yang kuat sebagai teladan bagi para anggota tim.", "Mengurangi jam kerja tim agar mereka selalu merasa senang dan tidak terbebani."]', 1, '2026-10-27 00:15:20'),
	(29, 13, 'Karyawan yang memiliki kompetensi Entrepreneurial Mindset biasanya akan menunjukkan karakteristik seperti apa di kantor?', '["Menghindari proyek yang berisiko tinggi agar tidak disalahkan jika terjadi kegagalan.", "Bertindak proaktif dengan rasa kepemilikan tinggi terhadap kemajuan perusahaan.", "Menunggu instruksi spesifik dari atasan sebelum memulai tugas operasional apa pun.", "Fokus pada pencapaian target individu tanpa mempedulikan tujuan tim secara luas."]', 1, '2026-10-27 00:32:06'),
	(30, 13, 'Bagaimana seorang pemikir lateral (lateral thinker) membedakan dirinya dalam memecahkan masalah?', '["Mengikuti prosedur standar operasional secara kaku tanpa berani melakukan modifikasi.", "Mengandalkan data historis lima tahun terakhir untuk mengambil keputusan yang mutlak.", "Menghindari pengambilan keputusan sampai atasan memberikan arahan yang sangat terperinci.", "Menggunakan pendekatan inovatif dan out-of-the-box yang jarang terpikirkan sebelumnya."]', 3, '2026-10-27 00:39:00'),
	(31, 13, 'Mengapa Work Ethics and Integrity menjadi penentu apakah seseorang menyenangkan untuk diajak berkolaborasi?', '["Menandakan bahwa karyawan tersebut memiliki keterampilan operasional teknis yang paling canggih.", "Memastikan karyawan tersebut tidak akan pernah melakukan kesalahan manusiawi sekecil apa pun.", "Membantu karyawan tersebut mendapatkan promosi jabatan struktural dengan jauh lebih instan.", "Menjamin terjalinnya relasi profesional yang saling menghargai, transparan, dan dapat dipercaya."]', 3, '2026-10-27 00:43:47'),
	(32, 14, 'Pertanyaan 1', '["A", "B", "C", "D"]', 0, '2026-11-17 00:29:59');

-- Dumping structure for table lavogan_db.quizzes
CREATE TABLE IF NOT EXISTS `quizzes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `material_id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `quizzes_material_id_fkey` (`material_id`),
  CONSTRAINT `quizzes_material_id_fkey` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.quizzes: ~0 rows (approximately)
INSERT INTO `quizzes` (`id`, `material_id`, `title`, `created_at`) VALUES
	(13, 18, 'Quiz', '2026-10-26 23:43:27'),
	(14, 19, 'Quiz', '2026-11-17 00:29:59');

-- Dumping structure for table lavogan_db.schemes
CREATE TABLE IF NOT EXISTS `schemes` (
  `id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `duration` int DEFAULT '3',
  `level` enum('pemula','menengah','mahir') COLLATE utf8mb4_unicode_ci DEFAULT 'pemula',
  `participants_count` int DEFAULT '0',
  `status` enum('active','inactive','draft') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `available` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `competencies` json DEFAULT NULL,
  `thumbnail` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.schemes: ~1 rows (approximately)
INSERT INTO `schemes` (`id`, `name`, `description`, `duration`, `level`, `participants_count`, `status`, `available`, `created_at`, `updated_at`, `competencies`, `thumbnail`) VALUES
	('scheme-1793063593506', 'Soft Skill', 'Kuasai seni berinteraksi dan memimpin di era kerja dinamis melalui program pengembangan soft skill ini. Jika keahlian teknis membuka pintu peluang, maka soft skill adalah kunci yang menentukan seberapa jauh Anda melangkah. Modul ini dirancang secara interaktif untuk menajamkan kecerdasan emosional, komunikasi persuasif, kolaborasi tim, dan pemecahan masalah kreatif. Melalui simulasi kasus nyata, Anda tidak sekadar belajar teori, tetapi bertransformasi menjadi profesional berkarakter yang tangguh, mampu memimpin dengan empati, serta siap menavigasi berbagai tantangan kompleks di dunia nyata.', 1, 'pemula', 0, 'active', 1, '2026-10-26 18:13:14', '2026-10-26 18:13:14', '["Komunikasi Persuasif", "Kecerdasan Emosional (EQ)", "Kolaborasi Sinergis", "Pemecahan Masalah Kreatif", "Kepemimpinan Empatik", "Adaptabilitas Proaktif"]', ''),
	('scheme-1794900059934', 'Frontend Developer', '-', 3, 'pemula', 0, 'active', 1, '2026-11-17 00:21:00', '2026-11-17 00:21:00', '["-"]', '-');

-- Dumping structure for table lavogan_db.sections
CREATE TABLE IF NOT EXISTS `sections` (
  `id` int NOT NULL AUTO_INCREMENT,
  `scheme_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `topic_key` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `modules_count` int DEFAULT '0',
  `order_num` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `sections_scheme_id_fkey` (`scheme_id`),
  CONSTRAINT `sections_scheme_id_fkey` FOREIGN KEY (`scheme_id`) REFERENCES `schemes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.sections: ~0 rows (approximately)
INSERT INTO `sections` (`id`, `scheme_id`, `topic_key`, `title`, `modules_count`, `order_num`, `created_at`) VALUES
	(24, 'scheme-1793063593506', NULL, 'Soft Skill', 10, 1, '2026-10-26 18:15:30'),
	(25, 'scheme-1794900059934', NULL, '-', 1, 1, '2026-11-17 00:24:04');

-- Dumping structure for table lavogan_db.trainings
CREATE TABLE IF NOT EXISTS `trainings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `scheme` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `objectives` json DEFAULT NULL,
  `rules` json DEFAULT NULL,
  `certificate_requirements` json DEFAULT NULL,
  `training_date` date NOT NULL,
  `training_time` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `instructor` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `participants_limit` int DEFAULT '0',
  `location` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('scheduled','ongoing','completed','cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'scheduled',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table lavogan_db.trainings: ~1 rows (approximately)
INSERT INTO `trainings` (`id`, `title`, `description`, `scheme`, `objectives`, `rules`, `certificate_requirements`, `training_date`, `training_time`, `instructor`, `participants_limit`, `location`, `status`, `created_at`) VALUES
	(10, 'Soft Skill', 'Kuasai seni berinteraksi dan memimpin di era kerja dinamis melalui program pengembangan soft skill ini. Jika keahlian teknis membuka pintu peluang, maka soft skill adalah kunci yang menentukan seberapa jauh Anda melangkah. Modul ini dirancang secara interaktif untuk menajamkan kecerdasan emosional, komunikasi persuasif, kolaborasi tim, dan pemecahan masalah kreatif. Melalui simulasi kasus nyata, Anda tidak sekadar belajar teori, tetapi bertransformasi menjadi profesional berkarakter yang tangguh, mampu memimpin dengan empati, serta siap menavigasi berbagai tantangan kompleks di dunia nyata.', 'Soft Skill', '["Memahami fundamental materi", "Praktik langsung studi kasus", "Evaluasi mandiri"]', '["Hadir minimal 80%", "Mengerjakan tugas tepat waktu"]', '["Menyelesaikan seluruh modul", "Lulus ujian akhir"]', '2026-11-02', '09:00', 'Admin', 30, 'Online', 'scheduled', '2026-10-26 18:14:24'),
	(11, 'Frontend Developer', '-', 'Frontend Developer', '["Memahami fundamental kompetensi", "Menguasai tools teknis", "Siap kerja"]', '["Hadir minimal 80% dari total sesi", "Mengerjakan semua tugas", "Lulus semua quiz"]', '["Menyelesaikan seluruh modul", "Lulus quiz 100%", "Project akhir approved"]', '2026-11-17', '09:00', 'Admin', 30, 'Online', 'scheduled', '2026-11-17 00:23:47');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
