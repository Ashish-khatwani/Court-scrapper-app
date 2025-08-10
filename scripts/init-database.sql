-- Initialize SQLite database for Court Data Fetcher
-- This script creates the necessary tables for logging queries and responses

CREATE TABLE IF NOT EXISTS query_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    case_type VARCHAR(50) NOT NULL,
    case_number VARCHAR(100) NOT NULL,
    filing_year VARCHAR(4) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'error')),
    response_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_query_logs_created_at ON query_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_query_logs_case_info ON query_logs(case_type, case_number, filing_year);

-- Insert some sample data for demonstration
INSERT INTO query_logs (case_type, case_number, filing_year, status, response_data) VALUES
('civil', '123', '2024', 'success', '{"title":"CIVIL CASE NO. 123/2024","status":"Active","filingDate":"15-03-2024"}'),
('criminal', '456', '2023', 'success', '{"title":"CRIMINAL CASE NO. 456/2023","status":"Disposed","filingDate":"10-05-2023"}'),
('writ', '789', '2024', 'error', NULL);
