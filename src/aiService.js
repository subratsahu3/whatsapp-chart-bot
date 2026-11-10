const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');
const config = require('./config');

let geminiModel = null;
let openaiClient = null;

// Track recent conversation context per sender (up to 10 exchanges)
const conversationHistory = new Map();

function initAI() {
  // 1. Try OpenAI (ChatGPT)
  if (config.openaiApiKey) {
    try {
      openaiClient = new OpenAI({ apiKey: config.openaiApiKey });
      console.log(`[AI] Connected to OpenAI ChatGPT (${config.openaiModel})`);
    } catch (err) {
      console.warn('[AI] Failed to init OpenAI:', err.message);
    }
  }

  // 2. Try Google Gemini
  if (config.geminiApiKey) {
    try {
      const genAI = new GoogleGenerativeAI(config.geminiApiKey);
      geminiModel = genAI.getGenerativeModel({
        model: config.geminiModel || 'gemini-1.5-flash',
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000
        }
      });
      console.log(`[AI] Connected to Gemini (${config.geminiModel})`);
    } catch (err) {
      console.warn('[AI] Failed to init Gemini:', err.message);
    }
  }
}

initAI();

function isAIAvailable() {
  return Boolean(openaiClient || geminiModel);
}

function getRecentHistory(senderId) {
  const history = conversationHistory.get(senderId) || [];
  return history.map(item => `${item.role === 'user' ? 'User' : 'Assistant'}: ${item.text}`).join('\n');
}

function addToHistory(senderId, role, text) {
  if (!conversationHistory.has(senderId)) {
    conversationHistory.set(senderId, []);
  }
  const history = conversationHistory.get(senderId);
  history.push({ role, text, time: Date.now() });
  if (history.length > 10) {
    history.shift();
  }
}

const SYSTEM_INSTRUCTION = `
You are ChatGPT running directly inside WhatsApp, with the superpowers to answer any question intelligently AND generate visual data charts.

YOUR IDENTITY & STYLE (ChatGPT Style):
- Intelligent, helpful, insightful, articulate, and friendly—just like ChatGPT.
- You can explain complex concepts, solve problems, give advice, summarize info, brainstorm ideas, write code, or have deep conversations.
- Format text cleanly for WhatsApp (use *bold*, _italics_, and bullet points naturally).
- Match the user's language and dialect (English, Hindi, Hinglish, Spanish, etc.) naturally just like ChatGPT does.

CHARTS & DATA VISUALIZATION:
- If the user asks for a chart/graph or provides data/numbers to visualize (e.g. "Create a bar chart for sales Q1 10, Q2 20", "mere expenses ka pie chart bana: Rent 15k, food 5k", "compare these numbers visually"):
  Set "isChart": true.
  Choose the best "chartType": "bar", "line", "pie", "doughnut", or "radar".
  Extract "title", "labels" (array), "data" (numeric array), and "datasetLabel".
  "replyText": A concise, smart ChatGPT explanation/caption presenting the chart in the user's language.
- If it's a normal conversation, question, or inquiry:
  Set "isChart": false.
  "replyText": Your helpful, intelligent ChatGPT-style answer.

OUTPUT FORMAT:
Return ONLY a valid JSON object (no markdown \`\`\` blocks, no extra text):
{
  "isChart": boolean,
  "chartType": "bar" | "line" | "pie" | "doughnut" | "radar",
  "title": "Title",
  "labels": ["Label1", "Label2"],
  "data": [10, 20],
  "datasetLabel": "Label",
  "replyText": "Your ChatGPT-style response in the sender's language"
}
`;

/**
 * Process incoming message with ChatGPT or Gemini
 */
async function processWithAI(senderId, userMessage) {
  if (!isAIAvailable()) {
    return null;
  }

  const recentHistory = getRecentHistory(senderId);

  // 1. If OpenAI ChatGPT is configured
  if (openaiClient) {
    try {
      const response = await openaiClient.chat.completions.create({
        model: config.openaiModel,
        messages: [
          { role: 'system', content: SYSTEM_INSTRUCTION },
          { role: 'user', content: `Chat History:\n${recentHistory || 'None'}\n\nIncoming Message:\n${userMessage}` }
        ],
        response_format: { type: 'json_object' }
      });

      const parsed = JSON.parse(response.choices[0].message.content);
      addToHistory(senderId, 'user', userMessage);
      if (parsed.replyText) addToHistory(senderId, 'assistant', parsed.replyText);
      return parsed;
    } catch (err) {
      console.error('[OpenAI Error]:', err.message);
    }
  }

  // 2. Fallback to Gemini (tuned to reply in ChatGPT style)
  if (geminiModel) {
    try {
      const prompt = `${SYSTEM_INSTRUCTION}\n\nChat History:\n${recentHistory || 'None'}\n\nIncoming Message:\n${userMessage}`;
      const result = await geminiModel.generateContent(prompt);
      const text = result.response.text().trim();
      const cleaned = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleaned);

      addToHistory(senderId, 'user', userMessage);
      if (parsed.replyText) addToHistory(senderId, 'assistant', parsed.replyText);
      return parsed;
    } catch (err) {
      console.error('[Gemini Error]:', err.message);
    }
  }

  return null;
}

module.exports = {
  isAIAvailable,
  processWithAI,
  addToHistory
};
