const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PHONE = "+237680585430";
const API_KEY = "YOUR_CALLMEBOT_KEY";

async function sendWhatsapp(message) {
  const url =
    "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(PHONE) +
    "&text=" + encodeURIComponent(message) +
    "&apikey=" + API_KEY;

  try {
    const response = await fetch(url);
    const body = await response.text();
    console.log("CallMeBot status:", response.status);
    console.log("CallMeBot says:", body);
    return response.ok;
  } catch (error) {
    console.log("Network error:", error.message);
    return false;
  }
}

app.get("/test", async function (req, res) {
  const ok = await sendWhatsapp("Test from my Room Stock system");
  res.send(ok ? "Message sent" : "Failed");
});

app.post("/alert", async function (req, res) {
  const ok = await sendWhatsapp(req.body.message);
  res.json({ ok: ok });
});

app.listen(3000, function () {
  console.log("Server running on http://localhost:3000");
});