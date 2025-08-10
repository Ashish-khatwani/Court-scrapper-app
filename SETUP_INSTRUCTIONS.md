# PostgreSQL Setup Instructions

## 🚀 Quick Setup Guide

### Step 1: Install PostgreSQL

**Ubuntu/Debian:**
\`\`\`bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
\`\`\`

**macOS (Homebrew):**
\`\`\`bash
brew install postgresql
brew services start postgresql
\`\`\`

**Windows:**
Download from https://www.postgresql.org/download/windows/

### Step 2: Create Database and User

\`\`\`bash
# Connect as postgres superuser
sudo -u postgres psql

# Create database
CREATE DATABASE court_data_db;

# Create user with password
CREATE USER court_user WITH PASSWORD 'court_password_123';

# Grant all privileges
GRANT ALL PRIVILEGES ON DATABASE court_data_db TO court_user;

# Grant schema privileges
\c court_data_db
GRANT ALL ON SCHEMA public TO court_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO court_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO court_user;

# Exit
\q
\`\`\`

### Step 3: Configure Environment

Copy the sample environment file:
\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit `.env.local` with your database credentials:
\`\`\`env
DATABASE_URL=postgresql://court_user:court_password_123@localhost:5432/court_data_db
DEBUG_DB=true
\`\`\`

### Step 4: Install Dependencies and Setup

\`\`\`bash
# Install Node.js dependencies
npm install

# Setup database tables
npm run db:setup

# Seed with sample data (optional)
npm run db:seed
\`\`\`

### Step 5: Start Application

\`\`\`bash
npm run dev
\`\`\`

Visit http://localhost:3000 and test with these case numbers:
- **123** - Civil case with full details
- **456** - Criminal case with judgment
- **789** - Writ petition
- **999** - Case not found (error scenario)

## 🔧 Database Commands

\`\`\`bash
# Setup database schema
npm run db:setup

# Add sample data
npm run db:seed

# Reset database (clear all data)
npm run db:reset

# Check database directly
psql -h localhost -U court_user -d court_data_db
\`\`\`

## 🔍 Verify Setup

1. **Check database connection:**
   \`\`\`sql
   SELECT NOW(), version();
   \`\`\`

2. **Check tables:**
   \`\`\`sql
   \dt
   \`\`\`

3. **Check sample data:**
   \`\`\`sql
   SELECT COUNT(*) FROM query_logs;
   SELECT * FROM query_logs LIMIT 5;
   \`\`\`

## 🚨 Troubleshooting

**Connection refused:**
\`\`\`bash
sudo systemctl status postgresql
sudo systemctl start postgresql
\`\`\`

**Authentication failed:**
- Check username/password in .env.local
- Verify user exists: \`sudo -u postgres psql -c "\\du"\`

**Database doesn't exist:**
\`\`\`bash
sudo -u postgres createdb court_data_db
\`\`\`

**Permission denied:**
\`\`\`bash
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE court_data_db TO court_user;"
\`\`\`

## 📊 Features

✅ **Real PostgreSQL Integration**
- Connection pooling
- Transaction support
- Proper error handling

✅ **Consistent Data Generation**
- Same input = same output
- Proper case relationships
- Realistic court data

✅ **Database Caching**
- Checks for existing cases
- Avoids duplicate entries
- Fast retrieval

✅ **Comprehensive Logging**
- All operations logged
- Debug mode available
- Error tracking

The application now uses real PostgreSQL with proper data persistence!
\`\`\`
