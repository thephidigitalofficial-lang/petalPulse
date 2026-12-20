const mongoose = require('mongoose');
const { Schema } = mongoose;

const cartItemAddOnSchema = new Schema(
  {
    addOn: { type: Schema.Types.ObjectId, ref: 'AddOn', required: true },
    name: { type: String, default: '' },
    quantity: { type: Number, default: 1, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const cartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: Schema.Types.ObjectId, default: null },
    variantName: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    unitPrice: { type: Number, required: true },
    addOns: [cartItemAddOnSchema],
    // Delivery slot chosen before add-to-cart
    slot: {
      date: { type: String, default: '' },
      shiftName: { type: String, default: '' },
      startTime: { type: String, default: '' },
      endTime: { type: String, default: '' },
    },
    pincode: { type: String, default: '' },
    pincodeArea: { type: String, default: '' },
  },
  { _id: true }
);

const cartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
    totalAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

cartSchema.methods.recalculate = function () {
  this.totalAmount = this.items.reduce((sum, item) => {
    const addOnsTotal = (item.addOns ?? []).reduce(
      (s, a) => s + (a.unitPrice ?? 0) * (a.quantity ?? 1),
      0
    );
    return sum + item.unitPrice * item.quantity + addOnsTotal;
  }, 0);
};

module.exports = mongoose.model('Cart', cartSchema);
