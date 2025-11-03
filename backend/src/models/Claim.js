import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donation',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  rejectionReason: {
    type: String,
    maxlength: [200, 'Rejection reason cannot exceed 200 characters']
  },
  approvedAt: Date,
  rejectedAt: Date,
  cancelledAt: Date
}, {
  timestamps: true
});

// Indexes
claimSchema.index({ donation: 1, receiver: 1 }, { unique: true }); // One claim per receiver per donation
claimSchema.index({ donation: 1, status: 1 });
claimSchema.index({ receiver: 1, createdAt: -1 });

const Claim = mongoose.model('Claim', claimSchema);

export default Claim;
