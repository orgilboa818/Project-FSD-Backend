// Load .env.test so DB URI and JWT secrets are available in tests
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.test') });
