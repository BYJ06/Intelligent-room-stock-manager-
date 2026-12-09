require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
app.use(cors());
app.use(express.json());

// ---------- TELEGRAM ----------

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_IDS = (process.env.CHAT_IDS || process.env.CHAT_ID || "")
  .split(",")
  .map(function (id) { return id.trim(); })
  .filter(Boolean);

async function sendToOne(chatId, message) {
  const url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage";
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message })
    });
    const data = await response.json();
    console.log("Chat " + chatId + ":", data.ok ? "sent" : data.description);
    return data.ok;
  } catch (error) {
    console.log("Network error:", error.message);
    return false;
  }
}

async function sendTelegram(message) {
  const results = await Promise.all(
    CHAT_IDS.map(function (id) { return sendToOne(id, message); })
  );
  return results.some(function (ok) { return ok; });
}

// ---------- HELPERS ----------

function getStatus(quantity, threshold) {
  if (quantity <= 0) return "finished";
  if (quantity <= threshold) return "low";
  return "ok";
}

// Catches errors so one bad request cannot crash the server
function handle(fn) {
  return function (req, res) {
    fn(req, res).catch(function (err) {
      console.log("Error:", err.message);
      res.status(500).json({ error: "Server error" });
    });
  };
}

// ---------- ROUTES ----------

// Test the Telegram connection
app.get("/test", async function (req, res) {
  const ok = await sendTelegram("Test from my Room Stock system");
  res.send(ok ? "Message sent" : "Failed");
});

// READ all products
app.get("/products", handle(async function (req, res) {
  const [rows] = await db.query("SELECT * FROM products ORDER BY id");
  res.json(rows);
}));

// ADD a product
app.post("/products", handle(async function (req, res) {
  const { name, unit } = req.body;
  const quantity = Number(req.body.quantity);
  const threshold = Number(req.body.threshold);

  if (!name || !unit || isNaN(quantity) || isNaN(threshold) || quantity < 0 || threshold < 0) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const status = getStatus(quantity, threshold);
  const [result] = await db.query(
    "INSERT INTO products (name, quantity, unit, threshold, status) VALUES (?, ?, ?, ?, ?)",
    [name, quantity, unit, threshold, status]
  );
  res.status(201).json({ id: result.insertId });
}));

// USE (negative amount) or RESTOCK (positive amount)
app.post("/products/:id/adjust", handle(async function (req, res) {
  const amount = Number(req.body.amount);
  if (isNaN(amount) || amount === 0) {
    return res.status(400).json({ error: "Invalid amount" });
  }

  const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: "Product not found" });
  }

  const p = rows[0];
  const newQuantity = Math.max(0, Math.round((p.quantity + amount) * 100) / 100);
  const newStatus = getStatus(newQuantity, p.threshold);

  await db.query(
    "UPDATE products SET quantity = ?, status = ? WHERE id = ?",
    [newQuantity, newStatus, p.id]
  );

  // Alert only when the status CHANGES
  if (newStatus !== p.status) {
    if (newStatus === "finished") {
      sendTelegram("🚨 " + p.name + " is FINISHED. Time to buy more!");
    } else if (newStatus === "low") {
      sendTelegram("⚠️ " + p.name + " is running low: " + newQuantity + " " + p.unit + " left.");
    }
  }

  res.json({ quantity: newQuantity, status: newStatus });
}));

// DELETE a product
app.delete("/products/:id", handle(async function (req, res) {
  await db.query("DELETE FROM products WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
}));

app.listen(3000, function () {
  console.log("Server running on http://localhost:3000");
});