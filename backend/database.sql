CREATE DATABASE IF NOT EXISTS jpnd_matrimony;
USE jpnd_matrimony;

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(10) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255),
    mobile VARCHAR(20),
    gender VARCHAR(10),
    dob DATE,
    father_name VARCHAR(100),
    mother_name VARCHAR(100),
    religion VARCHAR(50),
    caste VARCHAR(50),
    marital_status VARCHAR(20),
    education VARCHAR(50),
    occupation VARCHAR(100),
    location VARCHAR(100),
    access VARCHAR(20) DEFAULT 'Free',
    active VARCHAR(20) DEFAULT 'false',  -- 'true', 'false', 'rejected'
    joined TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    profile_for VARCHAR(20)
);

-- Insert Admin User (Optional, if you want a dedicated admin table or just hardcode in app)
-- For now, we are simulating admin login in the frontend or simple check, 
-- but you could add an 'role' column to users table if needed.
