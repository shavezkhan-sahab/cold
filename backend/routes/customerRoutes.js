import express from 'express';
import Customer from '../models/Customer.js';
import Fruit from '../models/Fruit.js';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Middleware to check if user is admin
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
};

// @route   GET /api/customers
// @desc    Get all customers (Admin only)
// @access  Private (Admin)
router.get('/', adminOnly, async (req, res) => {
  try {
    const customers = await Customer.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/customers/:id
// @desc    Get single customer (Admin only)
// @access  Private (Admin)
router.get('/:id', adminOnly, async (req, res) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, user: req.user._id });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/customers
// @desc    Create new customer (Admin only)
// @access  Private (Admin)
router.post('/', adminOnly, async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: 'Please provide name and phone' });
    }

    const customer = await Customer.create({
      name,
      phone,
      address: address || '',
      user: req.user._id,
    });

    // Log activity
    await Activity.create({
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      activity: 'New Customer',
      customer: name,
      user: req.user._id,
    });

    res.status(201).json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/customers/:id
// @desc    Update customer (Admin only)
// @access  Private (Admin)
router.put('/:id', adminOnly, async (req, res) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, user: req.user._id });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    customer.name = req.body.name || customer.name;
    customer.phone = req.body.phone || customer.phone;
    customer.address = req.body.address !== undefined ? req.body.address : customer.address;

    const updatedCustomer = await customer.save();
    res.json(updatedCustomer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/customers/:id
// @desc    Delete customer (Admin only)
// @access  Private (Admin)
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, user: req.user._id });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Delete all fruits associated with this customer
    await Fruit.deleteMany({ customer: customer._id });
    await Customer.deleteOne({ _id: customer._id });

    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

