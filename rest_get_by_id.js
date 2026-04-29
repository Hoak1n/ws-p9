const fs = require("node:fs");
const http = require("node:http");

const port = process.argv[2];

const server = http.createServer((req, res) => {
  const fullUrl = new URL(req.url, `http://localhost:${port}`);
  const parts = fullUrl.pathname.split("/");

  if (req.method === "GET" && parts[1] === "items" && parts[2]) {
    fs.readFile("data.json", "utf8", (err, data) => {
      if (err) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify({ error: "Internal Server Error" }));
      }

      try {
        const id = Number(parts[2]);
        const responseData = JSON.parse(data);
        const item = responseData.find((item) => item.id === id);
        if (item) {
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(item));
        } else {
          res.statusCode = 404;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Item not found" }));
        }
      } catch (parseErr) {
        res.statusCode = 400;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

server.listen(port);
