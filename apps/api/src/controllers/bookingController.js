const crypto = require('crypto');
const Razorpay = require('razorpay');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const PaymentCharge = require('../models/PaymentConfig');

const getRazorpay = () =>
  new Razorpay({
    key_id: 'rzp_test_TCXq59IHyCGiEN',
    key_secret: 'YIhF0tFNQIsWLu96lO1GrIrT',
  });

const orderPopulate = [
  { path: 'user', select: 'name email' },
  { path: 'product', select: 'name images basePrice' },
  { path: 'addOns.addOn', select: 'name price image category' },
];

// POST /api/booking/initiate
// Body: { userId, orderItems: [{ cartItemId, address, slot }] }
// Creates one pending Order doc per cart item, then creates the Razorpay order.
const initiateOrder = async (req, res) => {
  try {
    const { userId, orderItems } = req.body;

    if (!userId) return res.status(400).json({ message: 'userId is required' });
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ message: 'orderItems is required' });
    }

    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Build a map of cart items by _id for quick lookup
    const cartMap = {};
    cart.items.forEach((ci) => { cartMap[ci._id.toString()] = ci; });

    // Validate all requested items exist in cart and have required address
    const now = new Date();
    for (const oi of orderItems) {
      if (!cartMap[oi.cartItemId]) {
        return res.status(400).json({ message: `Cart item ${oi.cartItemId} not found` });
      }
      if (!oi.address?.name || !oi.address?.phone || !oi.address?.street || !oi.address?.city) {
        return res.status(400).json({ message: 'address (name, phone, street, city) is required for each item' });
      }
      const slot = cartMap[oi.cartItemId].slot;
      if (slot?.date) {
        const [y, mo, d] = slot.date.split('-').map(Number);
        const slotDeadline = slot.startTime
          ? (() => { const [hh, mm] = slot.startTime.split(':').map(Number); return new Date(y, mo - 1, d, hh, mm, 0, 0); })()
          : new Date(y, mo - 1, d, 23, 59, 59);
        if (now > slotDeadline) {
          const name = cartMap[oi.cartItemId].product?.name ?? 'an item';
          return res.status(400).json({
            message: `Delivery slot for "${name}" has expired. Please update your cart.`,
            code: 'SLOT_EXPIRED',
          });
        }
      }
    }

    // Compute totals using cart values (not trusting client prices)
    const cartSubtotal = cart.totalAmount;
    const activeCharges = await PaymentCharge.find({ isActive: true }).sort({ order: 1 });
    const chargesTotal = activeCharges.reduce((sum, c) => {
      return sum + (c.type === 'percentage' ? (cartSubtotal * c.value) / 100 : c.value);
    }, 0);
    const grandTotal = cartSubtotal + chargesTotal;
    const amountInPaise = Math.round(grandTotal * 100);

    const razorpayOrder = await getRazorpay().orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });

    // Distribute charges proportionally across items by item subtotal weight (including add-ons)
    const itemSubtotals = orderItems.map((oi) => {
      const ci = cartMap[oi.cartItemId];
      const addOnsTotal = (ci.addOns ?? []).reduce((s, a) => s + (a.unitPrice ?? 0) * (a.quantity ?? 1), 0);
      return ci.quantity * ci.unitPrice + addOnsTotal;
    });
    const itemsSubtotalSum = itemSubtotals.reduce((s, v) => s + v, 0);

    // Create one Order document per cart item
    const orderDocs = await Promise.all(
      orderItems.map((oi, idx) => {
        const ci = cartMap[oi.cartItemId];
        const itemSubtotal = itemSubtotals[idx];
        const proportionalCharge = itemsSubtotalSum > 0
          ? (itemSubtotal / itemsSubtotalSum) * chargesTotal
          : 0;
        const itemTotal = itemSubtotal + proportionalCharge;

        return Order.create({
          user: userId,
          product: ci.product._id,
          variantId: ci.variantId,
          variantName: ci.variantName,
          quantity: ci.quantity,
          unitPrice: ci.unitPrice,
          addOns: (ci.addOns ?? []).map((a) => ({
            addOn: a.addOn,
            name: a.name,
            quantity: a.quantity,
            unitPrice: a.unitPrice,
          })),
          totalAmount: Math.round(itemTotal * 100) / 100,
          shippingAddress: oi.address,
          slot: ci.slot?.date
            ? { date: ci.slot.date, time: ci.slot.startTime ? `${ci.slot.startTime}–${ci.slot.endTime}` : '' }
            : null,
          occasion: oi.occasion || '',
          notes: oi.specialNote || '',
          groupId: razorpayOrder.id,
          razorpayOrderId: razorpayOrder.id,
          status: 'pending',
          paymentStatus: 'pending',
          statusHistory: [{ status: 'pending', note: 'Order placed', changedAt: new Date() }],
        });
      })
    );

    res.status(201).json({
      groupId: razorpayOrder.id,
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      orderCount: orderDocs.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// POST /api/booking/verify
// Body: { razorpayOrderId, razorpayPaymentId, razorpaySignature, userId }
const verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, userId } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !userId) {
      return res.status(400).json({ message: 'razorpayOrderId, razorpayPaymentId, razorpaySignature and userId are required' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', 'YIhF0tFNQIsWLu96lO1GrIrT')
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    // Update all orders in this group
    await Order.updateMany(
      { razorpayOrderId, user: userId },
      {
        paymentStatus: 'paid',
        status: 'processing',
        razorpayPaymentId,
        razorpaySignature,
        $push: { statusHistory: { status: 'processing', note: 'Payment confirmed', changedAt: new Date() } },
      }
    );

    const orders = await Order.find({ razorpayOrderId, user: userId }).populate(orderPopulate);
    if (orders.length === 0) return res.status(404).json({ message: 'Orders not found' });

    await Cart.findOneAndUpdate({ user: userId }, { items: [], totalAmount: 0 });

    res.json({ message: 'Payment verified successfully', orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/booking/webhook
const handleWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (!webhookSecret || !signature) {
      return res.status(400).json({ message: 'Missing webhook secret or signature' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(req.body)
      .digest('hex');

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(req.body.toString());
    const { event: eventType, payload } = event;

    if (eventType === 'payment.captured') {
      const { order_id, id: paymentId } = payload.payment.entity;
      const orders = await Order.find({ razorpayOrderId: order_id, paymentStatus: { $ne: 'paid' } });
      if (orders.length > 0) {
        await Order.updateMany(
          { razorpayOrderId: order_id, paymentStatus: { $ne: 'paid' } },
          {
            paymentStatus: 'paid',
            status: 'processing',
            razorpayPaymentId: paymentId,
            $push: { statusHistory: { status: 'processing', note: 'Payment captured via webhook', changedAt: new Date() } },
          }
        );
        await Cart.findOneAndUpdate({ user: orders[0].user }, { items: [], totalAmount: 0 });
      }
    } else if (eventType === 'payment.failed') {
      const { order_id } = payload.payment.entity;
      await Order.updateMany(
        { razorpayOrderId: order_id },
        {
          paymentStatus: 'failed',
          status: 'cancelled',
          $push: { statusHistory: { status: 'cancelled', note: 'Payment failed', changedAt: new Date() } },
        }
      );
    }

    res.json({ received: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { initiateOrder, verifyPayment, handleWebhook };
