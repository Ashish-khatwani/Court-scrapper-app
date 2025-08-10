const { Client } = require("pg")

// Database configuration with fallbacks
const getDatabaseConfig = () => {
  if (process.env.DATABASE_URL) {
    return { connectionString: process.env.DATABASE_URL }
  }

  return {
    host: process.env.DB_HOST || "localhost",
    port: Number.parseInt(process.env.DB_PORT || "5433"),
    database: process.env.DB_NAME || "court_app",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "root",
  }
}

const createTables = async (client) => {
  const schema = `
    -- Drop existing tables if they exist (in correct order due to foreign keys)
    DROP TABLE IF EXISTS timeline_events CASCADE;
    DROP TABLE IF EXISTS judgments CASCADE;
    DROP TABLE IF EXISTS orders CASCADE;
    DROP TABLE IF EXISTS parties CASCADE;
    DROP TABLE IF EXISTS case_data CASCADE;
    DROP TABLE IF EXISTS query_logs CASCADE;

    -- Main query logs table
    CREATE TABLE query_logs (
      id SERIAL PRIMARY KEY,
      case_type VARCHAR(50) NOT NULL,
      case_number VARCHAR(100) NOT NULL,
      filing_year VARCHAR(4) NOT NULL,
      status VARCHAR(20) NOT NULL CHECK (status IN ('success', 'error')),
      response_data TEXT,
      raw_html TEXT,
      scrape_timestamp TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Detailed case data table
    CREATE TABLE case_data (
      id SERIAL PRIMARY KEY,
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
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (query_id) REFERENCES query_logs(id) ON DELETE CASCADE
    );

    -- Parties involved in the case
    CREATE TABLE parties (
      id SERIAL PRIMARY KEY,
      case_data_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      type VARCHAR(20) NOT NULL CHECK (type IN ('petitioner', 'respondent')),
      FOREIGN KEY (case_data_id) REFERENCES case_data(id) ON DELETE CASCADE
    );

    -- Orders and interim orders
    CREATE TABLE orders (
      id SERIAL PRIMARY KEY,
      case_data_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      date VARCHAR(20) NOT NULL,
      type VARCHAR(50) DEFAULT 'Order',
      description TEXT,
      pdf_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_data_id) REFERENCES case_data(id) ON DELETE CASCADE
    );

    -- Final judgments
    CREATE TABLE judgments (
      id SERIAL PRIMARY KEY,
      case_data_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      date VARCHAR(20) NOT NULL,
      judge TEXT,
      summary TEXT,
      pdf_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (case_data_id) REFERENCES case_data(id) ON DELETE CASCADE
    );

    -- Case timeline events
    CREATE TABLE timeline_events (
      id SERIAL PRIMARY KEY,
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

    -- Create a view for easy querying of complete case information
    CREATE OR REPLACE VIEW complete_case_view AS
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
  `

  await client.query(schema)
}

async function setupDatabase() {
  const config = getDatabaseConfig()
  const client = new Client(config)

  try {
    console.log("🔄 Connecting to PostgreSQL database...")
    console.log(`   Host: ${config.host || "from DATABASE_URL"}`)
    console.log(`   Database: ${config.database || "from DATABASE_URL"}`)
    console.log(`   User: ${config.user || "from DATABASE_URL"}`)

    await client.connect()
    console.log("✅ Connected successfully!")

    console.log("🔄 Creating database schema...")
    await createTables(client)
    console.log("✅ Database schema created successfully!")

    // Test the setup
    const result = await client.query("SELECT COUNT(*) FROM query_logs")
    console.log(`📊 Query logs table ready with ${result.rows[0].count} records`)

    console.log("🎉 Database setup completed successfully!")
    console.log("\n📝 Next steps:")
    console.log("   1. Run 'npm run db:seed' to add sample data")
    console.log("   2. Run 'npm run dev' to start the application")
  } catch (error) {
    console.error("❌ Database setup failed:", error.message)

    if (error.code === "ECONNREFUSED") {
      console.error("\n💡 Troubleshooting tips:")
      console.error("1. Make sure PostgreSQL is running:")
      console.error("   sudo systemctl start postgresql  # Linux")
      console.error("   brew services start postgresql  # macOS")
      console.error("2. Check your database connection settings in .env.local")
      console.error("3. Create the database if it doesn't exist:")
      console.error("   sudo -u postgres createdb court_data_db")
    } else if (error.code === "3D000") {
      console.error("\n💡 Database doesn't exist. Create it with:")
      console.error("   sudo -u postgres createdb court_data_db")
    } else if (error.code === "28P01") {
      console.error("\n💡 Authentication failed. Check your credentials in .env.local")
    }

    process.exit(1)
  } finally {
    await client.end()
  }
}

// Run if called directly
if (require.main === module) {
  setupDatabase()
}

module.exports = { setupDatabase, getDatabaseConfig }
