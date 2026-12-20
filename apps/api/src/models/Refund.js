const mongoose = require('mongoose');
const { Schema } = mongoose;

const refundSchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['refund', 'return'],
      required: true,
    },
    reason: {
      type: String,
      enum: ['damaged', 'wrong_item', 'not_delivered', 'quality_issue', 'changed_mind', 'other'],
      required: true,
    },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'processed'],
      default: 'pending',
    },
    adminNote: { type: String, default: '' },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Refund', refundSchema);
