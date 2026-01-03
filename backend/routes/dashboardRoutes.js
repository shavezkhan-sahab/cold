import express from 'express';
import Customer from '../models/Customer.js';
import Fruit from '../models/Fruit.js';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/authMiddleware.js';
import { calculatePendingRent } from '../utils/billGenerator.js';

const router = express.Router();

router.use(protect);

// Middleware to check if user is admin
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  next();
};

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics (Admin only)
// @access  Private (Admin)
router.get('/stats', adminOnly, async (req, res) => {
  try {
    const customers = await Customer.find({ user: req.user._id });
    const customerIds = customers.map(c => c._id);
    const fruits = await Fruit.find({ customer: { $in: customerIds } });

    const totalCustomers = customers.length;
    const totalBoxesStored = fruits.reduce((sum, f) => sum + f.currentBoxes, 0);
    
    const fruitTypes = new Set(fruits.map(f => f.name));
    const fruitTypesStored = fruitTypes.size;

    // Calculate pending rent
    let pendingRent = 0;
    for (const fruit of fruits) {
      pendingRent += calculatePendingRent(fruit);
    }

    res.json({
      totalCustomers,
      pendingRent,
      totalBoxesStored,
      fruitTypesStored,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/dashboard/activities
// @desc    Get today's activities (Admin only)
// @access  Private (Admin)
router.get('/activities', adminOnly, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const activities = await Activity.find({
      user: req.user._id,
      createdAt: {
        $gte: today,
        $lt: tomorrow,
      },
    }).sort({ createdAt: -1 });

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/dashboard/pending-rent
// @desc    Get pending rent collections (Admin only)
// @access  Private (Admin)
router.get('/pending-rent', adminOnly, async (req, res) => {
  try {
    const customers = await Customer.find({ user: req.user._id });
    const customerIds = customers.map(c => c._id);
    const fruits = await Fruit.find({ customer: { $in: customerIds } }).populate('customer');

    const collections = [];
    for (const fruit of fruits) {
      const pendingRent = calculatePendingRent(fruit);
      if (pendingRent > 0) {
        const arrivalDate = new Date(fruit.createdAt);
        const now = new Date();
        const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));

        collections.push({
          customerId: fruit.customer._id,
          customerName: fruit.customer.name,
          fruitId: fruit._id,
          fruitName: fruit.name,
          boxes: fruit.currentBoxes,
          monthsStored,
          rentPerBox: fruit.rentPerBox,
          totalRent: pendingRent,
        });
      }
    }

    res.json(collections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/dashboard/fruit-wise-boxes
// @desc    Get fruit-wise box counts (Admin only)
// @access  Private (Admin)
router.get('/fruit-wise-boxes', adminOnly, async (req, res) => {
  try {
    const customers = await Customer.find({ user: req.user._id });
    const customerIds = customers.map(c => c._id);
    const fruits = await Fruit.find({ customer: { $in: customerIds } });

    const fruitMap = {};
    fruits.forEach(fruit => {
      if (fruitMap[fruit.name]) {
        fruitMap[fruit.name] += fruit.currentBoxes;
      } else {
        fruitMap[fruit.name] = fruit.currentBoxes;
      }
    });

    const fruitWiseBoxes = Object.entries(fruitMap).map(([name, boxes]) => ({ name, boxes }));
    res.json(fruitWiseBoxes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

