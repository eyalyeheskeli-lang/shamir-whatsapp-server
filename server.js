const express = require('express');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
app.use(cors());
app.use(express.json());

const ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const FROM_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

app.get('/', (req, res) => {
  res.json({ status: 'WhatsApp Server Running', time: new Date().toISOString() });
});

// שליחת הודעת וואטסאפ בודדת
app.post('/send', async (req, res) => {
  try {
    const { to, message } = req.body;
    if (!to || !message) return res.status(400).json({ error: 'Missing to or message' });

    const client = twilio(ACCOUNT_SID, AUTH_TOKEN);
    const result = await client.messages.create({
      from: FROM_NUMBER,
      to: `whatsapp:${to}`,
      body: message
    });

    res.json({ success: true, sid: result.sid });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// שליחה לרשימה
app.post('/send-bulk', async (req, res) => {
  try {
    const { recipients, message } = req.body;
    if (!recipients || !message) return res.status(400).json({ error: 'Missing data' });

    const client = twilio(ACCOUNT_SID, AUTH_TOKEN);
    const results = [];

    for (const r of recipients) {
      try {
        const result = await client.messages.create({
          from: FROM_NUMBER,
          to: `whatsapp:${r.phone}`,
          body: message.replace('{name}', r.name).replace('{dept}', r.dept).replace('{date}', r.date)
        });
        results.push({ phone: r.phone, success: true, sid: result.sid });
      } catch (e) {
        results.push({ phone: r.phone, success: false, error: e.message });
      }
    }

    res.json({ success: true, results });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
