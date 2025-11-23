import { Pool, PoolConfig, PoolClient } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Database configuration and connection management for ToDoLo
 */
export class DatabaseConfig {
  private pool: Pool | null = null;
  private isShuttingDown = false;

  /**
   * Get database connection pool configuration
   */
  private getPoolConfig(): PoolConfig {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is required');
    }

    // Parse DATABASE_URL for connection parameters
    const url = new URL(databaseUrl);

    const config: PoolConfig = {
      host: url.hostname,
      port: parseInt(url.port) || 5432,
      database: url.pathname.substring(1), // Remove leading slash
      user: url.username,
      password: url.password,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    };

    // Override with individual environment variables if provided
    if (process.env.DB_HOST) config.host = process.env.DB_HOST;
    if (process.env.DB_PORT) config.port = parseInt(process.env.DB_PORT);
    if (process.env.DB_NAME) config.database = process.env.DB_NAME;
    if (process.env.DB_USER) config.user = process.env.DB_USER;
    if (process.env.DB_PASSWORD) config.password = process.env.DB_PASSWORD;

    // Pool configuration
    config.min = parseInt(process.env.DB_POOL_MIN || '2');
    config.max = parseInt(process.env.DB_POOL_MAX || '10');
    config.idleTimeoutMillis = parseInt(process.env.DB_IDLE_TIMEOUT || '30000');
    config.connectionTimeoutMillis = parseInt(process.env.DB_CONNECTION_TIMEOUT || '10000');

    return config;
  }

  /**
   * Initialize database connection pool
   */
  async initialize(): Promise<void> {
    if (this.pool) {
      console.log('Database pool already initialized');
      return;
    }

    try {
      const config = this.getPoolConfig();
      this.pool = new Pool(config);

      // Set up event handlers
      this.pool.on('connect', (client: PoolClient) => {
        console.log('New database client connected');
      });

      this.pool.on('error', (err: Error, client: PoolClient) => {
        console.error('Unexpected database pool error:', err);
        // Don't exit the process here, let the application handle it
      });

      this.pool.on('remove', (client: PoolClient) => {
        console.log('Database client removed from pool');
      });

      // Test the connection
      await this.testConnection();
      console.log('✅ Database connection pool initialized successfully');

    } catch (error) {
      console.error('❌ Failed to initialize database connection pool:', error);
      throw error;
    }
  }

  /**
   * Test database connectivity
   */
  async testConnection(): Promise<void> {
    if (!this.pool) {
      throw new Error('Database pool not initialized');
    }

    const client = await this.pool.connect();
    try {
      await client.query('SELECT 1');
      console.log('✅ Database connectivity test passed');
    } finally {
      client.release();
    }
  }

  /**
   * Get database connection pool
   */
  getPool(): Pool {
    if (!this.pool) {
      throw new Error('Database pool not initialized. Call initialize() first.');
    }
    return this.pool;
  }

  /**
   * Execute a query with automatic connection management
   */
  async query(text: string, params?: any[]): Promise<any> {
    const pool = this.getPool();
    const client = await pool.connect();

    try {
      const result = await client.query(text, params);
      return result;
    } finally {
      client.release();
    }
  }

  /**
   * Execute a transaction
   */
  async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const pool = this.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get connection pool statistics
   */
  getStats(): {
    totalCount: number;
    idleCount: number;
    waitingCount: number;
  } | null {
    if (!this.pool) return null;

    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount,
    };
  }

  /**
   * Gracefully close database connections
   */
  async close(): Promise<void> {
    if (this.isShuttingDown) return;

    this.isShuttingDown = true;
    console.log('🛑 Closing database connections...');

    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      console.log('✅ Database connections closed');
    }
  }

  /**
   * Check if database is ready for queries
   */
  async isReady(): Promise<boolean> {
    try {
      await this.testConnection();
      return true;
    } catch {
      return false;
    }
  }
}

// Singleton instance
export const databaseConfig = new DatabaseConfig();

// Graceful shutdown handling
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, closing database connections...');
  await databaseConfig.close();
});

process.on('SIGINT', async () => {
  console.log('🛑 SIGINT received, closing database connections...');
  await databaseConfig.close();
});

// Handle uncaught exceptions
process.on('uncaughtException', async (error) => {
  console.error('💥 Uncaught Exception:', error);
  await databaseConfig.close();
  process.exit(1);
});

process.on('unhandledRejection', async (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  await databaseConfig.close();
  process.exit(1);
});

export default databaseConfig;
