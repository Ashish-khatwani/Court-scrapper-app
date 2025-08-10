import { getRecentQueries } from "@/lib/database"
import { Clock, FileText } from "lucide-react"
import Link from "next/link"

export async function RecentQueries() {
  const queries = await getRecentQueries()

  if (queries.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center mb-4">
          <Clock className="h-5 w-5 text-blue-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Recent Searches</h3>
        </div>
        <p className="text-sm text-gray-500">No recent searches yet</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center mb-4">
        <Clock className="h-5 w-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-gray-900">Recent Searches</h3>
      </div>
      <div className="space-y-3">
        {queries.map((query) => (
          <Link
            key={query.id}
            href={`/case/${query.id}`}
            className="block p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center text-sm font-medium text-gray-900">
                  <FileText className="h-4 w-4 mr-1" />
                  {query.case_type} #{query.case_number}
                </div>
                <p className="text-xs text-gray-500 mt-1">Filed: {query.filing_year}</p>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  query.status === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                {query.status}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
