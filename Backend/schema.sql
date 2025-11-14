-- Create database
DROP DATABASE IF EXISTS campus_crud;
CREATE DATABASE campus_crud;
USE campus_crud;

-- Create table
CREATE TABLE notices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    event_title VARCHAR(150) NOT NULL,
    event_description TEXT,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    event_venue VARCHAR(200) NOT NULL,
    event_category ENUM('academic', 'cultural', 'sports', 'social', 'other') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO notices (event_title, event_description, event_date, event_time, event_venue, event_category) VALUES
('Independence Day Celebration', 'Join us for the annual Independence Day celebration with cultural performances, guest speakers, and traditional food.', '2025-10-24', '09:00:00', 'Graduation Square', 'cultural'),
('Computer Science Workshop', 'Hands-on workshop on web development', '2025-11-25', '14:00:00', 'Students Center', 'academic'),  -- Fixed category
('Basketball Tournament Finals', 'Final match of the inter-department basketball tournament. Come support your team!', '2025-11-20', '16:00:00', 'University Gymnasium', 'sports'),
('Career Fair 2025', 'Meet top employers and explore internship and job opportunities.', '2025-11-30', '10:00:00', 'Student Center', 'academic'),
('Music Festival', 'Annual university music festival featuring student bands and guest artists.', '2025-12-05', '18:00:00', 'Amphitheater', 'cultural'),
('Library Orientation', 'Learn about library resources and research tools for new students.', '2025-11-10', '11:00:00', 'Main Library', 'academic'),
('Debate Competition', 'Inter-faculty debate competition on current social issues.', '2025-11-25', '15:00:00', 'Lecture Hall A', 'academic'),
('Charity Run', '5K charity run to raise funds for local community projects.', '2025-12-10', '07:00:00', 'University Grounds', 'sports'),
('Art Exhibition', 'Showcasing artwork by talented students from the Fine Arts department.', '2025-11-18', '13:00:00', 'Art Gallery', 'cultural'),
('Graduation Ceremony', 'Annual graduation ceremony for the class of 2025.', '2025-12-15', '09:00:00', 'Graduation Square', 'academic');