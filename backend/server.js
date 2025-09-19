const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Connect to DB
const pool = require('./config/db');

// Routes
const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/file');
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);

app.get('/', (req, res) => {
  res.send('Mini Dropbox Backend API is running!');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});