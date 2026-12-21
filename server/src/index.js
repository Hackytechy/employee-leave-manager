// Some networks block the DNS SRV lookup Atlas's mongodb+srv:// URIs need,
// causing "querySrv ECONNREFUSED" — point Node at public resolvers instead.
require('dns').setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const { createApp } = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB(process.env.MONGODB_URI);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
