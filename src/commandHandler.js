const config = require('./config');
const chartService = require('./chartService');
const aiService = require('./aiService');

/**
 * Parses chart input from various free-text formats
 */
function parseChartInput(rawInput) {
  const clean = rawInput.trim();

  // Pattern 1: Title | Labels | Values
  if (clean.includes('|')) {
    const parts = clean.split('|').map(s => s.trim());
    let type = 'bar';
    let title = 'Chart';

    const firstWord = parts[0].split(/\s+/)[0].toLowerCase();
    if (['bar', 'line', 'pie', 'doughnut', 'radar'].includes(firstWord)) {
      type = firstWord;
      title = parts[0].substring(firstWord.length).trim() || 'Chart';
    } else {
      title = parts[0] || 'Chart';
    }

    const labels = (parts[1] || '').split(',').map(s => s.trim()).filter(Boolean);
    const data = (parts[2] || '').split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));

    if (labels.length && data.length && labels.length === data.length) {
      return { type, title, labels, data };
    }
  }

  // Pattern 2: Key: Value pairs (e.g. Rent: 1200, Food: 450, Gym: 100)
  if (clean.includes(':')) {
    const colonIndex = clean.indexOf(':');
    let title = 'Summary Chart';
    let content = clean;

    const prefix = clean.substring(0, colonIndex).trim();
    if (!prefix.includes(',')) {
      title = prefix;
      content = clean.substring(colonIndex + 1).trim();
    }

    const pairs = content.split(/[,;\n]+/).map(s => s.trim());
    const labels = [];
    const data = [];

    for (const pair of pairs) {
      const match = pair.match(/([a-zA-Z0-9\s]+)[:=–-]?\s*(\d+(?:\.\d+)?)/);
      if (match) {
        labels.push(match[1].trim());
        data.push(parseFloat(match[2]));
      }
    }

    if (labels.length > 1 && data.length === labels.length) {
      const isPercentageOrShare = data.reduce((a, b) => a + b, 0) <= 100;
      return {
        type: isPercentageOrShare ? 'pie' : 'bar',
        title,
        labels,
        data
      };
    }
  }

  return null;
}

/**
 * Handle incoming WhatsApp messages
 * @param {import('whatsapp-web.js').Client} client
 * @param {import('whatsapp-web.js').Message} msg
 */
async function handleMessage(client, msg) {
  if (msg.from === 'status@broadcast' || !msg.body || msg.fromMe) return;

  if (config.allowedNumbers.length > 0 && !config.allowedNumbers.includes(msg.from)) {
    return;
  }

  const text = msg.body.trim();
  const lowerText = text.toLowerCase();

  console.log(`[Incoming Message] From: ${msg.from} | "${text}"`);

  // 1. AI-POWERED ENGINE (Handles ANY conversation topic + natural language charts)
  if (aiService.isAIAvailable()) {
    try {
      const aiResult = await aiService.processWithAI(msg.from, text);
      if (aiResult) {
        if (aiResult.isChart && aiResult.labels && aiResult.data && aiResult.labels.length === aiResult.data.length) {
          const media = await chartService.generateChartMedia({
            type: aiResult.chartType || 'bar',
            title: aiResult.title || 'Chart',
            labels: aiResult.labels,
            data: aiResult.data,
            datasetLabel: aiResult.datasetLabel || 'Value'
          });

          await client.sendMessage(msg.from, media, {
            caption: aiResult.replyText || 'Ye lo bhai tera chart!'
          });
          return;
        } else if (aiResult.replyText) {
          await msg.reply(aiResult.replyText);
          return;
        }
      }
    } catch (err) {
      console.warn('[AI] Error responding in own way:', err.message);
    }
  }

  // 2. DATA CHART DETECTION (if sender sends numbers/data to visualize)
  const chartData = parseChartInput(text);
  if (chartData) {
    try {
      const media = await chartService.generateChartMedia(chartData);
      let caption = `Here is your ${chartData.title} chart!`;
      if (/(\bbhai\b|\bkaro\b|\bdekho\b|\bmera\b|\bkarcha\b|\bhisaab\b)/i.test(text)) {
        caption = `Bhai ye raha tera "${chartData.title}" ka chart check kar le:`;
      } else if (/(\bhola\b|\bgráfico\b|\bventas\b)/i.test(text)) {
        caption = `¡Aquí tienes el gráfico de "${chartData.title}"!`;
      }

      await client.sendMessage(msg.from, media, { caption });
      return;
    } catch (err) {
      console.error('[Error] Chart generation error:', err);
    }
  }

  // 3. HUMAN CONVERSATION FALLBACK (When Gemini key is not yet set)
  // Replies to everyday conversations in its own chill, friendly, street-smart style!

  // Banter / Laughter
  if (/^(haha|lol|lmao|rofl|😂|🤣|sahi hai|ekdum|mast)/i.test(lowerText)) {
    await msg.reply('Hahaha sahi me yaar! 😂 Aur bata kya scene hai?');
    return;
  }

  // Gratitude / Compliments
  if (/(\bthanks\b|\bthank you\b|\bshukriya\b|\bdhanyawad\b|\bhelpful\b|\bgreat job\b)/i.test(lowerText)) {
    await msg.reply('Arre koi na bhai, anytime! 🙌 Kabhi bhi bolna.');
    return;
  }

  // Asking what's up / Small talk
  if (/(\bkya chal raha\b|\bkya ho raha\b|\baur bata\b|\bwhats up\b|\bwhat's up\b|\bsup\b|\bwhats new\b)/i.test(lowerText)) {
    await msg.reply('Bas chill chal raha hai bhai, tu bata kya chal raha hai? Kuch naya?');
    return;
  }

  // Bored / Tired / Mood
  if (/(\bbore\b|\bthak gaya\b|\btired\b|\bexhausted\b|\bkuch karne ko nahi\b|\bsad\b)/i.test(lowerText)) {
    await msg.reply('Arey thoda break le le bhai, mast ek chai pi ya gana sun, ekdum fresh lagega! ✨');
    return;
  }

  // Plans / Weekend
  if (/(\bplan\b|\bweekend\b|\bchutti\b|\bparty\b)/i.test(lowerText)) {
    await msg.reply('Filhal toh koi hardcore plan nahi hai, mostly chill scene hi hai. Tera kya plan hai?');
    return;
  }

  // Greetings in Hinglish / Hindi
  if (/^(kaisa hai|kya haal|sab badhiya|namaste|pranam|ram ram|hello bhai|hi bhai)/i.test(lowerText)) {
    await msg.reply('Sab ekdum badhiya bhai! Tu bata kaisa hai? Sab mast chal raha?');
    return;
  }

  // Greetings in English
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|how are you|hey there)/i.test(lowerText)) {
    await msg.reply("Hey! Doing great, thanks for asking. How are things on your end?");
    return;
  }

  // Greetings in Spanish
  if (/^(hola|buenos dias|buenas tardes|que tal|como estas)/i.test(lowerText)) {
    await msg.reply('¡Hola! Todo tranquilo por aquí. ¿Qué tal tu día?');
    return;
  }

  // Default natural catch-all (Never silent, never robotic)
  await msg.reply('Sahi baat hai! Aur bata, baki sab kaisa chal raha hai?');
}

module.exports = {
  handleMessage
};
