   const http = require("http");
   const WebSocket = require("ws");

   const port = Number(process.env.PORT) || 8080;
   const server = http.createServer((req, res) => {
     res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
     res.end("Besim relay is running. Connect with WebSocket.\n");
   });

   const wss = new WebSocket.Server({ server, path: "/ws" });

   wss.on("connection", (ws) => {
     ws.on("message", (data, isBinary) => {
       for (const client of wss.clients) {
         if (client !== ws && client.readyState === WebSocket.OPEN) {
           client.send(data, { binary: isBinary });
         }
       }
     });
   });

   server.listen(port, "0.0.0.0", () => {
     console.log(`Relay listening on port ${port}`);
   });
