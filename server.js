require("dotenv").config();

const express = require("express");
const path = require("path");
const https = require("https");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "50kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

function clean(value, max = 500) {
  if (value === undefined || value === null || value === "") return "не указано";
  return String(value).replace(/[<>]/g, "").trim().slice(0, max);
}

function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return Promise.reject(new Error("Telegram credentials are not configured"));
  }

  const body = JSON.stringify({
    chat_id: chatId,
    text,
    disable_web_page_preview: true
  });

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: "api.telegram.org",
      path: `/bot${token}/sendMessage`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body)
      }
    }, res => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        if (res.statusCode >= 200 && res.statusCode < 300) resolve();
        else reject(new Error(`Telegram API ${res.statusCode}: ${data}`));
      });
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

app.post("/api/date-response", async (req, res) => {
  try {
    const d = req.body || {};

    const message =
`💌 НОВЫЙ ОТВЕТ ОТ НАДЮШИ

❤️ Ответ: ${clean(d.answer)}
📅 Дата: ${clean(d.date)}
🕐 Время: ${clean(d.time)}
🎭 Программа: ${clean(d.activity)}

📱 Устройство: ${clean(d.platform)}
🌐 Браузер: ${clean(d.browser)}
🗣 Язык: ${clean(d.language)}
🖥 Экран: ${clean(d.screen)}`;

    await sendTelegramMessage(message);
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: "Не удалось отправить уведомление" });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`💗 Сайт для Надюши запущен на порту ${PORT}`);
});
