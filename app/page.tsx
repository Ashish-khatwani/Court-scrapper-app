import { SearchForm } from "@/components/search-form"
import { RecentQueries } from "@/components/recent-queries"
import { DatabaseStatus } from "@/components/database-status"
import { Scale, Gavel, FileText, Shield, Clock, Database } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-full mr-4">
              <Scale className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Court Data Fetcher</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Access comprehensive case information from Delhi High Court. Search by case details and get real-time case
            metadata, orders, and judgments.
          </p>

          {/* Database Status */}
          <div className="mt-4 flex justify-center">
            <DatabaseStatus />
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="flex items-center mb-3">
              <Database className="h-5 w-5 text-blue-600 mr-2" />
              <h3 className="font-semibold text-gray-900">Live Data</h3>
            </div>
            <p className="text-sm text-gray-600">Real-time case information directly from court records</p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="flex items-center mb-3">
              <Clock className="h-5 w-5 text-green-600 mr-2" />
              <h3 className="font-semibold text-gray-900">Complete Timeline</h3>
            </div>
            <p className="text-sm text-gray-600">Full case history with all orders and judgments</p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="flex items-center mb-3">
              <Shield className="h-5 w-5 text-purple-600 mr-2" />
              <h3 className="font-semibold text-gray-900">Secure & Reliable</h3>
            </div>
            <p className="text-sm text-gray-600">Secure data handling with comprehensive error management</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Search Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center mb-6">
                <Gavel className="h-6 w-6 text-blue-600 mr-3" />
                <h2 className="text-2xl font-semibold text-gray-900">Search Case Details</h2>
              </div>
              <SearchForm />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Info Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <FileText className="h-5 w-5 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Supported Courts</h3>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Delhi High Court</p>
                <p>• Civil & Criminal Cases</p>
                <p>• Writ Petitions & Appeals</p>
                <p>• Order & judgment downloads</p>
              </div>
            </div>

            {/* Recent Queries */}
            <RecentQueries />
          </div>
        </div>
      </div>
    </div>
  )
}
