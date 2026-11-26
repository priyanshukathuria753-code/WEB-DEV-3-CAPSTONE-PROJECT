require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/lots', require('./routes/lotRoutes'));
app.use('/api/reservations', require('./routes/reservationRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

app.use(errorHandler); // must be after all routes

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
app.set('io', io); // controllers use req.app.get('io')
io.on('connection', () => console.log('A client connected'));

connectDB()
  .then(() => server.listen(process.env.PORT || 5000, () => console.log('Server running')))
  .catch((err) => console.log('DB error:', err.message));
