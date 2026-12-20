const AddOnCategory = require('../models/AddOnCategory');

const getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === 'true') filter.isActive = true;
    const categories = await AddOnCategory.find(filter).sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const category = await AddOnCategory.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Add-on category not found' });
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { name, description, image, isActive } = req.body;
    let { slug } = req.body;
    if (!slug && name) slug = name.replace(/\s+/g, '-').toLowerCase();
    const category = await AddOnCategory.create({ name, slug, description, image, isActive });
    res.status(201).json(category);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const category = await AddOnCategory.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) return res.status(404).json({ message: 'Add-on category not found' });
    res.json(category);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const category = await AddOnCategory.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Add-on category not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove };
