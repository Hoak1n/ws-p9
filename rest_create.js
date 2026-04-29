const fs = require("node:fs");
const http = require("node:http");

const port = process.argv[2];

const server = http.createServer((req, res) => {
  const fullUrl = new URL(req.url, `http://localhost:${port}`);

  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", () => {
    if (req.method === "POST" && fullUrl.pathname === "/items") {
      try {
        const newItem = JSON.parse(body);

        fs.readFile("data.json", "utf8", (err, dataFile) => {
          if (err) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            return res.end(JSON.stringify({ error: "Internal Server Error" }));
          }

          const items = JSON.parse(dataFile);
          items.push(newItem);

          fs.writeFile("data.json", JSON.stringify(items, null, 2), (writeErr) => {
            if (writeErr) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              return res.end(JSON.stringify({ error: "Internal Server Error" }));
            }

            res.statusCode = 201;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(newItem));
          });
        });
      } catch (parseErr) {
        res.statusCode = 400;
        res.end("Bad Request");
      }
    } else {
      res.statusCode = 404;
      res.end("Not Found");
    }
  });
});

server.listen(port);
