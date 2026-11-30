-- DATABASE SCHEMA FOR LAVOGAN


-- Create Database (Optional, adjust name if needed)
CREATE DATABASE IF NOT EXISTS lavogan_db;
USE lavogan_db;

-- 1. SCHEMES TABLE
CREATE TABLE IF NOT EXISTS schemes (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    duration VARCHAR(50),
    level VARCHAR(50),
    participants_count INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. SECTIONS (Learning Paths) TABLE
CREATE TABLE IF NOT EXISTS sections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheme_id VARCHAR(50) NOT NULL,
    topic_key VARCHAR(100),
    title VARCHAR(255) NOT NULL,
    modules_count INT DEFAULT 0,
    order_num INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE
);

-- 3. MODULES TABLE
CREATE TABLE IF NOT EXISTS modules (
    id VARCHAR(100) PRIMARY KEY,
    section_topic_key VARCHAR(100),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration VARCHAR(50),
    status VARCHAR(50) DEFAULT 'draft',
    has_quiz BOOLEAN DEFAULT FALSE,
    order_num INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. MATERIALS TABLE
CREATE TABLE IF NOT EXISTS materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    module_id VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type LONGBLOB NOT NULL, -- e.g., 'video', 'pdf'
    size VARCHAR(50),
    duration VARCHAR(50) NULL,
    pages INT NULL,
    status VARCHAR(50) DEFAULT 'published',
    upload_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

-- 5. QUIZZES TABLE
CREATE TABLE IF NOT EXISTS quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    material_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE CASCADE
);

-- 6. QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question TEXT NOT NULL,
    options JSON NOT NULL, -- Stored as JSON array: '["Option A", "Option B", ...]'
    correct_answer_index INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- 7. PARTICIPANTS TABLE
CREATE TABLE IF NOT EXISTS participants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    scheme_id VARCHAR(50),
    status VARCHAR(50) DEFAULT 'active',
    progress INT DEFAULT 0,
    join_date DATE,
    avatar VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE SET NULL
);

-- 8. CERTIFICATES TABLE
CREATE TABLE IF NOT EXISTS certificates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    participant_id INT NOT NULL,
    scheme_id VARCHAR(50) NOT NULL,
    issue_date DATE,
    certificate_number VARCHAR(100) UNIQUE,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (participant_id) REFERENCES participants(id) ON DELETE CASCADE,
    FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE
);

-- 9. TRAININGS TABLE
CREATE TABLE IF NOT EXISTS trainings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    scheme VARCHAR(255),
    objectives JSON,
    rules JSON,
    certificate_requirements JSON,
    training_date DATE NOT NULL,
    training_time VARCHAR(50) NOT NULL,
    instructor VARCHAR(255) NOT NULL,
    participants_limit INT DEFAULT 0,
    location VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- DUMMY DATA INSERTION
-- ==========================================

-- Insert Schemes
INSERT INTO schemes (id, name, description, duration, level, participants_count, status, available) VALUES
('full-stack', 'Full Stack Web Development', 'Comprehensive training program covering frontend and backend development', '6 months', 'Intermediate', 156, 'active', true),
('data-science', 'Data Science & Machine Learning', 'Learn data analysis, visualization, and machine learning fundamentals', '4 months', 'Advanced', 89, 'active', true),
('cloud-devops', 'Cloud Computing & DevOps', 'Master cloud platforms and DevOps practices', '3 months', 'Advanced', 45, 'coming-soon', false);

-- Insert Sections (Learning Paths)
INSERT INTO sections (scheme_id, topic_key, title, modules_count, order_num) VALUES
('full-stack', 'intro-web', 'Pengenalan Web Development', 2, 1),
('full-stack', 'html-css', 'HTML & CSS Fundamentals', 3, 2),
('full-stack', 'javascript', 'JavaScript Basics', 2, 3),
('full-stack', 'react', 'React Framework', 3, 4),
('full-stack', 'backend', 'Backend Development', 2, 5),
('data-science', 'intro-ds', 'Introduction to Data Science', 2, 1),
('data-science', 'python', 'Python Programming', 3, 2),
('data-science', 'pandas', 'Data Analysis with Pandas', 3, 3),
('data-science', 'ml-basics', 'Machine Learning Basics', 4, 4);

-- Insert Modules
INSERT INTO modules (id, section_topic_key, title, description, duration, status, has_quiz, order_num) VALUES
('html-basics', 'html-css', 'HTML Basics', 'Belajar dasar HTML', '30 min', 'published', true, 1),
('css-styling', 'html-css', 'CSS Styling', 'Styling dengan CSS', '45 min', 'published', true, 2),
('responsive-design', 'html-css', 'Responsive Design', 'Membuat layout responsif', '40 min', 'draft', false, 3),
('js-fundamentals', 'javascript', 'JavaScript Fundamentals', 'Dasar JavaScript', '50 min', 'published', true, 1),
('dom-manipulation', 'javascript', 'DOM Manipulation', 'Manipulasi DOM', '35 min', 'published', true, 2),
('intro-react', 'react', 'Introduction to React', 'Pengenalan React', '40 min', 'published', true, 1),
('components-props', 'react', 'Components & Props', 'Komponen dan Props', '45 min', 'published', true, 2),
('state-hooks', 'react', 'State & Hooks', 'State dan Hooks', '50 min', 'draft', false, 3);

-- Insert Materials
INSERT INTO materials (id, module_id, name, type, size, duration, pages, status, upload_date) VALUES
(1, 'html-basics', 'Introduction to HTML.mp4', 'video', '45.2 MB', '15:30', NULL, 'published', '2026-05-15'),
(2, 'html-basics', 'HTML Tags Reference.pdf', 'pdf', '2.1 MB', NULL, 12, 'published', '2026-05-15'),
(3, 'html-basics', 'HTML Forms Tutorial.mp4', 'video', '38.7 MB', '12:45', NULL, 'draft', '2026-05-20'),
(4, 'css-styling', 'CSS Fundamentals.mp4', 'video', '52.3 MB', '18:20', NULL, 'published', '2026-05-16'),
(5, 'css-styling', 'CSS Properties Guide.pdf', 'pdf', '3.5 MB', NULL, 20, 'published', '2026-05-16'),
(6, 'js-fundamentals', 'JavaScript Basics.mp4', 'video', '67.8 MB', '25:15', NULL, 'published', '2026-05-18');

-- Insert Quizzes
INSERT INTO quizzes (id, material_id, title) VALUES
(1, 1, 'Quiz: Introduction to HTML'),
(2, 4, 'Quiz: CSS Fundamentals');

-- Insert Questions
INSERT INTO questions (quiz_id, question, options, correct_answer_index) VALUES
(1, 'Apa kepanjangan dari HTML?', '["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"]', 0),
(1, 'Tag mana yang digunakan untuk membuat heading terbesar?', '["<h6>", "<h1>", "<heading>", "<head>"]', 1),
(1, 'Tag mana yang digunakan untuk membuat link?', '["<link>", "<a>", "<href>", "<url>"]', 1),
(1, 'Attribute apa yang menentukan URL tujuan link?', '["src", "link", "href", "url"]', 2),
(1, 'Tag mana yang digunakan untuk membuat list tidak berurut?', '["<ol>", "<li>", "<ul>", "<list>"]', 2),
(2, 'Apa kepanjangan dari CSS?', '["Cascading Style Sheets", "Computer Style Sheets", "Creative Style System", "Colorful Style Sheets"]', 0),
(2, 'Property apa yang digunakan untuk mengubah warna text?', '["text-color", "font-color", "color", "fgcolor"]', 2),
(2, 'Cara menambahkan CSS eksternal ke HTML?', '["<style>", "<css>", "<link>", "<stylesheet>"]', 2),
(2, 'Selector mana yang memilih semua elemen?', '["*", "all", "every", "#all"]', 0),
(2, 'Property untuk mengubah ukuran font?', '["text-size", "font-size", "text-style", "font-style"]', 1);

-- Insert Participants
INSERT INTO participants (id, name, email, phone, scheme_id, status, progress, join_date, avatar) VALUES
(1, 'Ahmad Sudirman', 'ahmad.sudirman@email.com', '+62 812-3456-7890', 'full-stack', 'active', 75, '2026-01-15', 'AS'),
(2, 'Siti Nurhaliza', 'siti.nurhaliza@email.com', '+62 813-9876-5432', 'data-science', 'active', 60, '2026-01-20', 'SN'),
(3, 'Budi Santoso', 'budi.santoso@email.com', '+62 821-4567-8901', 'full-stack', 'completed', 100, '2025-12-01', 'BS'),
(4, 'Rina Kartika', 'rina.kartika@email.com', '+62 822-2345-6789', 'data-science', 'active', 45, '2026-02-01', 'RK');

-- Insert Certificates
INSERT INTO certificates (id, participant_id, scheme_id, issue_date, certificate_number, status) VALUES
(1, 3, 'full-stack', '2026-05-30', 'CERT-FSW-2026-001', 'issued'),
(2, 1, 'full-stack', '2026-06-01', 'CERT-FSW-2026-002', 'pending');

-- Insert Trainings
INSERT INTO trainings (id, title, training_date, training_time, instructor, participants_limit, location, status) VALUES
(1, 'Workshop: Modern JavaScript', '2026-06-15', '09:00 - 12:00', 'John Doe', 25, 'Online - Zoom', 'scheduled'),
(2, 'Bootcamp: React Development', '2026-06-20', '13:00 - 17:00', 'Jane Smith', 30, 'Room 101', 'scheduled');
