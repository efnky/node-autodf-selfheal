const http = require("http");

const port = process.env.PORT || 3000;

http
  .createServer((_req, res) => {
    res.end("node-autodf-selfheal — zero-dependency app, valid; runs with `node index.js`\n");
  })
  .listen(port, () => console.log(`listening on ${port}`));
