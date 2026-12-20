const Order = require('../models/Order');
const User = require('../models/User');

const orderPopulate = [
  { path: 'user', select: 'name email phone' },
  { path: 'product', select: 'name images basePrice' },
  { path: 'addOns.addOn', select: 'name price image category' },
];

// POST /api/refunds
const create = async (req, res) => {
  try {
    const { orderId, userId, type, reason, description, proofImages } = req.body;
    if (!orderId || !userId || !type || !reason) {
      return res.status(400).json({ message: 'orderId, userId, type, and reason are required' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.user.toString() !== userId) {
      return res.status(403).json({ message: 'You are not authorized to request a refund for this order' });
    }

    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot request a refund for a cancelled order' });
    }

    if (order.status === 'delivered') {
      const deliveredEntry = [...(order.statusHistory || [])].reverse().find(h => h.status === 'delivered');
      const deliveredAt = deliveredEntry ? deliveredEntry.changedAt : order.updatedAt;
      const hoursSince = (Date.now() - new Date(deliveredAt).getTime()) / (1000 * 60 * 60);
      if (hoursSince > 24) {
        return res.status(400).json({
          message: 'Return/refund window has expired. Requests must be submitted within 24 hours of delivery.',
        });
      }
    }

    if (order.refund?.status) {
      return res.status(400).json({ message: 'A refund/return request already exists for this order' });
    }

    order.refund = {
      type,
      reason,
      description: description || '',
      proofImages: Array.isArray(proofImages) ? proofImages : [],
      status: 'pending',
      adminNote: '',
      requestedAt: new Date(),
    };

    await order.save();
    await order.populate(orderPopulate);
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/refunds
const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', status = '', type = '', userId = '', dateFrom = '', dateTo = '' } = req.query;

    const query = { 'refund.status': { $exists: true } };
    if (status) query['refund.status'] = status;
    if (type) query['refund.type'] = type;
    if (userId) query.user = userId;

    if (search) {
      const users = await User.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      }).select('_id');
      query.user = { $in: users.map(u => u._id) };
    }

    if (dateFrom || dateTo) {
      query['refund.requestedAt'] = {};
      if (dateFrom) query['refund.requestedAt'].$gte = new Date(dateFrom);
      if (dateTo) {
        const to = new Date(dateTo);
        to.setDate(to.getDate() + 1);
        query['refund.requestedAt'].$lt = to;
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate(orderPopulate)
        .sort({ 'refund.requestedAt': -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(query),
    ]);

    res.json({ refunds: orders, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/refunds/:id  (id = orderId)
const getOne = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(orderPopulate);
    if (!order || !order.refund?.status) return res.status(404).json({ message: 'Not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/refunds/:id/status  (id = orderId)
const updateStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const update = {};
    if (status) update['refund.status'] = status;
    if (adminNote !== undefined) update['refund.adminNote'] = adminNote;
    if (['approved', 'rejected', 'processed'].includes(status)) {
      update['refund.resolvedAt'] = new Date();
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    ).populate(orderPopulate);

    if (!order) return res.status(404).json({ message: 'Not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/refunds/:id  (id = orderId) — removes embedded refund
const remove = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $unset: { refund: 1 } },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Refund request removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { create, getAll, getOne, updateStatus, remove };
