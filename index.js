const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const config = require('./src/config');
const { handleMessage } = require('./src/commandHandler');

console.log('====================================================');
console.log(`🚀 Starting ${config.botName}...`);
console.log('====================================================');

const fs = require('fs');

// Auto-detect system installed Chrome or Edge (Windows, Linux, Docker)
function findSystemBrowser() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }

  const paths = [
    // Windows Chrome & Edge
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    // Linux / Docker / Cloud Chrome & Chromium
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome'
  ];
  for (const p of paths) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

const browserPath = findSystemBrowser();
if (browserPath) {
  console.log(`🌐 Found system browser: ${browserPath}`);
}

// Initialize WhatsApp Web Client with persistent local session
const client = new Client({
  authStrategy: new LocalAuth({
    dataPath: './.wwebjs_auth'
  }),
  puppeteer: {
    headless: true,
    executablePath: browserPath,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu'
    ]
  }
});

// QR Code event: triggered when authentication is needed
client.on('qr', (qr) => {
  console.log('\n====================================================');
  console.log('📲 SCAN THIS QR CODE WITH YOUR WHATSAPP TO CONNECT:');
  console.log('====================================================\n');
  qrcode.generate(qr, { small: true });
  console.log('\n👉 Instructions:');
  console.log('1. Open WhatsApp on your phone.');
  console.log('2. Go to Settings / Menu (three dots) -> Linked Devices.');
  console.log('3. Tap "Link a Device" and scan the QR code above.\n');
});

// Authentication events
client.on('authenticated', () => {
  console.log('✅ WhatsApp authenticated successfully! Session cached locally.');
});

client.on('auth_failure', (msg) => {
  console.error('❌ WhatsApp authentication failed:', msg);
});

// Client is ready to receive & send messages
client.on('ready', () => {
  console.log('====================================================');
  console.log(`🎉 ${config.botName} is ONLINE and ready!`);
  console.log(`💬 Auto-reply is active.`);
  console.log(`📊 Test in WhatsApp by sending "!help" or "!demo".`);
  console.log('====================================================');
});

// Message listener
client.on('message', async (msg) => {
  try {
    await handleMessage(client, msg);
  } catch (err) {
    console.error('[Error] Failed to process incoming message:', err);
  }
});

// Disconnection event
client.on('disconnected', (reason) => {
  console.warn(`⚠️ Client disconnected: ${reason}. Restarting client...`);
  client.initialize();
});

// Handle graceful termination
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down WhatsApp client gracefully...');
  await client.destroy();
  process.exit(0);
});

// Start the client
client.initialize();
