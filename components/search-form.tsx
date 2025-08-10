"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Search, Loader2, AlertCircle, Info } from "lucide-react"
import { searchCase } from "@/app/actions"

const caseTypes = [
  { value: "civil", label: "Civil Cases" },
  { value: "criminal", label: "Criminal Cases" },
  { value: "writ", label: "Writ Petitions" },
  { value: "appeal", label: "Appeals" },
  { value: "revision", label: "Revision Petitions" },
]

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 25 }, (_, i) => currentYear - i)

export function SearchForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    caseType: "",
    caseNumber: "",
    filingYear: "",
  })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.caseType || !formData.caseNumber || !formData.filingYear) {
      setError("Please fill in all required fields")
      return
    }

    // Validate case number format
    if (!/^\d+$/.test(formData.caseNumber.trim())) {
      setError("Case number should contain only numbers")
      return
    }

    setIsLoading(true)

    try {
      const result = await searchCase({
        caseType: formData.caseType,
        caseNumber: formData.caseNumber.trim(),
        filingYear: formData.filingYear,
      })

      if (result.success) {
        router.push(`/case/${result.queryId}`)
      } else {
        setError(result.error || "Failed to fetch case data")
      }
    } catch (error) {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center text-red-800">
              <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="caseType" className="text-sm font-medium text-gray-700">
            Case Type *
          </Label>
          <Select
            value={formData.caseType}
            onValueChange={(value) => setFormData((prev) => ({ ...prev, caseType: value }))}
          >
            <SelectTrigger className="h-11">
              <SelectValue placeholder="Select case type" />
            </SelectTrigger>
            <SelectContent>
              {caseTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="filingYear" className="text-sm font-medium text-gray-700">
            Filing Year *
          </Label>
          <Select
            value={formData.filingYear}
            onValueChange={(value) => setFormData((prev) => ({ ...prev, filingYear: value }))}
          >
            <SelectTrigger className="h-11">
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="caseNumber" className="text-sm font-medium text-gray-700">
          Case Number *
        </Label>
        <Input
          id="caseNumber"
          type="text"
          placeholder="Enter case number (e.g., 123, 456)"
          value={formData.caseNumber}
          onChange={(e) => setFormData((prev) => ({ ...prev, caseNumber: e.target.value }))}
          className="h-11"
        />
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-2">
            <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Search Tips:</p>
              <ul className="space-y-1 text-xs">
                <li>• Enter only the case number (e.g., 123, not 123/2024)</li>
                <li>• Try case numbers like 123, 456, 789 for demo data</li>
                <li>• Case numbers 999, 404, 000 will return "not found"</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button
        type="submit"
        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Searching Court Records...
          </>
        ) : (
          <>
            <Search className="mr-2 h-4 w-4" />
            Search Case
          </>
        )}
      </Button>
    </form>
  )
}
