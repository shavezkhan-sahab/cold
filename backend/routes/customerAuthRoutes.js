import express from 'express';
import Customer from '../models/Customer.js';
import Fruit from '../models/Fruit.js';
import { protect } from '../middleware/authMiddleware.js';
import { calculatePendingRent, calculateTotalRent } from '../utils/billGenerator.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   GET /api/customer/my-fruits
// @desc    Get all fruits for logged-in customer
// @access  Private (Customer only)
router.get('/my-fruits', async (req, res) => {
  try {
    // If user is a customer, get their customer record
    if (req.user.role !== 'customer' || !req.user.customerRecord) {
      return res.status(403).json({ message: 'Access denied. Customer account required.' });
    }

    const fruits = await Fruit.find({ customer: req.user.customerRecord })
      .populate('customer', 'name phone email')
      .sort({ createdAt: -1 });

    res.json(fruits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/customer/my-profile
// @desc    Get customer's own profile
// @access  Private (Customer only)
router.get('/my-profile', async (req, res) => {
  try {
    if (req.user.role !== 'customer' || !req.user.customerRecord) {
      return res.status(403).json({ message: 'Access denied. Customer account required.' });
    }

    const customer = await Customer.findById(req.user.customerRecord);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/customer/my-fruits/:id
// @desc    Get single fruit detail for logged-in customer
// @access  Private (Customer only)
router.get('/my-fruits/:id', async (req, res) => {
  try {
    if (req.user.role !== 'customer' || !req.user.customerRecord) {
      return res.status(403).json({ message: 'Access denied. Customer account required.' });
    }

    const fruit = await Fruit.findOne({
      _id: req.params.id,
      customer: req.user.customerRecord,
    }).populate('customer', 'name phone email');

    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    res.json(fruit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/customer/my-fruits/:id/bill
// @desc    Get bill details for customer's fruit
// @access  Private (Customer only)
router.get('/my-fruits/:id/bill', async (req, res) => {
  try {
    if (req.user.role !== 'customer' || !req.user.customerRecord) {
      return res.status(403).json({ message: 'Access denied. Customer account required.' });
    }

    const fruit = await Fruit.findOne({
      _id: req.params.id,
      customer: req.user.customerRecord,
    }).populate('customer', 'name phone email');

    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    const totalRent = calculateTotalRent(fruit);
    const pendingRent = calculatePendingRent(fruit);
    const totalPaid = fruit.payments.reduce((sum, p) => sum + p.amount, 0);

    const arrivalDate = new Date(fruit.createdAt);
    const now = new Date();
    const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));

    res.json({
      fruit,
      customer: fruit.customer,
      totalRent,
      pendingRent,
      totalPaid,
      monthsStored,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/customer/summary
// @desc    Get customer summary (total rent, pending, etc.)
// @access  Private (Customer only)
router.get('/summary', async (req, res) => {
  try {
    if (req.user.role !== 'customer' || !req.user.customerRecord) {
      return res.status(403).json({ message: 'Access denied. Customer account required.' });
    }

    const fruits = await Fruit.find({ customer: req.user.customerRecord });
    const customer = await Customer.findById(req.user.customerRecord);

    const totalRent = fruits.reduce((sum, f) => sum + calculateTotalRent(f), 0);
    const totalPaid = fruits.reduce((sum, f) =>
      sum + (f.payments.reduce((pSum, p) => pSum + p.amount, 0) || 0), 0
    );
    const pendingRent = fruits.reduce((sum, f) => sum + calculatePendingRent(f), 0);
    const totalBoxes = fruits.reduce((sum, f) => sum + f.currentBoxes, 0);

    res.json({
      customer,
      totalFruits: fruits.length,
      totalBoxes,
      totalRent,
      totalPaid,
      pendingRent,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;


