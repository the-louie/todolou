import React, { useState, useEffect } from 'react'

interface HealthStatus {
  status: string
  timestamp: string
  uptime: number
  environment: string
  version: string
  service: string
}

const HealthCheck: React.FC = () => {
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch('/api/health')
        if (!response.ok) {
          throw new Error(`Health check failed: ${response.status}`)
        }
        const data = await response.json()
        setHealth(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    checkHealth()
  }, [])

  if (loading) {
    return <div>Loading health status...</div>
  }

  if (error) {
    return (
      <div>
        <h2>Health Check Failed</h2>
        <p>Error: {error}</p>
      </div>
    )
  }

  return (
    <div>
      <h1>ToDoLo Health Check</h1>
      {health && (
        <div>
          <h2>Status: {health.status}</h2>
          <p><strong>Service:</strong> {health.service}</p>
          <p><strong>Version:</strong> {health.version}</p>
          <p><strong>Environment:</strong> {health.environment}</p>
          <p><strong>Uptime:</strong> {Math.round(health.uptime)} seconds</p>
          <p><strong>Timestamp:</strong> {new Date(health.timestamp).toLocaleString()}</p>
        </div>
      )}
    </div>
  )
}

export default HealthCheck
