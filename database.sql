CREATE TABLE IF NOT EXISTS laptop_files (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    laptop_id VARCHAR(36) NOT NULL,  -- UUID (stored as a string)
    file_name VARCHAR(255) NOT NULL,
    contents JSON NOT NULL,
    citizenid VARCHAR(36) NOT NULL,  -- UUID (stored as a string)
    file_type VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_laptop_file (laptop_id, file_name, file_type) -- Ensure unique filenames and file type per laptop
);
