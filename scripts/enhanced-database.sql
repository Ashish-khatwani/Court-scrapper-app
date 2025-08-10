-- Enhanced database schema for storing detailed scraped court data

-- Drop existing tables if they exist
DROP TABLE IF EXISTS timeline_events;
DROP TABLE IF EXISTS judgments;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS parties;
DROP TABLE IF EXISTS case_data;
DROP TABLE IF EXISTS query_logs;

-- Main query logs table
CREATE TABLE query_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    case_type VARCHAR(50) NOT NULL,
    case_number VARCHAR(100) NOT NULL,
    filing_year VARCHAR(4) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'error')),
    response_data TEXT,
    raw_html TEXT,
    scrape_timestamp DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Detailed case data table
CREATE TABLE case_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    query_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    case_number VARCHAR(100) NOT NULL,
    status VARCHAR(50),
    filing_date VARCHAR(20),
    next_hearing VARCHAR(20),
    judge TEXT,
    court VARCHAR(100),
    bench VARCHAR(100),
    category VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (query_id) REFERENCES query_logs(id) ON DELETE CASCADE
);

-- Parties involved in the case
CREATE TABLE parties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    case_data_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('petitioner', 'respondent')),
    FOREIGN KEY (case_data_id) REFERENCES case_data(id) ON DELETE CASCADE
);

-- Orders and interim orders
CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    case_data_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    date VARCHAR(20) NOT NULL,
    type VARCHAR(50) DEFAULT 'Order',
    description TEXT,
    pdf_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (case_data_id) REFERENCES case_data(id) ON DELETE CASCADE
);

-- Final judgments
CREATE TABLE judgments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    case_data_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    date VARCHAR(20) NOT NULL,
    judge TEXT,
    summary TEXT,
    pdf_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (case_data_id) REFERENCES case_data(id) ON DELETE CASCADE
);

-- Case timeline events
CREATE TABLE timeline_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    case_data_id INTEGER NOT NULL,
    event TEXT NOT NULL,
    date VARCHAR(20) NOT NULL,
    description TEXT,
    FOREIGN KEY (case_data_id) REFERENCES case_data(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_query_logs_created_at ON query_logs(created_at DESC);
CREATE INDEX idx_query_logs_case_info ON query_logs(case_type, case_number, filing_year);
CREATE INDEX idx_query_logs_status ON query_logs(status);
CREATE INDEX idx_case_data_query_id ON case_data(query_id);
CREATE INDEX idx_parties_case_data_id ON parties(case_data_id);
CREATE INDEX idx_orders_case_data_id ON orders(case_data_id);
CREATE INDEX idx_orders_date ON orders(date DESC);
CREATE INDEX idx_judgments_case_data_id ON judgments(case_data_id);
CREATE INDEX idx_judgments_date ON judgments(date DESC);
CREATE INDEX idx_timeline_case_data_id ON timeline_events(case_data_id);
CREATE INDEX idx_timeline_date ON timeline_events(date DESC);

-- Insert some sample data for testing
INSERT INTO query_logs (case_type, case_number, filing_year, status, response_data, scrape_timestamp) VALUES
('civil', '123', '2024', 'success', '{"title":"Test Civil Case","status":"Active"}', datetime('now')),
('criminal', '456', '2023', 'success', '{"title":"Test Criminal Case","status":"Disposed"}', datetime('now')),
('writ', '789', '2024', 'error', NULL, datetime('now'));

-- Create a view for easy querying of complete case information
CREATE VIEW complete_case_view AS
SELECT 
    ql.*,
    cd.title as case_title,
    cd.status as case_status,
    cd.filing_date,
    cd.next_hearing,
    cd.judge,
    cd.court,
    cd.bench,
    COUNT(DISTINCT o.id) as order_count,
    COUNT(DISTINCT j.id) as judgment_count,
    COUNT(DISTINCT te.id) as timeline_count
FROM query_logs ql
LEFT JOIN case_data cd ON ql.id = cd.query_id
LEFT JOIN orders o ON cd.id = o.case_data_id
LEFT JOIN judgments j ON cd.id = j.case_data_id
LEFT JOIN timeline_events te ON cd.id = te.case_data_id
GROUP BY ql.id, cd.id;
