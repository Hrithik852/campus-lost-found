import 'dotenv/config';
import app from './src/app.js';
import {connectToDb} from './src/config/db.js'

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectToDb();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();