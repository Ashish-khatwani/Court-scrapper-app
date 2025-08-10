"use server"

import { logQuery, saveCaseData, checkDatabaseHealth, findExistingCase } from "@/lib/database"
import { getCourtDataFetcher } from "@/lib/mock-scraper"

interface SearchParams {
  caseType: string
  caseNumber: string
  filingYear: string
}

export async function searchCase(params: SearchParams) {
  try {
    console.log(`🔍 Starting search for case: ${params.caseType} ${params.caseNumber}/${params.filingYear}`)

    // Check database health first
    const dbHealth = await checkDatabaseHealth()
    console.log(`🏥 Database status: ${dbHealth.status} (${dbHealth.type})`)

    if (dbHealth.status !== "healthy") {
      console.error("❌ Database is not healthy:", dbHealth.details)
      return {
        success: false,
        error: "Database connection failed. Please try again later.",
      }
    }

    // Check if case already exists in database
    const existingCase = await findExistingCase(params.caseType, params.caseNumber, params.filingYear)

    if (existingCase) {
      console.log(`✅ Found existing case in database with ID: ${existingCase.id}`)
      return {
        success: true,
        queryId: existingCase.id,
        databaseType: dbHealth.type,
        fromCache: true,
      }
    }

    // Get court data fetcher instance
    const fetcher = await getCourtDataFetcher()

    // Perform the search (this generates consistent mock data)
    const scrapedData = await fetcher.searchCase(params.caseType, params.caseNumber, params.filingYear)

    let status: string
    let responseData: string | null = null

    if (scrapedData) {
      status = "success"
      responseData = JSON.stringify(scrapedData)
      console.log(`✅ Successfully generated case data for ${params.caseNumber}`)
    } else {
      status = "error"
      console.log(`❌ Case not found: ${params.caseNumber}`)
    }

    // Log the query to database
    console.log(`💾 Saving query to database...`)
    const queryId = await logQuery({
      case_type: params.caseType,
      case_number: params.caseNumber,
      filing_year: params.filingYear,
      status,
      response_data: responseData,
      scrape_timestamp: new Date().toISOString(),
    })

    // If successful, save detailed case data
    if (scrapedData) {
      console.log(`💾 Saving detailed case data...`)
      await saveCaseData(queryId, scrapedData)
      console.log(`🎉 Case data saved successfully!`)
    }

    if (!scrapedData) {
      return {
        success: false,
        error: "Case not found in court records. Please verify the case details and try again.",
      }
    }

    return {
      success: true,
      queryId,
      databaseType: dbHealth.type,
      fromCache: false,
    }
  } catch (error: any) {
    console.error("❌ Search error:", error)

    // Handle specific database errors
    if (error.message?.includes("PostgreSQL module not available")) {
      console.log("🔄 PostgreSQL not available, using mock database")
      // The system will automatically fall back to mock database
    }

    // Try to log failed query (will use mock if PostgreSQL unavailable)
    try {
      await logQuery({
        case_type: params.caseType,
        case_number: params.caseNumber,
        filing_year: params.filingYear,
        status: "error",
        response_data: JSON.stringify({ error: error.message }),
        scrape_timestamp: new Date().toISOString(),
      })
    } catch (logError) {
      console.error("❌ Failed to log error:", logError)
    }

    return {
      success: false,
      error: "Failed to fetch case data. Please try again later.",
    }
  }
}

export async function getDatabaseStats() {
  try {
    const health = await checkDatabaseHealth()
    return {
      success: true,
      data: health,
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    }
  }
}
