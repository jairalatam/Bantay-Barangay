-- ==========================================
-- BANTAY BARANGAY SYSTEM - PostgreSQL Schema
-- ==========================================

-- 1. REPORTER TABLE
CREATE TABLE IF NOT EXISTS reporter (
    reporter_id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    contact_no VARCHAR(20),
    address VARCHAR(255) NOT NULL
);

-- 2. STAFF TABLE
CREATE TABLE IF NOT EXISTS staff (
    staff_id SERIAL PRIMARY KEY,
    staff_username VARCHAR(50) NOT NULL UNIQUE,
    log_password VARCHAR(255) NOT NULL
);

-- 3. REPORTS TABLE
CREATE TABLE IF NOT EXISTS reports (
    report_id SERIAL PRIMARY KEY,
    reporter_id INT NOT NULL,
    staff_id INT,
    time_reported TIME NOT NULL,
    date_reported DATE NOT NULL,
    FOREIGN KEY (reporter_id) REFERENCES reporter(reporter_id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES staff(staff_id) ON DELETE SET NULL
);

-- 4. INCIDENT TABLE
CREATE TABLE IF NOT EXISTS incident (
    report_id INT PRIMARY KEY,
    incident_cat VARCHAR(100) NOT NULL,
    incident_time TIME NOT NULL,
    incident_date DATE NOT NULL,
    incident_address VARCHAR(255) NOT NULL,
    description TEXT,
    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE
);

-- 5. STATUS TABLE
CREATE TABLE IF NOT EXISTS status (
    report_id INT PRIMARY KEY,
    report_status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    remarks TEXT,
    time_updated TIME NOT NULL,
    date_updated DATE NOT NULL,
    FOREIGN KEY (report_id) REFERENCES reports(report_id) ON DELETE CASCADE
);

-- ==========================================
-- INDEXES for faster search
-- ==========================================
CREATE INDEX idx_reporter_name ON reporter(last_name, first_name);
CREATE INDEX idx_incident_cat ON incident(incident_cat);
CREATE INDEX idx_report_date ON reports(date_reported DESC);
CREATE INDEX idx_status ON status(report_status);

-- ==========================================
-- SAMPLE DATA (Optional)
-- ==========================================
-- INSERT INTO staff (staff_username, log_password) 
-- VALUES ('admin', 'admin123');

-- INSERT INTO reporter (first_name, last_name, contact_no, address)
-- VALUES ('Juan', 'Dela Cruz', '09171234567', 'Barangay San Jose, Antipolo');
