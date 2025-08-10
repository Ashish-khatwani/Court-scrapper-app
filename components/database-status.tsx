"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Database, Wifi, WifiOff, RefreshCw, AlertCircle } from "lucide-react"
import { getDatabaseStats } from "@/app/actions"

export function DatabaseStatus() {
  const [status, setStatus] = useState<{
    type: string
    healthy: boolean
    details?: any
    loading?: boolean
  } | null>(null)

  const checkStatus = async () => {
    setStatus((prev) => ({ ...prev, loading: true }))

    try {
      const result = await getDatabaseStats()

      if (result.success) {
        setStatus({
          type: result.data.type,
          healthy: result.data.status === "healthy",
          details: result.data.details,
          loading: false,
        })
      } else {
        setStatus({
          type: "unknown",
          healthy: false,
          details: { error: result.error },
          loading: false,
        })
      }
    } catch (error) {
      setStatus({
        type: "unknown",
        healthy: false,
        details: { error: "Failed to check status" },
        loading: false,
      })
    }
  }

  useEffect(() => {
    checkStatus()
  }, [])

  if (!status) return null

  const getStatusDisplay = () => {
    if (status.loading) {
      return (
        <>
          <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
          Checking...
        </>
      )
    }

    if (!status.healthy) {
      return (
        <>
          <WifiOff className="h-3 w-3 mr-1" />
          Offline
        </>
      )
    }

    if (status.type === "mock") {
      return (
        <>
          <AlertCircle className="h-3 w-3 mr-1" />
          Preview Mode ({status.details?.totalQueries || 0} queries)
        </>
      )
    }

    return (
      <>
        <Wifi className="h-3 w-3 mr-1" />
        PostgreSQL ({status.details?.totalQueries || 0} queries)
      </>
    )
  }

  const getVariant = () => {
    if (!status.healthy) return "destructive"
    if (status.type === "mock") return "secondary"
    return "default"
  }

  return (
    <div className="flex items-center space-x-2 text-sm">
      <Database className="h-4 w-4" />
      <span>Database:</span>
      <Badge variant={getVariant()} className="text-xs cursor-pointer" onClick={checkStatus}>
        {getStatusDisplay()}
      </Badge>
      {status.details?.error && <span className="text-xs text-red-600">{status.details.error}</span>}
      {status.type === "mock" && <span className="text-xs text-gray-500">(Will use PostgreSQL in production)</span>}
    </div>
  )
}
