import mongoose from 'mongoose';

const activitySchema = mongoose.Schema(
  {
    time: {
      type: String,
      required: true,
    },
    activity: {
      type: String,
      required: true,
    },
    customer: {
      type: String,
      required: true,
    },
    fruit: {
      type: String,
    },
    boxes: {
      type: Number,
      default: 0,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Activity = mongoose.model('Activity', activitySchema);

export default Activity;


