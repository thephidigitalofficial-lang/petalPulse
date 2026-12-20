const Address = require('../models/Address');

// GET /api/users/:userId/address
const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.params.userId });
    res.json(addresses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/users/:userId/address
const addAddress = async (req, res) => {
  try {
    const { isDefault } = req.body;

    // If new address is default, unset existing default
    if (isDefault) {
      await Address.updateMany({ user: req.params.userId }, { isDefault: false });
    }

    const address = await Address.create({ ...req.body, user: req.params.userId });
    res.status(201).json(address);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/:userId/address/:addressId
const updateAddress = async (req, res) => {
  try {
    if (req.body.isDefault) {
      await Address.updateMany({ user: req.params.userId }, { isDefault: false });
    }

    const address = await Address.findOneAndUpdate(
      { _id: req.params.addressId, user: req.params.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!address) return res.status(404).json({ message: 'Address not found' });
    res.json(address);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/users/:userId/address/:addressId
const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({ _id: req.params.addressId, user: req.params.userId });
    if (!address) return res.status(404).json({ message: 'Address not found' });
    res.json({ message: 'Address deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAddresses, addAddress, updateAddress, deleteAddress };
