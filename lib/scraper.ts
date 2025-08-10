import puppeteer from "puppeteer"
import type * as cheerio from "cheerio"

interface ScrapedCaseData {
  title: string
  caseNumber: string
  status: string
  filingDate: string
  nextHearing: string | null
  judge: string | null
  parties: {
    petitioners: string[]
    respondents: string[]
  }
  orders: Array<{
    title: string
    date: string
    type: string
    description?: string
    pdfUrl?: string
  }>
  judgments: Array<{
    title: string
    date: string
    judge: string
    summary?: string
    pdfUrl?: string
  }>
  timeline: Array<{
    event: string
    date: string
    description?: string
  }>
  courtDetails: {
    court: string
    bench: string
    category: string
  }
}

// Common user agents for rotation
const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15",
]

function getRandomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)]
}

export class DelhiHighCourtScraper {
  private browser: puppeteer.Browser | null = null
  private baseUrl = "https://delhihighcourt.nic.in"

  async initialize() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: "new",
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--no-first-run",
          "--no-zygote",
          "--disable-gpu",
        ],
      })
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close()
      this.browser = null
    }
  }

  private async delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  async searchCase(caseType: string, caseNumber: string, filingYear: string): Promise<ScrapedCaseData | null> {
    try {
      await this.initialize()
      const page = await this.browser!.newPage()

      // Set a random user agent
      await page.setUserAgent(getRandomUserAgent())

      // Set viewport
      await page.setViewport({ width: 1366, height: 768 })

      // For demo purposes, we'll simulate the scraping process
      // In production, you would navigate to the actual court website
      console.log(`Simulating search for case: ${caseType} ${caseNumber}/${filingYear}`)

      // Simulate network delay
      await this.delay(2000)

      // Generate mock data based on case number for demonstration
      const mockData = this.generateMockData(caseType, caseNumber, filingYear)

      await page.close()
      return mockData
    } catch (error) {
      console.error("Scraping error:", error)
      throw error
    }
  }

  private generateMockData(caseType: string, caseNumber: string, filingYear: string): ScrapedCaseData | null {
    // Simulate some cases not being found
    if (caseNumber === "999" || caseNumber === "404") {
      return null
    }

    return {
      title: `${caseType.toUpperCase()} CASE NO. ${caseNumber}/${filingYear}`,
      caseNumber: `${caseNumber}/${filingYear}`,
      status: Math.random() > 0.5 ? "Active" : "Disposed",
      filingDate: `15-03-${filingYear}`,
      nextHearing: Math.random() > 0.3 ? "25-12-2024" : null,
      judge: "Hon'ble Justice A.K. Sharma",
      parties: {
        petitioners: ["John Doe", "ABC Corporation Ltd."],
        respondents: ["State of Delhi", "XYZ Industries Pvt. Ltd."],
      },
      orders: [
        {
          title: "Interim Order",
          date: "20-11-2024",
          type: "Interim Order",
          description: "Court granted interim relief to the petitioner pending final hearing.",
          pdfUrl: "/mock-order-1.pdf",
        },
        {
          title: "Notice to Respondents",
          date: "15-10-2024",
          type: "Notice",
          description: "Notice issued to all respondents to file their reply within 4 weeks.",
          pdfUrl: "/mock-notice-1.pdf",
        },
        {
          title: "Application for Stay",
          date: "01-09-2024",
          type: "Application",
          description: "Application for stay of proceedings filed by respondent no. 2.",
        },
      ],
      judgments: [
        {
          title: "Final Judgment",
          date: "15-11-2024",
          judge: "Hon'ble Justice A.K. Sharma",
          summary:
            "The court ruled in favor of the petitioner and granted the relief sought. The respondents are directed to comply with the order within 30 days.",
          pdfUrl: "/mock-judgment-1.pdf",
        },
      ],
      timeline: [
        {
          event: "Case Filed",
          date: `15-03-${filingYear}`,
          description: "Original petition filed with all necessary documents.",
        },
        {
          event: "First Hearing",
          date: "20-04-2024",
          description: "Matter taken up for preliminary hearing.",
        },
        {
          event: "Evidence Recording",
          date: "15-08-2024",
          description: "Parties directed to file their evidence and documents.",
        },
        {
          event: "Final Arguments",
          date: "10-11-2024",
          description: "Final arguments heard from both sides.",
        },
        {
          event: "Judgment Reserved",
          date: "12-11-2024",
          description: "Court reserved judgment after hearing final arguments.",
        },
        {
          event: "Judgment Pronounced",
          date: "15-11-2024",
          description: "Final judgment delivered in open court.",
        },
      ],
      courtDetails: {
        court: "Delhi High Court",
        bench: "Single Bench",
        category: caseType.charAt(0).toUpperCase() + caseType.slice(1),
      },
    }
  }

  private mapCaseType(caseType: string): string {
    const mapping: { [key: string]: string } = {
      civil: "CS",
      criminal: "CRL",
      writ: "WP",
      appeal: "LPA",
      revision: "CRL.REV",
    }
    return mapping[caseType] || "CS"
  }

  private async extractCaseData($: cheerio.CheerioAPI, page: puppeteer.Page): Promise<ScrapedCaseData> {
    // This method would contain the actual scraping logic
    // For now, returning mock data structure
    return {
      title: "Mock Case Title",
      caseNumber: "123/2024",
      status: "Active",
      filingDate: "15-03-2024",
      nextHearing: "25-12-2024",
      judge: "Hon'ble Justice Mock",
      parties: {
        petitioners: ["Mock Petitioner"],
        respondents: ["Mock Respondent"],
      },
      orders: [],
      judgments: [],
      timeline: [],
      courtDetails: {
        court: "Delhi High Court",
        bench: "Single Bench",
        category: "Civil",
      },
    }
  }

  private extractDate($: cheerio.CheerioAPI, selectors: string[]): string {
    for (const selector of selectors) {
      const dateText = $(selector).first().text().trim()
      if (dateText && dateText !== "-" && dateText !== "N/A") {
        return this.formatDate(dateText)
      }
    }
    return "Not available"
  }

  private formatDate(dateStr: string): string {
    const cleanDate = dateStr.replace(/[^\d/\-.]/g, "").trim()
    if (cleanDate.match(/\d{2}[/\-.]\d{2}[/\-.]\d{4}/)) {
      return cleanDate
    }
    return dateStr
  }

  private extractParties($: cheerio.CheerioAPI): { petitioners: string[]; respondents: string[] } {
    const petitioners: string[] = []
    const respondents: string[] = []

    $(".petitioner, .plaintiff, .appellant").each((_, el) => {
      const name = $(el).text().trim()
      if (name) petitioners.push(name)
    })

    $(".respondent, .defendant, .appellee").each((_, el) => {
      const name = $(el).text().trim()
      if (name) respondents.push(name)
    })

    return { petitioners, respondents }
  }

  private async extractOrders(
    $: cheerio.CheerioAPI,
    page: puppeteer.Page,
  ): Promise<
    Array<{
      title: string
      date: string
      type: string
      description?: string
      pdfUrl?: string
    }>
  > {
    const orders: Array<{
      title: string
      date: string
      type: string
      description?: string
      pdfUrl?: string
    }> = []

    $(".orders-table tr, .order-item, .order-list li").each((_, el) => {
      const $el = $(el)
      const title = $el.find(".order-title, .title, td:first-child").text().trim()
      const date = $el.find(".order-date, .date, td:nth-child(2)").text().trim()
      const type = $el.find(".order-type, .type, td:nth-child(3)").text().trim() || "Order"
      const description = $el.find(".description, .summary").text().trim()

      const pdfLink = $el.find('a[href*=".pdf"], a[href*="download"]').attr("href")
      const pdfUrl = pdfLink ? (pdfLink.startsWith("http") ? pdfLink : `${this.baseUrl}${pdfLink}`) : undefined

      if (title && date) {
        orders.push({
          title,
          date: this.formatDate(date),
          type,
          description: description || undefined,
          pdfUrl,
        })
      }
    })

    return orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  private async extractJudgments(
    $: cheerio.CheerioAPI,
    page: puppeteer.Page,
  ): Promise<
    Array<{
      title: string
      date: string
      judge: string
      summary?: string
      pdfUrl?: string
    }>
  > {
    const judgments: Array<{
      title: string
      date: string
      judge: string
      summary?: string
      pdfUrl?: string
    }> = []

    $(".judgments-table tr, .judgment-item, .judgment-list li").each((_, el) => {
      const $el = $(el)
      const title = $el.find(".judgment-title, .title, td:first-child").text().trim()
      const date = $el.find(".judgment-date, .date, td:nth-child(2)").text().trim()
      const judge = $el.find(".judge, .authored-by, td:nth-child(3)").text().trim()
      const summary = $el.find(".summary, .abstract").text().trim()

      const pdfLink = $el.find('a[href*=".pdf"], a[href*="judgment"]').attr("href")
      const pdfUrl = pdfLink ? (pdfLink.startsWith("http") ? pdfLink : `${this.baseUrl}${pdfLink}`) : undefined

      if (title && date) {
        judgments.push({
          title,
          date: this.formatDate(date),
          judge: judge || "Not specified",
          summary: summary || undefined,
          pdfUrl,
        })
      }
    })

    return judgments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  private extractTimeline($: cheerio.CheerioAPI): Array<{
    event: string
    date: string
    description?: string
  }> {
    const timeline: Array<{
      event: string
      date: string
      description?: string
    }> = []

    $(".timeline-item, .history-item, .case-history tr").each((_, el) => {
      const $el = $(el)
      const event = $el.find(".event, .action, td:first-child").text().trim()
      const date = $el.find(".date, td:nth-child(2)").text().trim()
      const description = $el.find(".description, .details, td:nth-child(3)").text().trim()

      if (event && date) {
        timeline.push({
          event,
          date: this.formatDate(date),
          description: description || undefined,
        })
      }
    })

    return timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }
}

// Singleton instance
let scraperInstance: DelhiHighCourtScraper | null = null

export async function getScraper(): Promise<DelhiHighCourtScraper> {
  if (!scraperInstance) {
    scraperInstance = new DelhiHighCourtScraper()
  }
  return scraperInstance
}

export async function closeScraper() {
  if (scraperInstance) {
    await scraperInstance.close()
    scraperInstance = null
  }
}
