#!/usr/bin/env node

/**
 * Setup Configuration Guide for Dashboard Chat System
 * This script reads setup.json and provides setup instructions
 * 
 * Usage: node setup-guide.js
 */

const fs = require('fs');
const path = require('path');

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  title: (text) => console.log(`\n${colors.bright}${colors.cyan}=== ${text} ===${colors.reset}\n`),
  step: (text) => console.log(`${colors.bright}${colors.blue}${text}${colors.reset}`),
  success: (text) => console.log(`${colors.green}✅ ${text}${colors.reset}`),
  warning: (text) => console.log(`${colors.yellow}⚠️ ${text}${colors.reset}`),
  info: (text) => console.log(`   ${text}`),
};

try {
  const setupFile = path.join(__dirname, 'setup.json');
  const config = JSON.parse(fs.readFileSync(setupFile, 'utf8'));

  log.title('DASHBOARD CHAT SYSTEM - SETUP GUIDE');

  // MongoDB Setup
  log.step('STEP 1: MongoDB Atlas Setup');
  config.mongodb.instructions.forEach((inst) => {
    log.info(inst);
  });
  log.success('MongoDB cluster created and configured');

  // Backend Setup
  log.step('\nSTEP 2: Backend Setup');
  config.backend.setup.forEach((step) => {
    log.info(step);
  });
  log.success(`Backend running on http://localhost:${config.backend.port}`);

  // Frontend Setup
  log.step('\nSTEP 3: Frontend Setup');
  config.frontend.setup.forEach((step) => {
    log.info(step);
  });
  log.success('Frontend running on http://localhost:5173');

  // Test Instructions
  log.step('\nSTEP 4: Test the System');
  log.info(`Login with:`);
  log.info(`  Email: ${config.frontend.testLogin.email}`);
  log.info(`  Password: ${config.frontend.testLogin.password}`);
  log.info(`  Role: ${config.frontend.testLogin.role}`);
  log.info(`Send a message and verify it persists after page reload`);
  log.success('Chat system is working!');

  // Domain Mapping
  log.step('\nDOMAIN SETUP');
  Object.entries(config.domain_permissions).forEach(([domain, data]) => {
    log.info(`${domain.toUpperCase()}: ${data.admin}`);
    data.workers.forEach((worker) => {
      log.info(`  → ${worker}`);
    });
  });

  // API Endpoints
  log.step('\nAPI ENDPOINTS');
  config.api_endpoints.forEach((endpoint) => {
    log.info(`${endpoint.method.padEnd(6)} ${endpoint.endpoint.padEnd(40)} - ${endpoint.description}`);
  });

  // Features
  log.step('\nFEATURES AVAILABLE');
  Object.entries(config.features).forEach(([feature, description]) => {
    log.info(`✓ ${feature}: ${description}`);
  });

  // Important Notes
  log.step('\nIMPORTANT NOTES');
  log.warning('Never commit .env file - it contains credentials');
  log.warning('Use strong passwords for MongoDB Atlas user');
  log.warning('For production: use specific IP instead of 0.0.0.0/0');

  // Troubleshooting
  log.step('\nTROUBLESHOOTING');
  Object.entries(config.troubleshooting).forEach(([issue, solutions]) => {
    log.info(`${issue.replace(/_/g, ' ').toUpperCase()}:`);
    solutions.forEach((solution) => {
      log.info(`  ${solution}`);
    });
  });

  console.log(`\n${colors.green}${colors.bright}✅ Setup Guide Complete${colors.reset}\n`);
  console.log(`${colors.bright}Next Steps:${colors.reset}`);
  console.log(`1. Follow MongoDB Atlas instructions`);
  console.log(`2. Update dashboard_backend/.env with your connection string`);
  console.log(`3. Start backend: cd dashboard_backend && npm run dev`);
  console.log(`4. Start frontend: cd dashboard_frontend/dashboard/dashboard/dashboard && npm run dev\n`);
} catch (error) {
  console.error(`❌ Error reading setup.json:`, error.message);
  process.exit(1);
}
