import React, { useState, useEffect } from 'react'
import MainContent from '../components/layout/MainContent'
import Card from '../components/common/Card'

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
    return (
      <MainContent>
        <div className="loading-container">
          <div className="loading-spinner" aria-label="Loading health status" />
        </div>
      </MainContent>
    )
  }

  if (error) {
    return (
      <MainContent>
        <div className="page-header">
          <h1>Health Check Failed</h1>
          <p>Error: {error}</p>
        </div>
      </MainContent>
    )
  }

  return (
    <MainContent>
      <div className="page-header">
        <h1>ToDoLo Health Check</h1>
      </div>
      {health && (
        <Card title="System Status">
          <div className="health-status">
            <div className="health-status-item">
              <strong>Status:</strong> <span className={`status-${health.status.toLowerCase()}`}>{health.status}</span>
            </div>
            <div className="health-status-item">
              <strong>Service:</strong> {health.service}
            </div>
            <div className="health-status-item">
              <strong>Version:</strong> {health.version}
            </div>
            <div className="health-status-item">
              <strong>Environment:</strong> {health.environment}
            </div>
            <div className="health-status-item">
              <strong>Uptime:</strong> {Math.round(health.uptime)} seconds
            </div>
            <div className="health-status-item">
              <strong>Timestamp:</strong> {new Date(health.timestamp).toLocaleString()}
            </div>
          </div>
        </Card>
      )}
    </MainContent>
  )
}

export default HealthCheck
