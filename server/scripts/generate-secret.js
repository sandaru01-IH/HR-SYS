#!/usr/bin/env node

/**
 * JWT Secret Generator
 * 
 * This script generates a cryptographically secure JWT secret
 * Run with: node generate-secret.js
 */

const crypto = require('crypto');

function generateJWTSecret() {
  // Generate 64 random bytes and convert to hex
  const secret = crypto.randomBytes(64).toString('hex');
  
  console.log('🔐 Generated JWT Secret:');
  console.log('='.repeat(80));
  console.log(secret);
  console.log('='.repeat(80));
  console.log('');
  console.log('📋 Copy this to your .env file:');
  console.log(`JWT_SECRET=${secret}`);
  console.log('');
  console.log('⚠️  IMPORTANT: Keep this secret secure and never share it!');
  console.log('💡 This secret is used to sign and verify authentication tokens.');
  
  return secret;
}

// Run the generator
if (require.main === module) {
  generateJWTSecret();
}

module.exports = generateJWTSecret;

