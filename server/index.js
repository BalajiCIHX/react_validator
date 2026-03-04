require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const documentsRouter = require('./routes/documents');
const authRouter = require('./routes/auth');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Auth middleware — applied globally before routes
app.use('/api', authMiddleware);

// Routes
app.use('/api/auth', authRouter);
app.use('/api/documents', documentsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

// Seed default user on startup if users.json is empty
const seedDefaultUser = () => {
  const usersFile = path.join(__dirname, 'users.json');
  let users = [];
  if (fs.existsSync(usersFile)) {
    users = JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
  }
  if (users.length === 0) {
    const defaultUser = process.env.DEFAULT_USERNAME || 'admin';
    const defaultPass = process.env.DEFAULT_PASSWORD || 'admin123';
    const hashed = bcrypt.hashSync(defaultPass, 10);
    users.push({ username: defaultUser, password: hashed });
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
    console.log(`Default user "${defaultUser}" created.`);
  }
};
seedDefaultUser();

const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Backend server running on http://${HOST}:${PORT}`);
});
