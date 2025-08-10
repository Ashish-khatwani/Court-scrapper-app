"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Scale, Users, FileText, Download, AlertCircle, CheckCircle, Clock, Gavel, ExternalLink } from "lucide-react"

interface CaseQuery {
  id: number
  case_type: string
  case_number: string
  filing_year: string
  status: string
  response_data: string | null
  scrape_timestamp?: string
  created_at: string
  caseData?: any
  parties?: any[]
  orders?: any[]
  judgments?: any[]
  timeline?: any[]
}

interface CaseDetailsProps {
  query: CaseQuery
}

export function CaseDetails({ query }: CaseDetailsProps) {
  const responseData = query.response_data ? JSON.parse(query.response_data) : null

  if (query.status === "error" || !responseData) {
    return (
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center text-red-600">
              <AlertCircle className="mr-2 h-5 w-5" />
              Case Not Found
            </CardTitle>
            <Badge variant="destructive">Error</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">
              The case with number <strong>{query.case_number}</strong> filed in <strong>{query.filing_year}</strong>{" "}
              could not be found in the court records.
            </p>
            <p className="text-sm text-gray-500">Please verify the case details and try again.</p>
            {query.scrape_timestamp && (
              <p className="text-xs text-gray-400 mt-2">
                Last checked: {new Date(query.scrape_timestamp).toLocaleString()}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-white shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center text-2xl">
              <Scale className="mr-3 h-6 w-6 text-blue-600" />
              {responseData.title}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge variant="default" className="bg-green-100 text-green-800">
                <CheckCircle className="mr-1 h-3 w-3" />
                Live Data
              </Badge>
              <Badge variant="outline">{responseData.status}</Badge>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Case #{query.case_number}</span>
            <span>•</span>
            <span>{query.case_type.toUpperCase()}</span>
            <span>•</span>
            <span>Filed: {responseData.filingDate}</span>
            {query.scrape_timestamp && (
              <>
                <span>•</span>
                <span>Updated: {new Date(query.scrape_timestamp).toLocaleDateString()}</span>
              </>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Case Information */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5 text-blue-600" />
                Case Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Court</label>
                  <p className="text-gray-900 font-medium">{responseData.courtDetails?.court || "Delhi High Court"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Bench</label>
                  <p className="text-gray-900">{responseData.courtDetails?.bench || "Not specified"}</p>
                </div>
              </div>

              <Separator />

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Filing Date</label>
                  <p className="text-gray-900">{responseData.filingDate}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Next Hearing</label>
                  <p className="text-gray-900">{responseData.nextHearing || "Not scheduled"}</p>
                </div>
              </div>

              {responseData.judge && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Presiding Judge</label>
                  <p className="text-gray-900 font-medium">{responseData.judge}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Parties */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5 text-blue-600" />
                Parties Involved
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Petitioner(s)</h4>
                  <div className="space-y-1">
                    {responseData.parties.petitioners.map((party: string, index: number) => (
                      <p key={index} className="text-gray-700 p-2 bg-blue-50 rounded">
                        {party}
                      </p>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Respondent(s)</h4>
                  <div className="space-y-1">
                    {responseData.parties.respondents.map((party: string, index: number) => (
                      <p key={index} className="text-gray-700 p-2 bg-red-50 rounded">
                        {party}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Latest Judgments */}
          {responseData.judgments && responseData.judgments.length > 0 && (
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Gavel className="mr-2 h-5 w-5 text-blue-600" />
                  Latest Judgments ({responseData.judgments.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {responseData.judgments.map((judgment: any, index: number) => (
                    <div key={index} className="border rounded-lg p-4 bg-gradient-to-r from-purple-50 to-blue-50">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{judgment.title}</h4>
                        <Badge variant="outline" className="bg-purple-100 text-purple-800">
                          Judgment
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        <p>
                          <strong>Date:</strong> {judgment.date}
                        </p>
                        <p>
                          <strong>Judge:</strong> {judgment.judge}
                        </p>
                      </div>
                      {judgment.summary && <p className="text-sm text-gray-700 mb-3 italic">{judgment.summary}</p>}
                      <div className="flex space-x-2">
                        {judgment.pdfUrl && (
                          <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                            <Download className="mr-2 h-4 w-4" />
                            Download Judgment
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Orders & Actions */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5 text-blue-600" />
                Latest Orders & Actions ({responseData.orders?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {responseData.orders && responseData.orders.length > 0 ? (
                  responseData.orders.map((order: any, index: number) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{order.title}</h4>
                        <Badge variant="outline">{order.type}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Date:</strong> {order.date}
                      </p>
                      {order.description && <p className="text-sm text-gray-700 mb-3">{order.description}</p>}
                      <div className="flex space-x-2">
                        {order.pdfUrl && (
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <Download className="mr-2 h-4 w-4" />
                            Download PDF
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          View Order
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No orders available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Orders</span>
                <span className="text-sm font-medium">{responseData.orders?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Judgments</span>
                <span className="text-sm font-medium">{responseData.judgments?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Timeline Events</span>
                <span className="text-sm font-medium">{responseData.timeline?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Case Status</span>
                <Badge variant="outline" className="text-xs">
                  {responseData.status}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Timeline */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Clock className="mr-2 h-5 w-5" />
                Case Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {responseData.timeline && responseData.timeline.length > 0 ? (
                  responseData.timeline.slice(0, 5).map((event: any, index: number) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{event.event}</p>
                        <p className="text-xs text-gray-500">{event.date}</p>
                        {event.description && <p className="text-xs text-gray-600 mt-1">{event.description}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No timeline data available</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Data Source Info */}
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center mb-2">
                <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-900">Live Court Data</span>
              </div>
              <p className="text-xs text-green-800">Data scraped directly from Delhi High Court website</p>
              {query.scrape_timestamp && (
                <p className="text-xs text-green-700 mt-1">
                  Last updated: {new Date(query.scrape_timestamp).toLocaleString()}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
