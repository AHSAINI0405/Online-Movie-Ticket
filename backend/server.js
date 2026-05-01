const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes    = require('./routes/authRoutes');
const movieRoutes   = require('./routes/movieRoutes');
const theatreRoutes = require('./routes/theatreRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const foodRoutes    = require('./routes/foodRoutes');

app.use('/api/auth',     authRoutes);
app.use('/api/movies',   movieRoutes);
app.use('/api/theatres', theatreRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payment',  paymentRoutes);
app.use('/api/food',     foodRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// Real-time Seat Locking via Socket.io
io.on('connection', (socket) => {
  console.log('User connected to socket:', socket.id);

  socket.on('lock_seat', (data) => {
    socket.broadcast.emit('seat_locked', data);
  });

  socket.on('unlock_seat', (data) => {
    socket.broadcast.emit('seat_unlocked', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.log('MongoDB connection error:', err));

app.get('/', (req, res) => res.send('CineTick API is running'));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
