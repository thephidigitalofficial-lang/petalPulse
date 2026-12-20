const Order = require('../models/Order');

const populate = [
  { path: 'user', select: 'name email' },
  { path: 'product', select: 'name images basePrice' },
  { path: 'addOns.addOn', select: 'name price image category' },
];

// GET /api/users/:userId/orders[?groupId=xxx]
const getUserOrders = async (req, res) => {
  try {
    const filter = { user: req.params.userId };
    if (req.query.groupId) filter.groupId = req.query.groupId;
    const orders = await Order.find(filter)
      .populate(populate)
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/:userId/orders/:orderId
const getUserOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.params.userId,
    }).populate(populate);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/users/:userId/orders
const createOrder = async (req, res) => {
  try {
    const order = await Order.create({ ...req.body, user: req.params.userId });
    await order.populate(populate);
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/:userId/orders/:orderId
const updateOrder = async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.orderId, user: req.params.userId },
      req.body,
      { new: true, runValidators: true }
    ).populate(populate);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getUserOrders, getUserOrder, createOrder, updateOrder };
