require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = async () => {
  const c = require('./config/db');
  await c();
};

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

const app = express();

// Connect to Database
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes Hookup
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Root Hello Endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Premium E-Commerce API' });
});

// Port mapping and start
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
