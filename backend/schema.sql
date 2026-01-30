CREATE DATABASE IF NOT EXISTS airport_db_5;
USE airport_db_5;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'sub_level') NOT NULL,
    assigned_node_id INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS airport_nodes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    node_type ENUM(
        'Airport',
        'Terminal',
        'Concourse',
        'Gate',
        'Flight',
        'Passenger Group',
        'Check-in Area',
        'Counter',
        'Baggage Drop',
        'Security Zone',
        'Screening Point',
        'Immigration',
        'Lounge Area',
        'Business Lounge',
        'Waiting Area',
        'Airport Operations',
        'Flight Operations',
        'Arrival Management',
        'Departure Management',
        'Ground Handling',
        'Baggage Handling',
        'Aircraft Parking',
        'Maintenance',
        'Runway Maintenance',
        'Equipment Maintenance',
        'Security Operations',
        'CCTV Monitoring',
        'Emergency Response',
        'Passenger Services',
        'Information Desk',
        'Lost & Found',
        'Transport Services',
        'Taxi',
        'Shuttle Bus',
        'Special Assistance',
        'Wheelchair Service',
        'Medical Support'
    ) NOT NULL,
    parent_id INT DEFAULT NULL,
    status ENUM('Active', 'Delayed', 'Scheduled', 'Boarding', 'Arrived', 'Maintenance') DEFAULT 'Active',
    passenger_count INT DEFAULT 0,
    departure_time DATETIME DEFAULT NULL,
    gate_utilization INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES airport_nodes(id) ON DELETE CASCADE
);

-- Seed Initial Root Nodes
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Main Airport', 'Airport', NULL);
SET @airport_id = LAST_INSERT_ID();

INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Airport Operations', 'Airport Operations', NULL);
SET @ops_id = LAST_INSERT_ID();

INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Passenger Services', 'Passenger Services', NULL);
SET @serv_id = LAST_INSERT_ID();

-- Seed Predefined Operations
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Flight Operations', 'Flight Operations', @ops_id);
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Ground Handling', 'Ground Handling', @ops_id);
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Maintenance', 'Maintenance', @ops_id);
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Security Operations', 'Security Operations', @ops_id);

-- Seed Predefined Services
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Information Desk', 'Information Desk', @serv_id);
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Lost & Found', 'Lost & Found', @serv_id);
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Transport Services', 'Transport Services', @serv_id);
INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Special Assistance', 'Special Assistance', @serv_id);

-- Add a default admin user (password will be 'admin123' hashed later, for now just a placeholder or use a migration)
-- Placeholder for hashed password: $2a$10$X86.k4pQy1S7W3.bS5p9u.u7y3h9D4p9u.u7y3h9D4p9u (example)
INSERT INTO users (username, password, role) VALUES ('admin', '$2a$10$7v.qI.L/y0yq1K6q3d4VGOo9A0C3S0S0S0S0S0S0S0S0S0S0S0S', 'admin');
