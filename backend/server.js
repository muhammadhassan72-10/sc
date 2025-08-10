const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use('/static', express.static(path.join(__dirname, '..', 'public')));

// Simple health
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Basic auth routes (see routes/auth.js)
const authRoutes = require('./routes/auth');
const attendanceRoutes = require('./routes/attendance');

app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes(io));

// minimal CMS endpoints
const cmsRoutes = require('./routes/cms');
app.use('/api/cms', cmsRoutes);

// serve a simple landing page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server running on port', PORT));

io.on('connection', socket => {
  console.log('socket connected', socket.id);
  socket.on('join', room => socket.join(room));
});