import mongoose from 'mongoose';

const transactionSchema = mongoose.Schema({
  date: {
    type: Date,
    default: Date.now,
  },
  boxes: {
    type: Number,
    required: true,
  },
  months: {
    type: Number,
    required: true,
  },
  rent: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    enum: ['withdrawal'],
    default: 'withdrawal',
  },
});

const paymentSchema = mongoose.Schema({
  date: {
    type: Date,
    default: Date.now,
  },
  amount: {
    type: Number,
    required: true,
  },
});

const fruitSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    totalBoxes: {
      type: Number,
      required: true,
    },
    currentBoxes: {
      type: Number,
      required: true,
    },
    rentPerBox: {
      type: Number,
      required: true,
      default: 30,
    },
    chamber: {
      type: String,
      default: '1',
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    transactions: [transactionSchema],
    payments: [paymentSchema],
    lastBillGenerated: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Fruit = mongoose.model('Fruit', fruitSchema);

export default Fruit;


