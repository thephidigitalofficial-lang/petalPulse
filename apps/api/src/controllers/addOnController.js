const AddOn = require('../models/AddOn');

const getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === 'true') filter.isActive = true;
    const addOns = await AddOn.find(filter).populate('category').sort({ createdAt: -1 });
    res.json(addOns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getActive = async (req, res) => {
  try {
    const addOns = await AddOn.find({ isActive: true }).populate('category').sort({ createdAt: -1 });
    res.json(addOns);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const addOn = await AddOn.findById(req.params.id).populate('category');
    if (!addOn) return res.status(404).json({ message: 'Add-on not found' });
    res.json(addOn);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { name, description, price, image, isActive, category } = req.body;
    const addOn = await AddOn.create({ name, description, price, image, isActive, category: category || null });
    res.status(201).json(await addOn.populate('category'));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const addOn = await AddOn.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!addOn) return res.status(404).json({ message: 'Add-on not found' });
    res.json(addOn);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const addOn = await AddOn.findByIdAndDelete(req.params.id);
    if (!addOn) return res.status(404).json({ message: 'Add-on not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getActive, getOne, create, update, remove };
