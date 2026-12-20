const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    basePrice: { type: Number, required: true },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    images: [String],
    variants: [
      {
        name: String,
        sku: { type: String, unique: true, sparse: true },
        price: Number,
        images: [String],
        attributes: { type: Map, of: String }
      }
    ],
    shifts: [
      {
        label: { type: String, required: true },
        icon: { type: String, default: '🌸' },
        startTime: { type: String, required: true }, // "HH:MM" 24-hour
        endTime: { type: String, required: true },   // "HH:MM" 24-hour
        bookBefore: { type: Number, default: 0 },    // minutes before startTime
        isActive: { type: Boolean, default: true },
      }
    ],
    tags: [String],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
