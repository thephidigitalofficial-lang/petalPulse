const mongoose = require('mongoose');
const { Schema } = mongoose;

const addOnSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    category: { type: Schema.Types.ObjectId, ref: 'AddOnCategory', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AddOn', addOnSchema);
