const PaymentCharge = require('../models/PaymentConfig');

const getAll = async (req, res) => {
  try {
    const charges = await PaymentCharge.find().sort({ order: 1, createdAt: 1 });
    res.json(charges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getActive = async (req, res) => {
  try {
    const charges = await PaymentCharge.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.json(charges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { label, type, value, isActive, order } = req.body;
    const charge = await PaymentCharge.create({ label, type, value, isActive, order });
    res.status(201).json(charge);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const charge = await PaymentCharge.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!charge) return res.status(404).json({ message: 'Charge not found' });
    res.json(charge);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const charge = await PaymentCharge.findByIdAndDelete(req.params.id);
    if (!charge) return res.status(404).json({ message: 'Charge not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getActive, create, update, remove };
