import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['donation', 'delivery', 'receiver', 'volunteer', 'platform'],
    required: true
  },
  linkedId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  comments: {
    type: String,
    maxlength: [1000, 'Comments cannot exceed 1000 characters']
  }
}, {
  timestamps: true
});

// Indexes
feedbackSchema.index({ type: 1, linkedId: 1 });
feedbackSchema.index({ user: 1, createdAt: -1 });

const Feedback = mongoose.model('Feedback', feedbackSchema);

export default Feedback;
