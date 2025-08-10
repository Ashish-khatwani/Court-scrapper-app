const { Client } = require("pg")
const { getDatabaseConfig } = require("./setup-database")

async function resetDatabase() {
  const config = getDatabaseConfig()
  const client = new Client(config)

  try {
    console.log("🔄 Connecting to PostgreSQL database...")
    await client.connect()
    console.log("✅ Connected successfully!")

    console.log("🗑️  Clearing all data...")
    await client.query(
      "TRUNCATE TABLE timeline_events, judgments, orders, parties, case_data, query_logs RESTART IDENTITY CASCADE",
    )

    console.log("✅ Database reset completed!")
    console.log("📝 Run 'npm run db:seed' to add sample data")
  } catch (error) {
    console.error("❌ Database reset failed:", error.message)
    process.exit(1)
  } finally {
    await client.end()
  }
}

// Run if called directly
if (require.main === module) {
  resetDatabase()
}

module.exports = { resetDatabase }
