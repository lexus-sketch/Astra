// Pterodactyl API Configuration
export const pterodactylConfig = {
  baseUrl: (process.env.PTERODACTYL_URL || 'https://panel.example.com').replace(/\/+$/g, ''),
  apiKey: process.env.PTERODACTYL_API_KEY || '',
  nestId: process.env.PTERODACTYL_NEST_ID || '1', // Minecraft nest ID
  eggId: process.env.PTERODACTYL_EGG_ID || '1'
}

// Security
export const securityConfig = {
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiry: '7d',
  bcryptRounds: 10,
  maxLoginAttempts: 5,
  lockoutTime: 15 * 60 * 1000 // 15 minutes
}

// Payment Configuration
export const paymentConfig = {
  ownerUpiId: process.env.OWNER_UPI_ID || 'owner@upi',
  utrVerificationTimeout: 24 * 60 * 60 * 1000 // 24 hours
}

// Server Configuration
export const serverConfig = {
  defaultRam: 1024,
  defaultCpu: 50,
  maxServersPerUser: 5
}
