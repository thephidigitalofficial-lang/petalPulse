const Wishlist = require('../models/Wishlist');

const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.params.userId }).populate('products');
    res.json(wishlist || { user: req.params.userId, products: [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleItem = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId required' });

    let wishlist = await Wishlist.findOne({ user: req.params.userId });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.params.userId, products: [] });
    }

    const idx = wishlist.products.findIndex((id) => id.toString() === productId);
    const added = idx === -1;
    if (added) {
      wishlist.products.push(productId);
    } else {
      wishlist.products.splice(idx, 1);
    }

    await wishlist.save();
    const populated = await wishlist.populate('products');
    res.json({ ...populated.toObject(), added });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getWishlist, toggleItem };
