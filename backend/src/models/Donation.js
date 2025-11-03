import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  foodType: {
    type: String,
    required: [true, 'Food type is required'],
    trim: true,
    maxlength: [200, 'Food type cannot exceed 200 characters']
  },
  veg: {
    type: Boolean,
    default: true
  },
  quantityKg: {
    type: Number,
    required: [true, 'Quantity in kg is required'],
    min: [0.1, 'Quantity must be at least 0.1 kg']
  },
  servings: {
    type: Number,
    min: [1, 'Servings must be at least 1']
  },
  readyAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: [true, 'Expiry time is required']
  },
  pickupAddress: {
    type: String,
    required: [true, 'Pickup address is required'],
    trim: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      index: '2dsphere'
    }
  },
  packaged: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  photos: [{
    type: String // URLs to uploaded photos
  }],
  status: {
    type: String,
    enum: ['open', 'claimed', 'assigned', 'picked_up', 'delivered', 'cancelled', 'expired'],
    default: 'open'
  },
  cancelReason: {
    type: String,
    maxlength: [200, 'Cancel reason cannot exceed 200 characters']
  },
  // Tracking
  claimedAt: Date,
  assignedAt: Date,
  pickedUpAt: Date,
  deliveredAt: Date,
  cancelledAt: Date
}, {
  timestamps: true
});

// Index for geospatial queries
donationSchema.index({ 'location.coordinates': '2dsphere' });
donationSchema.index({ status: 1, expiresAt: 1 });
donationSchema.index({ donor: 1, createdAt: -1 });

// Virtual for location as {lat, lng}
donationSchema.virtual('geo').get(function() {
  if (!this.location?.coordinates) return null;
  return {
    lng: this.location.coordinates[0],
    lat: this.location.coordinates[1]
  };
});

// Virtual to check if expired
donationSchema.virtual('isExpired').get(function() {
  return this.expiresAt < new Date();
});

// Auto-expire donations
donationSchema.pre('save', function(next) {
  if (this.status === 'open' && this.isExpired) {
    this.status = 'expired';
  }
  next();
});

// Ensure virtuals are included in JSON
donationSchema.set('toJSON', { virtuals: true });
donationSchema.set('toObject', { virtuals: true });

const Donation = mongoose.model('Donation', donationSchema);

export default Donation;
