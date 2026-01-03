import express from 'express';
import Fruit from '../models/Fruit.js';
import Customer from '../models/Customer.js';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/authMiddleware.js';
import { calculateRent, calculatePendingRent } from '../utils/billGenerator.js';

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

// @route   GET /api/fruits/customer/:customerId
// @desc    Get all fruits for a customer
// @access  Private
router.get('/customer/:customerId', async (req, res) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.customerId, user: req.user._id });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const fruits = await Fruit.find({ customer: req.params.customerId });
    res.json(fruits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/fruits/:id
// @desc    Get single fruit
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const fruit = await Fruit.findById(req.params.id).populate('customer');
    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    // Verify customer belongs to user
    const customer = await Customer.findOne({ _id: fruit.customer._id, user: req.user._id });
    if (!customer) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(fruit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/fruits
// @desc    Create new fruit (Admin only)
// @access  Private (Admin)
router.post('/', adminOnly, async (req, res) => {
  try {
    const { name, totalBoxes, currentBoxes, rentPerBox, chamber, customerId } = req.body;

    if (!name || !totalBoxes || !customerId) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const customer = await Customer.findOne({ _id: customerId, user: req.user._id });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const fruit = await Fruit.create({
      name,
      totalBoxes: parseInt(totalBoxes),
      currentBoxes: parseInt(currentBoxes || totalBoxes),
      rentPerBox: parseFloat(rentPerBox || 30),
      chamber: chamber || '1',
      customer: customerId,
    });

    // Log activity
    await Activity.create({
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      activity: 'New Arrival',
      customer: customer.name,
      fruit: name,
      boxes: fruit.currentBoxes,
      user: req.user._id,
    });

    res.status(201).json(fruit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/fruits/:id
// @desc    Update fruit (Admin only)
// @access  Private (Admin)
router.put('/:id', adminOnly, async (req, res) => {
  try {
    const fruit = await Fruit.findById(req.params.id).populate('customer');
    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    const customer = await Customer.findOne({ _id: fruit.customer._id, user: req.user._id });
    if (!customer) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    fruit.name = req.body.name || fruit.name;
    fruit.totalBoxes = req.body.totalBoxes !== undefined ? parseInt(req.body.totalBoxes) : fruit.totalBoxes;
    fruit.currentBoxes = req.body.currentBoxes !== undefined ? parseInt(req.body.currentBoxes) : fruit.currentBoxes;
    fruit.rentPerBox = req.body.rentPerBox !== undefined ? parseFloat(req.body.rentPerBox) : fruit.rentPerBox;
    fruit.chamber = req.body.chamber !== undefined ? req.body.chamber : fruit.chamber;

    const updatedFruit = await fruit.save();
    res.json(updatedFruit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/fruits/:id
// @desc    Delete fruit (Admin only)
// @access  Private (Admin)
router.delete('/:id', adminOnly, async (req, res) => {
  try {
    const fruit = await Fruit.findById(req.params.id).populate('customer');
    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    const customer = await Customer.findOne({ _id: fruit.customer._id, user: req.user._id });
    if (!customer) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Fruit.deleteOne({ _id: req.params.id });
    res.json({ message: 'Fruit deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/fruits/:id/withdraw
// @desc    Withdraw boxes (Admin only)
// @access  Private (Admin)
router.post('/:id/withdraw', adminOnly, async (req, res) => {
  try {
    const { boxes, months } = req.body;
    const fruit = await Fruit.findById(req.params.id).populate('customer');

    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    const customer = await Customer.findOne({ _id: fruit.customer._id, user: req.user._id });
    if (!customer) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (parseInt(boxes) > fruit.currentBoxes) {
      return res.status(400).json({ message: 'Cannot withdraw more boxes than available' });
    }

    const rent = parseInt(boxes) * fruit.rentPerBox * parseInt(months || 1);
    fruit.currentBoxes = Math.max(0, fruit.currentBoxes - parseInt(boxes));
    fruit.transactions.push({
      boxes: parseInt(boxes),
      months: parseInt(months || 1),
      rent,
    });

    await fruit.save();

    // Log activity
    await Activity.create({
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      activity: 'Withdrawal',
      customer: customer.name,
      fruit: fruit.name,
      boxes: parseInt(boxes),
      user: req.user._id,
    });

    res.json(fruit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/fruits/:id/payment
// @desc    Add payment (Admin only)
// @access  Private (Admin)
router.post('/:id/payment', adminOnly, async (req, res) => {
  try {
    const { amount } = req.body;
    const fruit = await Fruit.findById(req.params.id).populate('customer');

    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    const customer = await Customer.findOne({ _id: fruit.customer._id, user: req.user._id });
    if (!customer) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    fruit.payments.push({
      amount: parseFloat(amount),
    });

    await fruit.save();
    res.json(fruit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/fruits/:id/bill
// @desc    Get bill details
// @access  Private
router.get('/:id/bill', async (req, res) => {
  try {
    const fruit = await Fruit.findById(req.params.id).populate('customer');

    if (!fruit) {
      return res.status(404).json({ message: 'Fruit not found' });
    }

    const customer = await Customer.findOne({ _id: fruit.customer._id, user: req.user._id });
    if (!customer) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const totalRent = calculateRent(fruit);
    const pendingRent = calculatePendingRent(fruit);
    const totalPaid = fruit.payments.reduce((sum, p) => sum + p.amount, 0);

    const arrivalDate = new Date(fruit.createdAt);
    const now = new Date();
    const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));

    res.json({
      fruit,
      customer,
      totalRent,
      pendingRent,
      totalPaid,
      monthsStored,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

