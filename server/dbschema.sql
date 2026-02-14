CREATE DATABASE IF NOT EXISTS portfolio_db;
USE portfolio_db;

CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    tech_stack VARCHAR(255),
    features_list TEXT,
    image_url VARCHAR(255),
    github_link VARCHAR(255),
    live_link VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category ENUM('Language', 'Framework', 'Database', 'Tool') NOT NULL,
    icon_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Data for Projects
INSERT INTO projects (title, description, tech_stack, features_list) VALUES 
('Airport Management System', 'An intelligent system to automate airport operations such as flight scheduling, passenger management, staff control, and baggage handling.', 'React.js, Node.js, MySQL', 'Chatbot assistance, Role-Based Access Control (RBAC), Secure action control, Real-time flight streaming'),
('Library Management System', 'A system to manage library resources, member tracking, and book issuing.', 'Java, MySQL', 'Book tracking, Member management, Fine calculation'),
('School Bus Management System', 'Efficient tracking and management of school transportation.', 'Python, Flask, SQLite', 'Route optimization, Student tracking, Driver management'),
('Attendance Marking System', 'Automated attendance tracking for educational institutions.', 'React.js, Node.js, MongoDB', 'Face recognition integration, Monthly reports, Student portal'),
('Python Translator', 'A language translation tool built with Python.', 'Python, Tkinter, GoogleTrans API', 'Multi-language support, Text-to-speech, User-friendly GUI');

-- Seed Data for Skills
INSERT INTO skills (name, category) VALUES 
('Python', 'Language'),
('Java (Basic)', 'Language'),
('HTML', 'Language'),
('CSS', 'Language'),
('JavaScript', 'Language'),
('Node.js', 'Framework'),
('React.js', 'Framework'),
('MySQL', 'Database'),
('GitHub', 'Tool'),
('Bitbucket', 'Tool');
