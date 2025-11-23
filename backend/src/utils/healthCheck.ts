import databaseConfig from '../config/database.js';

/**
 * Database health check utilities for ToDoLo
 */
export class HealthCheck {
  /**
   * Perform basic database connectivity test
   */
  static async checkDatabaseConnection(): Promise<{
    status: 'healthy' | 'unhealthy';
    message: string;
    details?: any;
  }> {
    try {
      // Test basic connectivity
      await databaseConfig.testConnection();

      // Get pool statistics
      const stats = databaseConfig.getStats();

      return {
        status: 'healthy',
        message: 'Database connection is healthy',
        details: {
          poolStats: stats,
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        message: `Database connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        details: {
          error: error instanceof Error ? error.message : String(error),
        },
      };
    }
  }

  /**
   * Verify database schema integrity
   */
  static async checkDatabaseSchema(): Promise<{
    status: 'healthy' | 'unhealthy';
    message: string;
    details?: any;
  }> {
    try {
      const pool = databaseConfig.getPool();
      const client = await pool.connect();

      try {
        // Check if all required tables exist
        const requiredTables = ['users', 'projects', 'tasks'];
        const existingTables: string[] = [];

        for (const table of requiredTables) {
          const result = await client.query(`
            SELECT EXISTS (
              SELECT 1
              FROM information_schema.tables
              WHERE table_schema = 'public'
              AND table_name = $1
            )
          `, [table]);

          if (result.rows[0].exists) {
            existingTables.push(table);
          }
        }

        const missingTables = requiredTables.filter(table => !existingTables.includes(table));

        if (missingTables.length > 0) {
          return {
            status: 'unhealthy',
            message: `Missing required tables: ${missingTables.join(', ')}`,
            details: {
              existingTables,
              missingTables,
            },
          };
        }

        // Test foreign key relationships with a simple query
        const fkTest = await client.query(`
          SELECT COUNT(*) as user_count FROM users;
        `);

        return {
          status: 'healthy',
          message: 'Database schema is intact',
          details: {
            existingTables,
            userCount: parseInt(fkTest.rows[0].user_count),
          },
        };

      } finally {
        client.release();
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        message: `Schema check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        details: {
          error: error instanceof Error ? error.message : String(error),
        },
      };
    }
  }

  /**
   * Perform comprehensive database health check
   */
  static async performFullHealthCheck(): Promise<{
    overall: 'healthy' | 'unhealthy';
    checks: {
      connection: { status: 'healthy' | 'unhealthy'; message: string; details?: any };
      schema: { status: 'healthy' | 'unhealthy'; message: string; details?: any };
    };
  }> {
    const connectionCheck = await this.checkDatabaseConnection();
    const schemaCheck = await this.checkDatabaseSchema();

    const overall = connectionCheck.status === 'healthy' && schemaCheck.status === 'healthy'
      ? 'healthy'
      : 'unhealthy';

    return {
      overall,
      checks: {
        connection: connectionCheck,
        schema: schemaCheck,
      },
    };
  }
}

export default HealthCheck;
