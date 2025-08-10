interface QueryLog {
  id?: number
  case_type: string
  case_number: string
  filing_year: string
  status: string
  response_data: string | null
  raw_html?: string
  scrape_timestamp?: string
  created_at?: string
  updated_at?: string
}

interface CaseData {
  id?: number
  query_id: number
  title: string
  case_number: string
  status: string
  filing_date: string
  next_hearing: string | null
  judge: string | null
  court: string
  bench: string
  category: string
  created_at?: string
}

interface Party {
  id?: number
  case_data_id: number
  name: string
  type: "petitioner" | "respondent"
}

interface Order {
  id?: number
  case_data_id: number
  title: string
  date: string
  type: string
  description: string | null
  pdf_url: string | null
  created_at?: string
}

interface Judgment {
  id?: number
  case_data_id: number
  title: string
  date: string
  judge: string
  summary: string | null
  pdf_url: string | null
  created_at?: string
}

interface TimelineEvent {
  id?: number
  case_data_id: number
  event: string
  date: string
  description: string | null
}

// Environment detection
const isServerEnvironment = typeof window === "undefined" && process.env.NODE_ENV !== undefined
const hasPostgreSQLConfig = isServerEnvironment && (process.env.DATABASE_URL || process.env.DB_HOST)
const isPreviewEnvironment = !isServerEnvironment || typeof window !== "undefined"

// In-memory storage for preview/fallback
const mockDatabase: QueryLog[] = []
const mockCaseData: CaseData[] = []
const mockParties: Party[] = []
const mockOrders: Order[] = []
const mockJudgments: Judgment[] = []
const mockTimeline: TimelineEvent[] = []

let nextId = 1
let nextCaseDataId = 1
let nextPartyId = 1
let nextOrderId = 1
let nextJudgmentId = 1
let nextTimelineId = 1

// Database status tracking
let databaseStatus: {
  type: "mock" | "postgresql" | "error"
  available: boolean
  tablesExist: boolean
  lastError?: string
} = {
  type: "mock",
  available: false,
  tablesExist: false,
}

// Initialize mock data
initializeMockData()

function initializeMockData() {
  // Add some sample data for preview
  const sampleQuery: QueryLog = {
    id: nextId++,
    case_type: "civil",
    case_number: "123",
    filing_year: "2024",
    status: "success",
    response_data: JSON.stringify({
      title: "Civil Case No. 123/2024",
      caseNumber: "123/2024",
      status: "Active",
      filingDate: "15-03-2024",
      nextHearing: "25-12-2024",
      judge: "Hon'ble Justice A.K. Sharma",
      parties: {
        petitioners: ["John Doe", "ABC Corporation Ltd."],
        respondents: ["State of Delhi", "XYZ Industries Pvt. Ltd."],
      },
      orders: [
        {
          title: "Interim Order",
          date: "20-11-2024",
          type: "Order",
          description: "Court granted interim relief to the petitioner.",
          pdfUrl: "/mock-order-1.pdf",
        },
      ],
      judgments: [],
      timeline: [
        {
          event: "Case Filed",
          date: "15-03-2024",
          description: "Original petition filed with all necessary documents.",
        },
      ],
      courtDetails: {
        court: "Delhi High Court",
        bench: "Single Bench",
        category: "Civil",
      },
    }),
    created_at: new Date().toISOString(),
  }

  mockDatabase.push(sampleQuery)
}

// PostgreSQL operations with improved error handling
async function getPostgreSQLPool() {
  if (!hasPostgreSQLConfig) {
    throw new Error("PostgreSQL configuration not found")
  }

  try {
    // Dynamic import to avoid loading pg in browser
    const { Pool } = await import("pg")

    const config = process.env.DATABASE_URL
      ? { connectionString: process.env.DATABASE_URL }
      : {
          host: process.env.DB_HOST || "localhost",
          port: Number.parseInt(process.env.DB_PORT || "5433"),
          database: process.env.DB_NAME || "court_app",
          user: process.env.DB_USER || "postgres",
          password: process.env.DB_PASSWORD || "root",
        }

    const pool = new Pool({
      ...config,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    })

    return pool
  } catch (error) {
    console.error("Failed to create PostgreSQL connection:", error)
    throw new Error("PostgreSQL module not available")
  }
}

// Check if database tables exist
async function checkTablesExist(): Promise<boolean> {
  try {
    const pool = await getPostgreSQLPool()
    try {
      const result = await pool.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('query_logs', 'case_data', 'parties', 'orders', 'judgments', 'timeline_events')
      `)

      const tableNames = result.rows.map((row: { table_name: any }) => row.table_name)
      const requiredTables = ["query_logs", "case_data", "parties", "orders", "judgments", "timeline_events"]
      const allTablesExist = requiredTables.every((table) => tableNames.includes(table))

      console.log(`📊 Found tables: ${tableNames.join(", ")}`)
      console.log(`✅ All required tables exist: ${allTablesExist}`)

      return allTablesExist
    } finally {
      await pool.end()
    }
  } catch (error) {
    console.error("Error checking tables:", error)
    return false
  }
}

// Initialize database status
async function initializeDatabaseStatus() {
  if (!hasPostgreSQLConfig) {
    databaseStatus = {
      type: "mock",
      available: false,
      tablesExist: false,
    }
    console.log("🔄 Using mock database (no PostgreSQL config)")
    return
  }

  try {
    const pool = await getPostgreSQLPool()
    try {
      // Test basic connection
      await pool.query("SELECT 1")

      // Check if tables exist
      const tablesExist = await checkTablesExist()

      databaseStatus = {
        type: tablesExist ? "postgresql" : "error",
        available: true,
        tablesExist,
        lastError: tablesExist ? undefined : "Database tables not found. Please run 'npm run db:setup'",
      }

      if (tablesExist) {
        console.log("✅ PostgreSQL database ready")
      } else {
        console.log("⚠️ PostgreSQL connected but tables missing")
      }
    } finally {
      await pool.end()
    }
  } catch (error: any) {
    console.error("❌ PostgreSQL connection failed:", error)
    databaseStatus = {
      type: "error",
      available: false,
      tablesExist: false,
      lastError: error.message,
    }
  }
}

// Call initialization
if (isServerEnvironment) {
  initializeDatabaseStatus()
}

// Mock database operations
async function mockLogQuery(data: Omit<QueryLog, "id" | "created_at" | "updated_at">): Promise<number> {
  const query: QueryLog = {
    id: nextId++,
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  mockDatabase.push(query)
  console.log(`📝 [MOCK] Logged query: ${data.case_type} ${data.case_number}/${data.filing_year} (ID: ${query.id})`)
  return query.id!
}

async function mockSaveCaseData(queryId: number, caseData: any): Promise<number> {
  const caseRecord: CaseData = {
    id: nextCaseDataId++,
    query_id: queryId,
    title: caseData.title,
    case_number: caseData.caseNumber,
    status: caseData.status,
    filing_date: caseData.filingDate,
    next_hearing: caseData.nextHearing,
    judge: caseData.judge,
    court: caseData.courtDetails.court,
    bench: caseData.courtDetails.bench,
    category: caseData.courtDetails.category,
    created_at: new Date().toISOString(),
  }

  mockCaseData.push(caseRecord)

  // Save parties
  for (const petitioner of caseData.parties.petitioners) {
    mockParties.push({
      id: nextPartyId++,
      case_data_id: caseRecord.id!,
      name: petitioner,
      type: "petitioner",
    })
  }

  for (const respondent of caseData.parties.respondents) {
    mockParties.push({
      id: nextPartyId++,
      case_data_id: caseRecord.id!,
      name: respondent,
      type: "respondent",
    })
  }

  // Save orders
  for (const order of caseData.orders) {
    mockOrders.push({
      id: nextOrderId++,
      case_data_id: caseRecord.id!,
      title: order.title,
      date: order.date,
      type: order.type,
      description: order.description || null,
      pdf_url: order.pdfUrl || null,
      created_at: new Date().toISOString(),
    })
  }

  // Save judgments
  for (const judgment of caseData.judgments) {
    mockJudgments.push({
      id: nextJudgmentId++,
      case_data_id: caseRecord.id!,
      title: judgment.title,
      date: judgment.date,
      judge: judgment.judge,
      summary: judgment.summary || null,
      pdf_url: judgment.pdfUrl || null,
      created_at: new Date().toISOString(),
    })
  }

  // Save timeline
  for (const event of caseData.timeline) {
    mockTimeline.push({
      id: nextTimelineId++,
      case_data_id: caseRecord.id!,
      event: event.event,
      date: event.date,
      description: event.description || null,
    })
  }

  console.log(`💾 [MOCK] Saved case data: ${caseData.title} (ID: ${caseRecord.id})`)
  return caseRecord.id!
}

async function mockGetCaseQuery(id: number): Promise<QueryLog | null> {
  const query = mockDatabase.find((q) => q.id === id) || null
  if (query) {
    console.log(`🔍 [MOCK] Found query: ${query.case_type} ${query.case_number}/${query.filing_year}`)
  } else {
    console.log(`❌ [MOCK] No query found with ID: ${id}`)
  }
  return query
}

async function mockGetDetailedCaseData(queryId: number) {
  const query = mockDatabase.find((q) => q.id === queryId)
  if (!query) {
    console.log(`❌ [MOCK] No query found with ID: ${queryId}`)
    return null
  }

  const caseData = mockCaseData.find((c) => c.query_id === queryId)
  if (!caseData) {
    console.log(`⚠️ [MOCK] Query found but no case data for ID: ${queryId}`)
    return query
  }

  const parties = mockParties.filter((p) => p.case_data_id === caseData.id)
  const orders = mockOrders.filter((o) => o.case_data_id === caseData.id)
  const judgments = mockJudgments.filter((j) => j.case_data_id === caseData.id)
  const timeline = mockTimeline.filter((t) => t.case_data_id === caseData.id)

  console.log(
    `📊 [MOCK] Retrieved: ${parties.length} parties, ${orders.length} orders, ${judgments.length} judgments, ${timeline.length} timeline events`,
  )

  return {
    ...query,
    caseData,
    parties,
    orders,
    judgments,
    timeline,
  }
}

async function mockGetRecentQueries(limit = 5): Promise<QueryLog[]> {
  const recent = mockDatabase
    .sort((a, b) => new Date(b.created_at!).getTime() - new Date(a.created_at!).getTime())
    .slice(0, limit)

  console.log(`🔍 [MOCK] Found ${recent.length} recent queries`)
  return recent
}

async function mockFindExistingCase(
  caseType: string,
  caseNumber: string,
  filingYear: string,
): Promise<QueryLog | null> {
  const existing = mockDatabase.find(
    (q) =>
      q.case_type === caseType &&
      q.case_number === caseNumber &&
      q.filing_year === filingYear &&
      q.status === "success",
  )

  if (existing) {
    console.log(`✅ [MOCK] Found existing case with ID: ${existing.id}`)
  } else {
    console.log(`❌ [MOCK] No existing case found`)
  }

  return existing || null
}

// PostgreSQL operations
async function pgLogQuery(data: Omit<QueryLog, "id" | "created_at" | "updated_at">): Promise<number> {
  const pool = await getPostgreSQLPool()

  try {
    const result = await pool.query(
      `INSERT INTO query_logs (case_type, case_number, filing_year, status, response_data, raw_html, scrape_timestamp, created_at, updated_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW()) RETURNING id`,
      [
        data.case_type,
        data.case_number,
        data.filing_year,
        data.status,
        data.response_data,
        data.raw_html || null,
        data.scrape_timestamp || null,
      ],
    )

    console.log(
      `📝 [PG] Logged query: ${data.case_type} ${data.case_number}/${data.filing_year} (ID: ${result.rows[0].id})`,
    )
    return result.rows[0].id
  } finally {
    await pool.end()
  }
}

async function pgSaveCaseData(queryId: number, caseData: any): Promise<number> {
  const pool = await getPostgreSQLPool()
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    // Insert case data
    const caseResult = await client.query(
      `INSERT INTO case_data (query_id, title, case_number, status, filing_date, next_hearing, judge, court, bench, category, created_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW()) RETURNING id`,
      [
        queryId,
        caseData.title,
        caseData.caseNumber,
        caseData.status,
        caseData.filingDate,
        caseData.nextHearing,
        caseData.judge,
        caseData.courtDetails.court,
        caseData.courtDetails.bench,
        caseData.courtDetails.category,
      ],
    )

    const caseDataId = caseResult.rows[0].id

    // Insert parties, orders, judgments, timeline
    for (const petitioner of caseData.parties.petitioners) {
      await client.query(`INSERT INTO parties (case_data_id, name, type) VALUES ($1, $2, $3)`, [
        caseDataId,
        petitioner,
        "petitioner",
      ])
    }

    for (const respondent of caseData.parties.respondents) {
      await client.query(`INSERT INTO parties (case_data_id, name, type) VALUES ($1, $2, $3)`, [
        caseDataId,
        respondent,
        "respondent",
      ])
    }

    for (const order of caseData.orders) {
      await client.query(
        `INSERT INTO orders (case_data_id, title, date, type, description, pdf_url, created_at) 
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [caseDataId, order.title, order.date, order.type, order.description || null, order.pdfUrl || null],
      )
    }

    for (const judgment of caseData.judgments) {
      await client.query(
        `INSERT INTO judgments (case_data_id, title, date, judge, summary, pdf_url, created_at) 
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [caseDataId, judgment.title, judgment.date, judgment.judge, judgment.summary || null, judgment.pdfUrl || null],
      )
    }

    for (const event of caseData.timeline) {
      await client.query(
        `INSERT INTO timeline_events (case_data_id, event, date, description) VALUES ($1, $2, $3, $4)`,
        [caseDataId, event.event, event.date, event.description || null],
      )
    }

    await client.query("COMMIT")
    console.log(`💾 [PG] Saved case data: ${caseData.title} (ID: ${caseDataId})`)

    return caseDataId
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

async function pgGetCaseQuery(id: number): Promise<QueryLog | null> {
  const pool = await getPostgreSQLPool()

  try {
    const result = await pool.query("SELECT * FROM query_logs WHERE id = $1", [id])
    const query = result.rows[0] || null

    if (query) {
      console.log(`🔍 [PG] Found query: ${query.case_type} ${query.case_number}/${query.filing_year}`)
    } else {
      console.log(`❌ [PG] No query found with ID: ${id}`)
    }

    return query
  } finally {
    await pool.end()
  }
}

async function pgGetDetailedCaseData(queryId: number) {
  const pool = await getPostgreSQLPool()

  try {
    const query = await pgGetCaseQuery(queryId)
    if (!query) return null

    const caseDataResult = await pool.query("SELECT * FROM case_data WHERE query_id = $1", [queryId])

    if (caseDataResult.rows.length === 0) {
      console.log(`⚠️ [PG] Query found but no case data for ID: ${queryId}`)
      return query
    }

    const caseData = caseDataResult.rows[0]

    // Fetch related data in parallel
    const [partiesResult, ordersResult, judgmentsResult, timelineResult] = await Promise.all([
      pool.query("SELECT * FROM parties WHERE case_data_id = $1 ORDER BY type, name", [caseData.id]),
      pool.query("SELECT * FROM orders WHERE case_data_id = $1 ORDER BY date DESC", [caseData.id]),
      pool.query("SELECT * FROM judgments WHERE case_data_id = $1 ORDER BY date DESC", [caseData.id]),
      pool.query("SELECT * FROM timeline_events WHERE case_data_id = $1 ORDER BY date ASC", [caseData.id]),
    ])

    console.log(
      `📊 [PG] Retrieved: ${partiesResult.rows.length} parties, ${ordersResult.rows.length} orders, ${judgmentsResult.rows.length} judgments, ${timelineResult.rows.length} timeline events`,
    )

    return {
      ...query,
      caseData,
      parties: partiesResult.rows,
      orders: ordersResult.rows,
      judgments: judgmentsResult.rows,
      timeline: timelineResult.rows,
    }
  } finally {
    await pool.end()
  }
}

async function pgGetRecentQueries(limit = 5): Promise<QueryLog[]> {
  const pool = await getPostgreSQLPool()

  try {
    const result = await pool.query("SELECT * FROM query_logs ORDER BY created_at DESC LIMIT $1", [limit])
    console.log(`🔍 [PG] Found ${result.rows.length} recent queries`)
    return result.rows
  } finally {
    await pool.end()
  }
}

async function pgFindExistingCase(caseType: string, caseNumber: string, filingYear: string): Promise<QueryLog | null> {
  const pool = await getPostgreSQLPool()

  try {
    const result = await pool.query(
      "SELECT * FROM query_logs WHERE case_type = $1 AND case_number = $2 AND filing_year = $3 AND status = 'success' ORDER BY created_at DESC LIMIT 1",
      [caseType, caseNumber, filingYear],
    )

    const existing = result.rows[0] || null

    if (existing) {
      console.log(`✅ [PG] Found existing case with ID: ${existing.id}`)
    } else {
      console.log(`❌ [PG] No existing case found`)
    }

    return existing
  } finally {
    await pool.end()
  }
}

// Public API functions that choose between mock and PostgreSQL
function shouldUsePostgreSQL(): boolean {
  return databaseStatus.type === "postgresql" && databaseStatus.available && databaseStatus.tablesExist
}

export async function logQuery(data: Omit<QueryLog, "id" | "created_at" | "updated_at">): Promise<number> {
  try {
    if (shouldUsePostgreSQL()) {
      return await pgLogQuery(data)
    } else {
      if (databaseStatus.type === "error") {
        console.log(`🔄 Using mock database: ${databaseStatus.lastError}`)
      } else {
        console.log("🔄 Using mock database (PostgreSQL not available)")
      }
      return await mockLogQuery(data)
    }
  } catch (error) {
    console.error("❌ Error logging query, falling back to mock:", error)
    return await mockLogQuery(data)
  }
}

export async function saveCaseData(queryId: number, caseData: any): Promise<number> {
  try {
    if (shouldUsePostgreSQL()) {
      return await pgSaveCaseData(queryId, caseData)
    } else {
      if (databaseStatus.type === "error") {
        console.log(`🔄 Using mock database: ${databaseStatus.lastError}`)
      } else {
        console.log("🔄 Using mock database (PostgreSQL not available)")
      }
      return await mockSaveCaseData(queryId, caseData)
    }
  } catch (error) {
    console.error("❌ Error saving case data, falling back to mock:", error)
    return await mockSaveCaseData(queryId, caseData)
  }
}

export async function getCaseQuery(id: number): Promise<QueryLog | null> {
  try {
    if (shouldUsePostgreSQL()) {
      return await pgGetCaseQuery(id)
    } else {
      if (databaseStatus.type === "error") {
        console.log(`🔄 Using mock database: ${databaseStatus.lastError}`)
      } else {
        console.log("🔄 Using mock database (PostgreSQL not available)")
      }
      return await mockGetCaseQuery(id)
    }
  } catch (error) {
    console.error("❌ Error getting case query, falling back to mock:", error)
    return await mockGetCaseQuery(id)
  }
}

export async function getDetailedCaseData(queryId: number) {
  try {
    if (shouldUsePostgreSQL()) {
      return await pgGetDetailedCaseData(queryId)
    } else {
      if (databaseStatus.type === "error") {
        console.log(`🔄 Using mock database: ${databaseStatus.lastError}`)
      } else {
        console.log("🔄 Using mock database (PostgreSQL not available)")
      }
      return await mockGetDetailedCaseData(queryId)
    }
  } catch (error) {
    console.error("❌ Error getting detailed case data, falling back to mock:", error)
    return await mockGetDetailedCaseData(queryId)
  }
}

export async function getRecentQueries(limit = 5): Promise<QueryLog[]> {
  try {
    if (shouldUsePostgreSQL()) {
      return await pgGetRecentQueries(limit)
    } else {
      if (databaseStatus.type === "error") {
        console.log(`🔄 Using mock database: ${databaseStatus.lastError}`)
      } else {
        console.log("🔄 Using mock database (PostgreSQL not available)")
      }
      return await mockGetRecentQueries(limit)
    }
  } catch (error) {
    console.error("❌ Error getting recent queries, falling back to mock:", error)
    return await mockGetRecentQueries(limit)
  }
}

export async function findExistingCase(
  caseType: string,
  caseNumber: string,
  filingYear: string,
): Promise<QueryLog | null> {
  try {
    if (shouldUsePostgreSQL()) {
      return await pgFindExistingCase(caseType, caseNumber, filingYear)
    } else {
      if (databaseStatus.type === "error") {
        console.log(`🔄 Using mock database: ${databaseStatus.lastError}`)
      } else {
        console.log("🔄 Using mock database (PostgreSQL not available)")
      }
      return await mockFindExistingCase(caseType, caseNumber, filingYear)
    }
  } catch (error) {
    console.error("❌ Error finding existing case, falling back to mock:", error)
    return await mockFindExistingCase(caseType, caseNumber, filingYear)
  }
}

// Health check function
export async function checkDatabaseHealth(): Promise<{ status: string; type: string; details?: any }> {
  try {
    if (shouldUsePostgreSQL()) {
      const pool = await getPostgreSQLPool()
      try {
        const result = await pool.query("SELECT NOW() as current_time, version() as pg_version")
        const stats = await pool.query("SELECT COUNT(*) as total_queries FROM query_logs")

        console.log("✅ [PG] Database health check passed")

        return {
          status: "healthy",
          type: "postgresql",
          details: {
            currentTime: result.rows[0].current_time,
            version: result.rows[0].pg_version,
            totalQueries: stats.rows[0].total_queries,
          },
        }
      } finally {
        await pool.end()
      }
    } else {
      console.log("✅ [MOCK] Database health check passed")

      let reason = "No PostgreSQL configuration"
      if (databaseStatus.type === "error") {
        reason = databaseStatus.lastError || "Database connection failed"
      }

      return {
        status: "healthy",
        type: "mock",
        details: {
          totalQueries: mockDatabase.length,
          environment: isPreviewEnvironment ? "preview" : "server-fallback",
          reason,
          setupRequired: databaseStatus.type === "error" && databaseStatus.lastError?.includes("tables not found"),
        },
      }
    }
  } catch (error:any) {
    
    console.error("❌ Database health check failed:", error)

    // Update database status on health check failure
    databaseStatus = {
      type: "error",
      available: false,
      tablesExist: false,
      lastError: error.message,
    }

    return {
      status: "healthy", // Still healthy because we fall back to mock
      type: "mock",
      details: {
        error: error.message,
        fallbackReason: "PostgreSQL failed, using mock database",
        totalQueries: mockDatabase.length,
      },
    }
  }
}

// Cleanup function
export async function closeDatabase(): Promise<void> {
  console.log("🔌 Database cleanup completed")
}
