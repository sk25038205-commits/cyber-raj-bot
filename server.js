require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
const GRAPH_VERSION = process.env.GRAPH_API_VERSION || "v23.0";
const recentEvents = [];

function record(event) {
  recentEvents.unshift({ time: new Date().toISOString(), ...event });
  if (recentEvents.length > 40) recentEvents.pop();
}

app.get("/health", (_req, res) => res.json({ ok: true, app: "CYBER RAJ BOT" }));

// Meta webhook verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token && token === process.env.VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

async function sendWhatsAppText(to, body) {
  if (!process.env.WHATSAPP_TOKEN || !process.env.PHONE_NUMBER_ID) {
    throw new Error("WhatsApp credentials are not configured on the server.");
  }
  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${process.env.PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: { preview_url: false, body }
      })
    }
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "WhatsApp API request failed");
  return data;
}

function makeReply(message) {
  const text = (message || "").trim().toLowerCase();
  if (/^(hi|hello|হাই|হ্যালো|আসসালামু আলাইকুম)$/.test(text)) {
    return "আসসালামু আলাইকুম! 👋 CYBER RAJ BOT-এ স্বাগতম। কীভাবে সাহায্য করতে পারি?";
  }
  if (text.includes("help") || text.includes("সাহায্য")) {
    return "আমি CYBER RAJ BOT। আপনার প্রশ্নটি লিখুন—আমরা সাহায্য করার চেষ্টা করব।";
  }
  return "আপনার মেসেজটি পেয়েছি। ধন্যবাদ! — CYBER RAJ BOT";
}

// Receive WhatsApp Cloud API webhook events and send a basic automatic reply.
app.post("/webhook", async (req, res) => {
  // Acknowledge Meta quickly; process messages asynchronously.
  res.sendStatus(200);
  try {
    const entries = req.body?.entry || [];
    for (const entry of entries) {
      for (const change of (entry.changes || [])) {
        const value = change.value || {};
        for (const message of (value.messages || [])) {
          if (message.type !== "text" || !message.from) continue;
          const body = message.text?.body || "";
          record({ type: "incoming", from: message.from, message: body });
          try {
            const result = await sendWhatsAppText(message.from, makeReply(body));
            record({ type: "reply_sent", to: message.from, message_id: result.messages?.[0]?.id || "" });
          } catch (err) {
            record({ type: "send_error", detail: err.message });
            console.error("WhatsApp reply error:", err.message);
          }
        }
      }
    }
  } catch (err) {
    record({ type: "webhook_error", detail: err.message });
    console.error("Webhook processing error:", err);
  }
});

// Minimal password-protected status endpoint for the dashboard.
app.get("/api/status", (req, res) => {
  const supplied = req.get("x-admin-password") || "";
  if (!process.env.ADMIN_PASSWORD || supplied !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({
    configured: Boolean(process.env.WHATSAPP_TOKEN && process.env.PHONE_NUMBER_ID && process.env.VERIFY_TOKEN),
    events: recentEvents.slice(0, 20)
  });
});

app.listen(PORT, () => console.log(`CYBER RAJ BOT running on port ${PORT}`));
