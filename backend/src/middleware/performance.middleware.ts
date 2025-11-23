/**
 * Performance Monitoring Middleware
 *
 * Tracks request timing, logs slow requests, and adds performance headers
 */

import { Request, Response, NextFunction } from 'express';

interface PerformanceMetrics {
  method: string;
  path: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  statusCode?: number;
  userId?: string;
}

declare global {
  namespace Express {
    interface Request {
      performanceMetrics?: PerformanceMetrics;
    }
  }
}

/**
 * Performance monitoring middleware
 * Tracks request timing and logs slow requests
 */
export const performanceMiddleware = (slowRequestThreshold: number = 500) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = process.hrtime.bigint();

    // Store performance metrics on the request object
    req.performanceMetrics = {
      method: req.method,
      path: req.originalUrl,
      startTime: Date.now(),
      userId: req.user?.id,
    };

    // Override res.end to capture end time
    const originalEnd = res.end;
    res.end = function (...args: any[]) {
      const endTime = process.hrtime.bigint();
      const durationMs = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

      if (req.performanceMetrics) {
        req.performanceMetrics.endTime = Date.now();
        req.performanceMetrics.duration = durationMs;
        req.performanceMetrics.statusCode = res.statusCode;

        // Add performance headers
        res.setHeader('X-Response-Time', `${durationMs.toFixed(2)}ms`);
        res.setHeader('X-Request-ID', req.requestId || 'unknown');

        // Log slow requests
        if (durationMs > slowRequestThreshold) {
          console.warn(
            `[PERFORMANCE] Slow request: ${req.method} ${req.originalUrl} - ${durationMs.toFixed(2)}ms`,
            {
              method: req.method,
              path: req.originalUrl,
              duration: durationMs,
              statusCode: res.statusCode,
              userId: req.user?.id,
              userAgent: req.get('User-Agent'),
              ip: req.ip,
              requestId: req.requestId,
            }
          );
        }
      }

      // Call original end method
      originalEnd.apply(this, args);
    };

    next();
  };
};

/**
 * Get current performance metrics for a request
 */
export const getPerformanceMetrics = (req: Request): PerformanceMetrics | null => {
  return req.performanceMetrics || null;
};

/**
 * Performance monitoring utility functions
 */
export class PerformanceMonitor {
  private static metrics: Map<
    string,
    {
      count: number;
      totalDuration: number;
      avgDuration: number;
      minDuration: number;
      maxDuration: number;
      statusCodes: Map<number, number>;
    }
  > = new Map();

  private static slowRequestsThreshold = 500;

  /**
   * Record a request's performance metrics
   */
  static recordRequest(metrics: PerformanceMetrics): void {
    const key = `${metrics.method} ${metrics.path}`;
    const existing = this.metrics.get(key) || {
      count: 0,
      totalDuration: 0,
      avgDuration: 0,
      minDuration: Number.MAX_VALUE,
      maxDuration: 0,
      statusCodes: new Map(),
    };

    existing.count++;
    existing.totalDuration += metrics.duration || 0;
    existing.avgDuration = existing.totalDuration / existing.count;
    existing.minDuration = Math.min(existing.minDuration, metrics.duration || 0);
    existing.maxDuration = Math.max(existing.maxDuration, metrics.duration || 0);

    if (metrics.statusCode) {
      const statusCount = existing.statusCodes.get(metrics.statusCode) || 0;
      existing.statusCodes.set(metrics.statusCode, statusCount + 1);
    }

    this.metrics.set(key, existing);
  }

  /**
   * Get performance summary for all endpoints
   */
  static getPerformanceSummary(): {
    endpoints: Array<{
      endpoint: string;
      count: number;
      avgDuration: number;
      minDuration: number;
      maxDuration: number;
      statusCodes: Record<number, number>;
    }>;
    totalRequests: number;
    avgResponseTime: number;
    slowRequestsCount: number;
  } {
    const endpoints = Array.from(this.metrics.entries()).map(([endpoint, data]) => ({
      endpoint,
      count: data.count,
      avgDuration: Math.round(data.avgDuration * 100) / 100,
      minDuration: Math.round(data.minDuration * 100) / 100,
      maxDuration: Math.round(data.maxDuration * 100) / 100,
      statusCodes: Object.fromEntries(data.statusCodes),
    }));

    const totalRequests = endpoints.reduce((sum, endpoint) => sum + endpoint.count, 0);
    const avgResponseTime =
      totalRequests > 0
        ? endpoints.reduce((sum, endpoint) => sum + endpoint.avgDuration * endpoint.count, 0) /
          totalRequests
        : 0;

    const slowRequestsCount = endpoints.reduce(
      (count, endpoint) => count + (endpoint.avgDuration > this.slowRequestsThreshold ? 1 : 0),
      0
    );

    return {
      endpoints: endpoints.sort((a, b) => b.count - a.count), // Sort by request count
      totalRequests,
      avgResponseTime: Math.round(avgResponseTime * 100) / 100,
      slowRequestsCount,
    };
  }

  /**
   * Get P95 response time (95th percentile)
   * Simplified implementation - in production, you'd use a proper percentile calculation
   */
  static getP95ResponseTime(): number {
    const allDurations: number[] = [];

    for (const [, data] of this.metrics) {
      // Simplified: just add average duration multiple times based on count
      // In production, you'd store individual request durations
      for (let i = 0; i < Math.min(data.count, 100); i++) {
        allDurations.push(data.avgDuration);
      }
    }

    if (allDurations.length === 0) return 0;

    allDurations.sort((a, b) => a - b);
    const p95Index = Math.floor(allDurations.length * 0.95);

    return Math.round(allDurations[p95Index] * 100) / 100;
  }

  /**
   * Reset all metrics (useful for testing or periodic cleanup)
   */
  static resetMetrics(): void {
    this.metrics.clear();
  }

  /**
   * Set slow request threshold
   */
  static setSlowRequestThreshold(threshold: number): void {
    this.slowRequestsThreshold = threshold;
  }
}

/**
 * Middleware to record performance metrics in the monitor
 */
export const metricsRecordingMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Wait for response to finish before recording
  res.on('finish', () => {
    if (req.performanceMetrics) {
      PerformanceMonitor.recordRequest(req.performanceMetrics);
    }
  });

  next();
};
