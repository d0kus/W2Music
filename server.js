import http from 'node:http';
import { handleRequest } from './modules/router.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  await handleRequest(req, res);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});