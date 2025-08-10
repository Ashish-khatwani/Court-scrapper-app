# PostgreSQL Database Setup Guide

## 🚀 Quick Setup Instructions

### Step 1: Install PostgreSQL

**Windows:**
\`\`\`bash
# Download from https://www.postgresql.org/download/windows/
# Or use Chocolatey
choco install postgresql
\`\`\`

**macOS:**
\`\`\`bash
# Using Homebrew
brew install postgresql
brew services start postgresql
\`\`\`

**Linux (Ubuntu/Debian):**
\`\`\`bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
\`\`\`

### Step 2: Create Database and User

\`\`\`bash
# Connect to PostgreSQL as superuser
sudo -u postgres psql

# Create database
CREATE DATABASE court_data;

# Create user with password
CREATE USER court_user WITH PASSWORD 'your_secure_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE court_data TO court_user;

# Exit
\q
\`\`\`

### Step 3: Configure Environment

Copy `.env.example` to `.env.local` and update:
\`\`\`env
DATABASE_URL=postgresql://court_user:your_secure_password@localhost:5432/court_data

# Or use individual settings
DB_HOST=localhost
DB_PORT=5432
DB_NAME=court_data
DB_USER=court_user
DB_PASSWORD=your_secure_password
\`\`\`

### Step 4: Install Dependencies and Setup

\`\`\`bash
# Install dependencies
npm install

# Setup database tables
npm run db:setup

# Seed with sample data
npm run db:seed
\`\`\`

### Step 5: Start Application

\`\`\`bash
npm run dev
\`\`\`

## 🔧 Database Features

### Connection Pooling
- Maximum 20 concurrent connections
- Automatic connection management
- Connection timeout: 2 seconds
- Idle timeout: 30 seconds

### Transaction Support
- Full ACID compliance
- Automatic rollback on errors
- Batch operations for data integrity

### Error Handling
- Comprehensive error messages
- Automatic retry logic
- Graceful degradation

## 🚨 Troubleshooting

### Common Issues

**"Database connection refused":**
\`\`\`bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start if not running
sudo systemctl start postgresql
\`\`\`

**"Database does not exist":**
\`\`\`bash
# Connect as postgres user and create database
sudo -u postgres createdb court_data
\`\`\`

**"Permission denied":**
\`\`\`bash
# Check pg_hba.conf file
sudo nano /etc/postgresql/*/main/pg_hba.conf

# Ensure local connections are allowed
local   all             all                                     md5
\`\`\`

### Test Database Connection

\`\`\`bash
# Test connection with psql
psql -h localhost -U court_user -d court_data

# Or test with the setup script
npm run db:setup
\`\`\`

## 📊 Database Schema

### Tables Structure
\`\`\`sql
query_logs (main search log)
├── case_data (detailed case info)
  ├── parties (petitioners/respondents)
  ├── orders (court orders)
  ├── judgments (final decisions)
  └── timeline_events (case history)
\`\`\`

### Sample Queries
\`\`\`sql
-- Get all cases with their order count
SELECT ql.*, COUNT(o.id) as order_count 
FROM query_logs ql 
LEFT JOIN case_data cd ON ql.id = cd.query_id 
LEFT JOIN orders o ON cd.id = o.case_data_id 
GROUP BY ql.id;

-- Search cases by party name
SELECT DISTINCT ql.* 
FROM query_logs ql 
JOIN case_data cd ON ql.id = cd.query_id 
JOIN parties p ON cd.id = p.case_data_id 
WHERE p.name ILIKE '%search_term%';
\`\`\`

This completes the PostgreSQL integration for your Court Data Fetcher application!
