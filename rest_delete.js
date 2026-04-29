const fs = require("node:fs");
const http = require("node:http");

const port = process.argv[2];

const server = http.createServer((req, res) => {
  const fullUrl = new URL(req.url, `http://localhost:${port}`);
  const parts = fullUrl.pathname.split("/");

  if (req.method === "DELETE" && parts[1] === "items" && parts[2]) {
    fs.readFile("data.json", "utf8", (err, dataFile) => {
      if (err) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify({ error: "Internal Server Error" }));
      }
      const id = Number(parts[2]);
      let items;
      try {
        items = JSON.parse(dataFile);
      } catch (e) {
        res.statusCode = 500;
        return res.end("Error parsing data");
      }

      const filteredItems = items.filter((item) => item.id !== id);
      if (filteredItems.length === items.length) {
        res.statusCode = 404;
        return res.end("Not Found");
      }

      fs.writeFile("data.json", JSON.stringify(filteredItems, null, 2), (writeErr) => {
        if (writeErr) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          return res.end(JSON.stringify({ error: "Internal Server Error" }));
        }

        res.statusCode = 200;
        res.end();
      });
    });
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

server.listen(port);
