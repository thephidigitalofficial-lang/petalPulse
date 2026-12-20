const mongoose = require('mongoose');
const { Schema } = mongoose;

const reminderSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    occasion: {
      type: String,
      enum: ['Birthday', 'Anniversary', "Valentine's Day", "Mother's Day", "Father's Day", 'Christmas', 'New Year', 'Other'],
      required: true,
    },
    recipientName: { type: String, trim: true, default: '' },
    date: { type: Date, required: true },
    reminderDaysBefore: { type: Number, default: 7, min: 1 },
    note: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
