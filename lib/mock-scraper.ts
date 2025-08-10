// Enhanced mock scraper that generates consistent data based on input parameters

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

export class CourtDataFetcher {
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  async searchCase(caseType: string, caseNumber: string, filingYear: string): Promise<ScrapedCaseData | null> {
    try {
      console.log(`🔍 Searching for case: ${caseType} ${caseNumber}/${filingYear}`)

      // Simulate network delay
      await this.delay(1500)

      // Generate consistent data based on input parameters
      return this.generateCaseData(caseType, caseNumber, filingYear)
    } catch (error) {
      console.error("❌ Search error:", error)
      throw error
    }
  }

  private generateCaseData(caseType: string, caseNumber: string, filingYear: string): ScrapedCaseData | null {
    // Create a seed based on case details for consistent data generation
    const seed = this.createSeed(caseType, caseNumber, filingYear)

    // Simulate cases not found for specific numbers
    if (caseNumber === "999" || caseNumber === "404" || caseNumber === "000") {
      console.log(`❌ Case not found: ${caseNumber}`)
      return null
    }

    const caseTypeMap: { [key: string]: string } = {
      civil: "Civil",
      criminal: "Criminal",
      writ: "Writ Petition",
      appeal: "Appeal",
      revision: "Revision",
    }

    // Generate consistent data based on seed
    const isActive = seed % 3 !== 0 // 2/3 cases are active
    const hasJudgment = seed % 4 === 0 // 1/4 cases have judgments

    const caseData: ScrapedCaseData = {
      title: `${caseTypeMap[caseType] || "Civil"} Case No. ${caseNumber}/${filingYear}`,
      caseNumber: `${caseNumber}/${filingYear}`,
      status: isActive ? "Active" : "Disposed",
      filingDate: this.generateConsistentDate(seed, filingYear, "filing"),
      nextHearing: isActive ? this.generateConsistentDate(seed, "2025", "hearing") : null,
      judge: this.getConsistentJudge(seed),
      parties: this.generateConsistentParties(seed, caseType),
      orders: this.generateConsistentOrders(seed, caseNumber, filingYear),
      judgments: hasJudgment ? this.generateConsistentJudgments(seed, caseNumber, filingYear) : [],
      timeline: this.generateConsistentTimeline(seed, filingYear, isActive),
      courtDetails: {
        court: "Delhi High Court",
        bench: seed % 2 === 0 ? "Single Bench" : "Division Bench",
        category: caseTypeMap[caseType] || "Civil",
      },
    }

    console.log(`✅ Generated case data for: ${caseData.title}`)
    console.log(
      `📊 Orders: ${caseData.orders.length}, Judgments: ${caseData.judgments.length}, Timeline: ${caseData.timeline.length}`,
    )

    return caseData
  }

  private createSeed(caseType: string, caseNumber: string, filingYear: string): number {
    // Create a consistent seed based on input parameters
    let seed = 0
    const str = `${caseType}${caseNumber}${filingYear}`
    for (let i = 0; i < str.length; i++) {
      seed = ((seed << 5) - seed + str.charCodeAt(i)) & 0xffffffff
    }
    return Math.abs(seed)
  }

  private getConsistentJudge(seed: number): string {
    const judges = [
      "Hon'ble Justice A.K. Sharma",
      "Hon'ble Justice Priya Mehta",
      "Hon'ble Justice R.K. Singh",
      "Hon'ble Justice S. Gupta",
      "Hon'ble Justice M. Verma",
      "Hon'ble Justice N. Patel",
      "Hon'ble Justice K. Jain",
      "Hon'ble Justice L. Agarwal",
    ]
    return judges[seed % judges.length]
  }

  private generateConsistentParties(seed: number, caseType: string): { petitioners: string[]; respondents: string[] } {
    const petitionerNames = [
      "Rajesh Kumar",
      "ABC Corporation Ltd.",
      "Priya Sharma",
      "XYZ Industries Pvt. Ltd.",
      "Amit Singh",
      "Delhi Metro Rail Corporation",
      "Citizens Welfare Association",
      "Traders Association Delhi",
    ]

    const respondentNames = [
      "State of Delhi",
      "Union of India",
      "Municipal Corporation of Delhi",
      "Delhi Development Authority",
      "Commissioner of Police",
      "Registrar General",
      "Delhi Transport Corporation",
      "New Delhi Municipal Council",
    ]

    // Generate consistent parties based on seed
    const numPetitioners = (seed % 2) + 1 // 1-2 petitioners
    const numRespondents = (seed % 3) + 1 // 1-3 respondents

    const petitioners = []
    const respondents = []

    for (let i = 0; i < numPetitioners; i++) {
      petitioners.push(petitionerNames[(seed + i) % petitionerNames.length])
    }

    for (let i = 0; i < numRespondents; i++) {
      respondents.push(respondentNames[(seed + i + 10) % respondentNames.length])
    }

    return { petitioners, respondents }
  }

  private generateConsistentOrders(
    seed: number,
    caseNumber: string,
    filingYear: string,
  ): Array<{
    title: string
    date: string
    type: string
    description?: string
    pdfUrl?: string
  }> {
    const orderTypes = [
      { title: "Interim Order", type: "Interim Order", desc: "Court granted interim relief pending final hearing." },
      { title: "Notice to Respondents", type: "Notice", desc: "Notice issued to file reply within 4 weeks." },
      { title: "Stay Application", type: "Application", desc: "Application for stay of proceedings filed." },
      { title: "Evidence Recording Order", type: "Order", desc: "Parties directed to file evidence and documents." },
      { title: "Adjournment Order", type: "Order", desc: "Matter adjourned to next date for hearing." },
      { title: "Compliance Report", type: "Report", desc: "Respondents filed compliance report as directed." },
    ]

    const numOrders = (seed % 4) + 2 // 2-5 orders
    const orders = []

    for (let i = 0; i < numOrders; i++) {
      const orderIndex = (seed + i) % orderTypes.length
      const order = orderTypes[orderIndex]
      const date = this.generateConsistentDate(seed + i, filingYear, "order")

      orders.push({
        title: order.title,
        date: date,
        type: order.type,
        description: order.desc,
        pdfUrl: `/documents/order-${caseNumber}-${i + 1}.pdf`,
      })
    }

    // Sort by date (newest first)
    return orders.sort((a, b) => {
      const dateA = new Date(a.date.split("-").reverse().join("-"))
      const dateB = new Date(b.date.split("-").reverse().join("-"))
      return dateB.getTime() - dateA.getTime()
    })
  }

  private generateConsistentJudgments(
    seed: number,
    caseNumber: string,
    filingYear: string,
  ): Array<{
    title: string
    date: string
    judge: string
    summary?: string
    pdfUrl?: string
  }> {
    const judgmentTypes = [
      {
        title: "Final Judgment",
        summary:
          "The court ruled in favor of the petitioner and granted the relief sought. The respondents are directed to comply within 30 days.",
      },
      {
        title: "Interim Judgment",
        summary: "Court granted partial relief and directed parties to maintain status quo pending final hearing.",
      },
      {
        title: "Dismissal Order",
        summary: "The petition was dismissed for lack of merit. No costs awarded to either party.",
      },
    ]

    const judgmentIndex = seed % judgmentTypes.length
    const judgment = judgmentTypes[judgmentIndex]

    return [
      {
        title: judgment.title,
        date: this.generateConsistentDate(seed, filingYear, "judgment"),
        judge: this.getConsistentJudge(seed),
        summary: judgment.summary,
        pdfUrl: `/documents/judgment-${caseNumber}.pdf`,
      },
    ]
  }

  private generateConsistentTimeline(
    seed: number,
    filingYear: string,
    isActive: boolean,
  ): Array<{
    event: string
    date: string
    description?: string
  }> {
    const events = [
      { event: "Case Filed", desc: "Original petition filed with all necessary documents." },
      { event: "First Hearing", desc: "Matter taken up for preliminary hearing." },
      { event: "Notice Issued", desc: "Notice issued to all respondents." },
      { event: "Reply Filed", desc: "Respondents filed their written statement." },
      { event: "Evidence Recording", desc: "Parties directed to file evidence and documents." },
      { event: "Arguments Heard", desc: "Final arguments heard from both sides." },
    ]

    if (!isActive) {
      events.push({ event: "Judgment Pronounced", desc: "Final judgment delivered in open court." })
    } else {
      events.push({ event: "Next Hearing Scheduled", desc: "Matter posted for next hearing." })
    }

    return events.map((event, index) => ({
      event: event.event,
      date: this.generateConsistentDate(seed + index, filingYear, "timeline", index),
      description: event.desc,
    }))
  }

  private generateConsistentDate(seed: number, year: string, type: string, offset = 0): string {
    const currentYear = Number.parseInt(year)

    // Different date ranges based on type
    let month: number
    let day: number

    switch (type) {
      case "filing":
        month = ((seed + offset) % 12) + 1
        day = ((seed + offset) % 28) + 1
        break
      case "hearing":
        // Future dates for hearings
        month = ((seed + offset) % 6) + 7 // July to December
        day = ((seed + offset) % 28) + 1
        break
      case "judgment":
        // Later in the year for judgments
        month = ((seed + offset) % 6) + 7 // July to December
        day = ((seed + offset) % 28) + 1
        break
      case "order":
        // Spread throughout the year
        month = ((seed + offset) % 12) + 1
        day = ((seed + offset) % 28) + 1
        break
      case "timeline":
        // Progressive dates throughout the year
        month = Math.min(((seed + offset * 2) % 12) + 1, 12)
        day = ((seed + offset) % 28) + 1
        break
      default:
        month = ((seed + offset) % 12) + 1
        day = ((seed + offset) % 28) + 1
    }

    return `${String(day).padStart(2, "0")}-${String(month).padStart(2, "0")}-${currentYear}`
  }
}

// Singleton instance
let fetcherInstance: CourtDataFetcher | null = null

export async function getCourtDataFetcher(): Promise<CourtDataFetcher> {
  if (!fetcherInstance) {
    fetcherInstance = new CourtDataFetcher()
  }
  return fetcherInstance
}
