const express = require("express");
const cors = require("cors");
require("dotenv").config()
const app = express();
app.use(cors());
app.use(express.json());
const db=require("./db")

const BOT_TOKEN = process.env.BOT_TOKEN
const CHAT_ID = process.env.CHAT_ID
async function sendTelegram(message) {
  const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHAT_ID, text: message })
    });
    const data = await response.json();
    console.log("Telegram says:", data.ok ? "sent" : data.description);
    return data.ok;
  } catch (error) {
    console.log("Network error:", error.message);
    return false;
  }
}

app.get("/test", async function (req, res) {
  const ok = await sendTelegram("Test from my Room Stock system");
  res.send(ok ? "Message sent" : "Failed");
});

app.post("/alert", async function (req, res) {
  const ok = await sendTelegram(req.body.message);
  res.json({ ok: ok });
});

app.listen(3000, function () {
  console.log("Server running on http://localhost:3000");
});