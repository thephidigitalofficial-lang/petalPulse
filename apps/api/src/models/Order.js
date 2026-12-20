const mongoose = require('mongoose');
const { Schema } = mongoose;

const orderAddOnSchema = new Schema(
  {
    addOn: { type: Schema.Types.ObjectId, ref: 'AddOn' },
    name: { type: String, default: '' },
    quantity: { type: Number, default: 1, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    // One product per order
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: Schema.Types.ObjectId,
    variantName: String,
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    addOns: { type: [orderAddOnSchema], default: [] },

    // Grand total for this order (item total + proportional charges)
    totalAmount: { type: Number, required: true },

    // Delivery address specific to this item
    shippingAddress: {
      name: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },

    // Optional delivery slot chosen by customer
    slot: {
      date: String,
      time: String,
    },

    // Links all orders created in one checkout session
    groupId: { type: String },

    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },

    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    occasion: { type: String, default: '' },
    notes: { type: String, default: '' },

    statusHistory: [
      {
        status: { type: String },
        note: { type: String, default: '' },
        changedAt: { type: Date, default: Date.now },
      },
    ],

    refund: {
      type: { type: String, enum: ['refund', 'return'] },
      reason: {
        type: String,
        enum: ['damaged', 'wrong_item', 'not_delivered', 'quality_issue', 'changed_mind', 'other'],
      },
      description: { type: String, default: '' },
      proofImages: { type: [String], default: [] },
      status: { type: String, enum: ['pending', 'approved', 'rejected', 'processed'] },
      adminNote: { type: String, default: '' },
      resolvedAt: { type: Date },
      requestedAt: { type: Date },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
