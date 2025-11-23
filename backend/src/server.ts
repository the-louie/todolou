import app from './app.js';
import databaseConfig from './config/database.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Validate critical environment variables
const requiredEnvVars = ['JWT_SECRET', 'DATABASE_URL'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Error: Missing required environment variables:', missingEnvVars.join(', '));
  console.error('💡 Please set these environment variables before starting the server.');
  process.exit(1);
}

// Validate JWT_SECRET specifically
const jwtSecret = process.env.JWT_SECRET!;
if (jwtSecret.length < 32) {
  console.error('❌ Error: JWT_SECRET must be at least 32 characters long for security.');
  console.error('💡 Current length:', jwtSecret.length);
  console.error('💡 Please generate a secure random string of at least 32 characters.');
  process.exit(1);
}

// Validate JWT_SECRET can be used (early initialization test)
try {
  // Import token service to test initialization
  const { tokenService } = await import('./services/token.service.js');
  console.log('✅ JWT configuration validated successfully');
} catch (error) {
  console.error('❌ Error: Failed to initialize JWT service:', error);
  console.error('💡 Check your JWT_SECRET configuration.');
  process.exit(1);
}

// Initialize database and start server
async function startServer() {
  try {
    // Initialize database connection
    console.log('🔌 Initializing database connection...');
    await databaseConfig.initialize();

    // Start server
    const server = app.listen(PORT, () => {
      console.log('🚀 ToDoLo Backend Server Started');
      console.log(`📡 Server running on port ${PORT}`);
      console.log(`🌍 Environment: ${NODE_ENV}`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API docs: http://localhost:${PORT}`);
    });

    // Graceful shutdown handling
    const gracefulShutdown = (signal: string) => {
      console.log(`🛑 ${signal} received, shutting down gracefully...`);
      server.close(async () => {
        console.log('✅ Server closed successfully');
        await databaseConfig.close();
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    return server;

  } catch (error) {
    console.error('💥 Failed to start server:', error);
    await databaseConfig.close();
    process.exit(1);
  }
}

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

// Start the server
startServer().catch((error) => {
  console.error('💥 Failed to start server:', error);
  process.exit(1);
});