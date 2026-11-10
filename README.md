# 📊 WhatsApp Intelligent Chat & Chart Bot 🤖

A 100% human-like WhatsApp auto-reply system built with Node.js that converses on **ANY topic in its own unique, authentic style** and automatically creates visual data charts (Bar, Line, Pie, Doughnut, Radar) on demand!

---

## 🎭 Persona & Conversational Style ("In Your Own Way")

The bot is designed to **never feel like a bot**:
- **Authentic Voice:** Relaxed, street-smart, humorous, empathetic, and natural.
- **Natural Slang & Emojis:** Uses colloquial terms (*bhai, bro, yaar, dude*), relaxed phrasing, and emojis (*😂, 🙌, ✨*) just like a real person texting from their phone.
- **Covers ANY Topic:**
  - Catching up & small talk (*"Kya chal raha hai", "How was your day?"*)
  - Jokes & banter (*"Haha no way 😂", "Sahi me yaar"*)
  - Plans & life (*"Weekend ka kya scene?", "Tired after work"*)
  - Advice & thoughts (*"Bhai shanti se soch..."*)
  - Data & visual charts (*"Expenses: Rent 1200, Food 450, Gym 100"*)

---

## 🌐 Dynamic Language Mirroring

- **Hinglish:** Replies in natural Hinglish slang.
- **Hindi:** Replies in natural Hindi Devanagari.
- **English:** Replies in casual, conversational English.
- **Any Other Language:** (Spanish, Tamil, Telugu, Marathi, Bengali, etc.) Automatically detected and mirrored.

---

## 📊 Free-Text Chart Creation (No Commands Needed)

Contacts don't need to type `!chart`. They can text naturally:
- *"Sales: Jan 40, Feb 75, Mar 110"*
- *"My expenses: Rent 15000, Grocery 6000, Petrol 2500, Fun 3000"*
- *"Plot a pie chart for my project time: Coding 60, Meeting 25, Break 15"*

The bot will generate the chart and send it with a natural caption:
> *"Bhai ye raha tera expense chart check kar le:"* *(attaches image)*

---

## ⚙️ Configuration (`.env`)

You can customize the bot's personality in [`.env`](file:///C:/Users/subra/OneDrive/Desktop/whatsapp-chart-bot/.env):

```env
# Custom Persona & Tone
OWNER_PERSONA="chill, witty, street-smart, friendly, authentic friend who texts naturally"

# (Recommended) Add Google Gemini API key for unlimited AI conversation on any topic:
GEMINI_API_KEY="your-gemini-key-here"
```

---

## 🚀 Running the Bot

Run in PowerShell:
```powershell
node index.js
```
*(or double-click [**`start-bot.bat`**](file:///C:/Users/subra/OneDrive/Desktop/whatsapp-chart-bot/start-bot.bat))*
