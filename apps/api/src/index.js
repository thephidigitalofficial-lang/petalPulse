const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');

const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');
const userRoutes = require('./routes/users');
const orderRoutes = require('./routes/orders');
const uploadRoutes = require('./routes/upload');
const cartRoutes = require('./routes/cart');
const bookingRoutes = require('./routes/booking');
const wishlistRoutes = require('./routes/wishlist');
const paymentConfigRoutes = require('./routes/paymentConfig');
const addOnRoutes = require('./routes/addOns');
const addOnCategoryRoutes = require('./routes/addOnCategories');
const reminderRoutes = require('./routes/reminders');
const contactRoutes = require('./routes/contacts');
const refundRoutes = require('./routes/refunds');
const { handleWebhook } = require('./controllers/bookingController');

const app = express();

app.use(cors());

// Webhook must receive the raw body for signature verification — register before express.json()
app.post('/api/booking/webhook', express.raw({ type: 'application/json' }), handleWebhook);

app.use(express.json());

app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/payment-config', paymentConfigRoutes);
app.use('/api/addons', addOnRoutes);
app.use('/api/addon-categories', addOnCategoryRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/refunds', refundRoutes);

const PORT = process.env.PORT || 3001;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
