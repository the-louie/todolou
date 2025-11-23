// Test setup file
import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });

// Set test environment
process.env.NODE_ENV = 'test';

// Set required environment variables for tests if not already set
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-that-is-at-least-32-characters-long-for-testing-purposes';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test_db';