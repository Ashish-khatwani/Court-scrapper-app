const { Client } = require("pg")
const { getDatabaseConfig } = require("./setup-database")

const sampleData = [
  {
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
        {
          title: "Notice to Respondents",
          date: "15-10-2024",
          type: "Notice",
          description: "Notice issued to file reply within 4 weeks.",
          pdfUrl: "/mock-notice-1.pdf",
        },
      ],
      judgments: [],
      timeline: [
        {
          event: "Case Filed",
          date: "15-03-2024",
          description: "Original petition filed with all necessary documents.",
        },
        {
          event: "First Hearing",
          date: "20-04-2024",
          description: "Matter taken up for preliminary hearing.",
        },
        {
          event: "Next Hearing Scheduled",
          date: "25-12-2024",
          description: "Matter posted for next hearing.",
        },
      ],
      courtDetails: {
        court: "Delhi High Court",
        bench: "Single Bench",
        category: "Civil",
      },
    }),
  },
  {
    case_type: "criminal",
    case_number: "456",
    filing_year: "2023",
    status: "success",
    response_data: JSON.stringify({
      title: "Criminal Case No. 456/2023",
      caseNumber: "456/2023",
      status: "Disposed",
      filingDate: "10-05-2023",
      nextHearing: null,
      judge: "Hon'ble Justice R.K. Singh",
      parties: {
        petitioners: ["State of Delhi"],
        respondents: ["Accused Person"],
      },
      orders: [
        {
          title: "Charge Sheet Filed",
          date: "15-06-2023",
          type: "Order",
          description: "Charge sheet filed against the accused.",
          pdfUrl: "/mock-charge-sheet.pdf",
        },
      ],
      judgments: [
        {
          title: "Final Judgment",
          date: "15-10-2023",
          judge: "Hon'ble Justice R.K. Singh",
          summary: "Accused found guilty and sentenced to 2 years imprisonment.",
          pdfUrl: "/mock-judgment-1.pdf",
        },
      ],
      timeline: [
        {
          event: "Case Filed",
          date: "10-05-2023",
          description: "Criminal case filed by the state.",
        },
        {
          event: "First Hearing",
          date: "20-06-2023",
          description: "Accused appeared before the court.",
        },
        {
          event: "Evidence Recording",
          date: "15-08-2023",
          description: "Prosecution evidence recorded.",
        },
        {
          event: "Judgment Pronounced",
          date: "15-10-2023",
          description: "Final judgment delivered.",
        },
      ],
      courtDetails: {
        court: "Delhi High Court",
        bench: "Single Bench",
        category: "Criminal",
      },
    }),
  },
  {
    case_type: "writ",
    case_number: "789",
    filing_year: "2024",
    status: "success",
    response_data: JSON.stringify({
      title: "Writ Petition No. 789/2024",
      caseNumber: "789/2024",
      status: "Active",
      filingDate: "01-08-2024",
      nextHearing: "10-01-2025",
      judge: "Hon'ble Justice S. Gupta",
      parties: {
        petitioners: ["Citizens Welfare Association"],
        respondents: ["Municipal Corporation of Delhi", "State of Delhi"],
      },
      orders: [
        {
          title: "Notice to Respondents",
          date: "15-08-2024",
          type: "Notice",
          description: "Notice issued to respondents to file counter affidavit.",
          pdfUrl: "/mock-notice-writ.pdf",
        },
        {
          title: "Interim Direction",
          date: "20-09-2024",
          type: "Interim Order",
          description: "Court directed respondents to maintain status quo.",
          pdfUrl: "/mock-interim-direction.pdf",
        },
      ],
      judgments: [],
      timeline: [
        {
          event: "Writ Petition Filed",
          date: "01-08-2024",
          description: "Writ petition filed challenging municipal action.",
        },
        {
          event: "Notice Issued",
          date: "15-08-2024",
          description: "Court issued notice to respondents.",
        },
        {
          event: "Interim Relief Granted",
          date: "20-09-2024",
          description: "Court granted interim relief to petitioners.",
        },
      ],
      courtDetails: {
        court: "Delhi High Court",
        bench: "Division Bench",
        category: "Writ Petition",
      },
    }),
  },
]

async function seedDatabase() {
  const config = getDatabaseConfig()
  const client = new Client(config)

  try {
    console.log("Connecting to PostgreSQL database...")
    await client.connect()
    console.log("Connected successfully!")

    // Clear existing data
    console.log("Clearing existing data...")
    await client.query(
      "TRUNCATE TABLE timeline_events, judgments, orders, parties, case_data, query_logs RESTART IDENTITY CASCADE",
    )

    console.log("Seeding sample data...")

    for (const data of sampleData) {
      // Insert query log
      const queryResult = await client.query(
        `INSERT INTO query_logs (case_type, case_number, filing_year, status, response_data, scrape_timestamp, created_at) 
         VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING id`,
        [data.case_type, data.case_number, data.filing_year, data.status, data.response_data],
      )

      const queryId = queryResult.rows[0].id
      const caseData = JSON.parse(data.response_data)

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

      // Insert parties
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

      // Insert orders
      for (const order of caseData.orders) {
        await client.query(
          `INSERT INTO orders (case_data_id, title, date, type, description, pdf_url, created_at) 
           VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
          [caseDataId, order.title, order.date, order.type, order.description || null, order.pdfUrl || null],
        )
      }

      // Insert judgments
      for (const judgment of caseData.judgments) {
        await client.query(
          `INSERT INTO judgments (case_data_id, title, date, judge, summary, pdf_url, created_at) 
           VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
          [
            caseDataId,
            judgment.title,
            judgment.date,
            judgment.judge,
            judgment.summary || null,
            judgment.pdfUrl || null,
          ],
        )
      }

      // Insert timeline events
      for (const event of caseData.timeline) {
        await client.query(
          `INSERT INTO timeline_events (case_data_id, event, date, description) VALUES ($1, $2, $3, $4)`,
          [caseDataId, event.event, event.date, event.description || null],
        )
      }

      console.log(`✅ Seeded case: ${data.case_type} ${data.case_number}/${data.filing_year}`)
    }

    // Verify seeding
    const countResult = await client.query("SELECT COUNT(*) FROM query_logs")
    console.log(`\n✅ Database seeded successfully!`)
    console.log(`📊 Total records in query_logs: ${countResult.rows[0].count}`)
  } catch (error) {
    console.error("❌ Database seeding failed:", error.message)
    process.exit(1)
  } finally {
    await client.end()
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase()
}

module.exports = { seedDatabase }
