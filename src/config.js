require('dotenv').config();

module.exports = {
  botName: process.env.BOT_NAME || 'ChatGPT WhatsApp Bot',
  prefix: process.env.COMMAND_PREFIX || '!',

  // Auto reply toggle
  autoReplyEnabled: process.env.AUTO_REPLY_ENABLED !== 'false',

  // OpenAI (ChatGPT) Configuration
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',

  // Google Gemini Configuration
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',

  // Phone number restriction (empty = allow everyone)
  allowedNumbers: process.env.ALLOWED_NUMBERS ? process.env.ALLOWED_NUMBERS.split(',').map(s => s.trim()) : [],

  // Chart defaults
  chartDefaults: {
    width: 800,
    height: 500,
    backgroundColor: '#ffffff',
    devicePixelRatio: 2.0
  }
};
