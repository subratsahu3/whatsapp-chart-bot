# 🌐 Running Your WhatsApp Bot 24/7 Without Your Computer

To run this bot 24/7 so it keeps responding even when your computer is shut down, you can deploy it to a free or low-cost cloud server in less than 5 minutes.

---

## 🏆 Method 1: Railway.app (Easiest - 3 Steps)

Railway gives you a cloud container that runs 24/7 with zero server configuration.

### Step 1: Upload this project to GitHub
1. Go to [github.com](https://github.com) and create a new repository (e.g., `whatsapp-chart-bot`).
2. In your terminal inside the `whatsapp-chart-bot` folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/whatsapp-chart-bot.git
   git push -u origin main
   ```

### Step 2: Deploy on Railway
1. Go to [railway.app](https://railway.app) and sign in with GitHub.
2. Click **+ New Project** > **Deploy from GitHub repo**.
3. Select your `whatsapp-chart-bot` repository.
4. Railway will automatically detect the `Dockerfile` and start building the container.

### Step 3: Scan the QR Code from Cloud Logs
1. Click on your project on Railway and go to the **View Logs** tab.
2. Within 1–2 minutes, the WhatsApp QR code will appear directly in your browser logs!
3. Open WhatsApp on your phone > **Linked Devices** > **Link a Device**, and scan the QR code from the Railway screen.
4. **Done!** You can now close your browser, turn off your PC, and the bot will stay running 24/7.

*(Tip: In Railway settings, add a Persistent Volume mounted to `/usr/src/app/.wwebjs_auth` so your WhatsApp session persists permanently even if Railway restarts).*

---

## ☁️ Method 2: Free Cloud VPS (Oracle Cloud or AWS Free Tier)

If you have a free Ubuntu VPS (e.g., Oracle Cloud Always Free or AWS EC2 Free Tier):

1. Connect to your VPS via SSH.
2. Install Docker & Docker Compose:
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose
   ```
3. Clone or copy your `whatsapp-chart-bot` folder to the VPS.
4. Run:
   ```bash
   sudo docker-compose up -d
   ```
5. View the QR code:
   ```bash
   sudo docker logs -f whatsapp_bot_24_7
   ```
6. Scan the QR code once. The container will automatically restart on system reboots and run continuously 24/7.
