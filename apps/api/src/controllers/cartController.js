const Cart = require('../models/Cart');
const AddOn = require('../models/AddOn');

const populate = [
  { path: 'items.product', select: 'name images basePrice isActive' },
  { path: 'items.addOns.addOn', select: 'name price image category' },
];

// GET /api/cart/:userId
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.params.userId }).populate(populate).lean();
    // const updatedCart = {...cart}
    cart.items.reverse()
    if (!cart) {
      cart = await Cart.create({ user: req.params.userId, items: [], totalAmount: 0 });
    }
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/cart/:userId/items  — body: { productId, variantId?, variantName?, quantity, unitPrice, addOns?, slot?, pincode?, pincodeArea? }
const addItem = async (req, res) => {
  try {
    const { productId, variantId, variantName, quantity, unitPrice, addOns, slot, pincode, pincodeArea } = req.body;

    if (!pincode) {
      return res.status(400).json({ message: 'Delivery pincode is required' });
    }

    let cart = await Cart.findOne({ user: req.params.userId });
    if (!cart) {
      cart = new Cart({ user: req.params.userId, items: [] });
    }

    // Match by product + variant + slot date + shift + pincode — each unique combo is a separate line item
    const existing = cart.items.find(
      item =>
        item.product.toString() === productId &&
        (variantId ? item.variantId?.toString() === variantId : !item.variantId) &&
        (item.slot?.date ?? '') === (slot?.date ?? '') &&
        (item.slot?.shiftName ?? '') === (slot?.shiftName ?? '') &&
        (item.pincode ?? '') === (pincode ?? '')
    );

    if (existing) {
      existing.quantity += quantity ?? 1;
    } else {
      cart.items.push({
        product: productId,
        variantId: variantId ?? null,
        variantName: variantName ?? '',
        quantity: quantity ?? 1,
        unitPrice,
        addOns: Array.isArray(addOns) ? addOns : [],
        slot: slot ?? {},
        pincode: pincode ?? '',
        pincodeArea: pincodeArea ?? '',
      });
    }

    cart.recalculate();
    await cart.save();
    await cart.populate(populate);
    res.status(201).json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/cart/:userId/items/:itemId  — body: { quantity?, slot?, addOns? }
const updateItem = async (req, res) => {
  try {
    const { quantity, slot, addOns } = req.body;

    const cart = await Cart.findOne({ user: req.params.userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found in cart' });

    if (quantity !== undefined) {
      if (quantity < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });
      item.quantity = quantity;
    }
    if (slot !== undefined) {
      item.slot = {
        date: slot.date ?? item.slot.date,
        shiftName: slot.shiftName ?? item.slot.shiftName,
        startTime: slot.startTime ?? item.slot.startTime,
        endTime: slot.endTime ?? item.slot.endTime,
      };
    }
    if (addOns !== undefined) {
      item.addOns = Array.isArray(addOns) ? addOns : [];
    }

    cart.recalculate();
    await cart.save();
    await cart.populate(populate);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/cart/:userId/items/:itemId
const removeItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.params.userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.items = cart.items.filter(item => item._id.toString() !== req.params.itemId);
    cart.recalculate();
    await cart.save();
    await cart.populate(populate);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/cart/:userId  — clear entire cart
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.params.userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();
    res.json({ message: 'Cart cleared', cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/cart/:userId/items/:itemId/addons — body: { addOnId, quantity? }
const addItemAddOn = async (req, res) => {
  try {
    const { addOnId, quantity = 1 } = req.body;
    if (!addOnId) return res.status(400).json({ message: 'addOnId is required' });

    const addon = await AddOn.findById(addOnId);
    if (!addon || !addon.isActive) return res.status(404).json({ message: 'Add-on not found or inactive' });

    const cart = await Cart.findOne({ user: req.params.userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found in cart' });

    const existing = item.addOns.find(a => a.addOn.toString() === addOnId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      item.addOns.push({ addOn: addOnId, name: addon.name, quantity, unitPrice: addon.price });
    }

    cart.recalculate();
    await cart.save();
    await cart.populate(populate);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/cart/:userId/items/:itemId/addons/:addOnItemId — body: { quantity }
const updateItemAddOn = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) return res.status(400).json({ message: 'quantity must be >= 1' });

    const cart = await Cart.findOne({ user: req.params.userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found in cart' });

    const addOnItem = item.addOns.id(req.params.addOnItemId);
    if (!addOnItem) return res.status(404).json({ message: 'Add-on not found in item' });

    addOnItem.quantity = quantity;
    cart.recalculate();
    await cart.save();
    await cart.populate(populate);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/cart/:userId/items/:itemId/addons/:addOnItemId
const removeItemAddOn = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.params.userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found in cart' });

    item.addOns = item.addOns.filter(a => a._id.toString() !== req.params.addOnItemId);

    cart.recalculate();
    await cart.save();
    await cart.populate(populate);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, addItemAddOn, updateItemAddOn, removeItemAddOn };
