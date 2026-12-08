const WebSocket = require('ws');

// ایجاد سرور با تنظیمات بهینه برای پایداری بالا
const wss = new WebSocket.Server({ 
  port: 8080,
  clientTracking: true,
  perMessageDeflate: true // این باعث میشه حجم داده‌ها کمتر بشه و سریع‌تر منتقل بشه (مناسب برای ویدیو)
});

console.log("🌐 ایستگاه مرکزی بیسیم (نسخه اختصاصی) روشن شد...");
console.log("📡 آماده دریافت ترافیک از سراسر جهان (از جمله ایران)");

wss.on('connection', (ws, req) => {
    const ip = req.socket.remoteAddress;
    console.log(`✅ یک دستگاه جدید وصل شد! آی‌پی: ${ip}`);

    // تنظیم تایمر برای اینکه اتصال قطع نشه (Keep-alive)
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', (data) => {
        // ارسال سریع داده‌ها به بقیه کاربران
        wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    });

    ws.on('close', () => {
        console.log("❌ یک کاربر از شبکه خارج شد.");
    });

    ws.on('error', (err) => {
        console.error("⚠️ خطا در اتصال:", err.message);
    });
});

// این بخش باعث میشه اگر کسی وصل نبود، سرور خودش رو چک کنه و اتصال‌ها زنده بمونن
const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on('close', () => clearInterval(interval));
