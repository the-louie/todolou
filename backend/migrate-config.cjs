require('dotenv').config();

module.exports = {
  // Database connection string
  connectionString: process.env.DATABASE_URL,

  // Migration directory
  dir: 'migrations',

  // Schema table name (default is 'pgmigrations')
  schemaTable: 'pgmigrations',

  // Migration file naming pattern
  migrationFileLanguage: 'sql',

  // Verbose logging
  verbose: true,

  // Check for missing migration files
  checkOrder: true,

  // Create SQL migrations by default
  'migration-file-language': 'sql',

  // Use timestamp format for migration filenames
  'migration-filename-format': 'timestamp',
};
