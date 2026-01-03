import Fruit from '../models/Fruit.js';
import Customer from '../models/Customer.js';
import Activity from '../models/Activity.js';
import { sendBillNotification } from './emailService.js';

export const calculateRent = (fruit) => {
  const arrivalDate = new Date(fruit.createdAt);
  const now = new Date();
  const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));
  return fruit.currentBoxes * fruit.rentPerBox * monthsStored;
};

// Alias for calculateRent (for consistency with frontend naming)
export const calculateTotalRent = calculateRent;

export const calculatePendingRent = (fruit) => {
  const totalRent = calculateRent(fruit);
  const totalPaid = fruit.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
  return Math.max(0, totalRent - totalPaid);
};

export const generateMonthlyBills = async () => {
  try {
    const now = new Date();
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Find all fruits that need bill generation
    const fruits = await Fruit.find({
      currentBoxes: { $gt: 0 },
      $or: [
        { lastBillGenerated: { $exists: false } },
        { lastBillGenerated: { $lte: oneMonthAgo } },
      ],
    }).populate('customer');

    for (const fruit of fruits) {
      const pendingRent = calculatePendingRent(fruit);
      
      if (pendingRent > 0) {
        const arrivalDate = new Date(fruit.createdAt);
        const monthsStored = Math.max(1, Math.ceil((now - arrivalDate) / (1000 * 60 * 60 * 24 * 30)));

        // Try to send email notification if customer has email
        if (fruit.customer.email) {
          try {
            await sendBillNotification(
              fruit.customer.email,
              fruit.customer.name,
              fruit.name,
              pendingRent,
              {
                currentBoxes: fruit.currentBoxes,
                monthsStored,
                rentPerBox: fruit.rentPerBox,
              }
            );
          } catch (emailError) {
            console.error(`Failed to send email for fruit ${fruit._id}:`, emailError);
          }
        }

        // Update last bill generated date
        fruit.lastBillGenerated = now;
        await fruit.save();

        // Log activity
        await Activity.create({
          time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          activity: 'Bill Generated',
          customer: fruit.customer.name,
          fruit: fruit.name,
          boxes: fruit.currentBoxes,
          user: fruit.customer.user || fruit.customer._id,
        });
      }
    }

    console.log(`Generated bills for ${fruits.length} fruits`);
  } catch (error) {
    console.error('Error generating monthly bills:', error);
  }
};

