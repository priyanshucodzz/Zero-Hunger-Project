import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema({
  donation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donation',
    required: true,
    unique: true // One delivery per donation
  },
  claim: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Claim',
    required: true
  },
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['assigned', 'en_route', 'picked_up', 'delivered', 'failed'],
    default: 'assigned'
  },
  route: [{
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: [Number] // [longitude, latitude]
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  eta: Date,
  proofPhotos: [{
    type: String, // URLs
    uploadedAt: Date
  }],
  receiverSignature: {
    type: String, // Base64 or URL
    signedAt: Date
  },
  receiverOtp: {
    code: String,
    verified: Boolean,
    verifiedAt: Date
  },
  failureReason: {
    type: String,
    maxlength: [200, 'Failure reason cannot exceed 200 characters']
  },
  // Timestamps for each status
  assignedAt: {
    type: Date,
    default: Date.now
  },
  enRouteAt: Date,
  pickedUpAt: Date,
  deliveredAt: Date,
  failedAt: Date
}, {
  timestamps: true
});

// Indexes
deliverySchema.index({ donation: 1 });
deliverySchema.index({ volunteer: 1, status: 1 });
deliverySchema.index({ status: 1, createdAt: -1 });

// Virtual for last known location
deliverySchema.virtual('lastLocation').get(function() {
  if (!this.route || this.route.length === 0) return null;
  const last = this.route[this.route.length - 1];
  return {
    lng: last.location.coordinates[0],
    lat: last.location.coordinates[1],
    timestamp: last.timestamp
  };
});

// Method to add location update
deliverySchema.methods.addLocationUpdate = function(lat, lng) {
  this.route.push({
    location: {
      type: 'Point',
      coordinates: [lng, lat]
    },
    timestamp: new Date()
  });
};

// Ensure virtuals are included in JSON
deliverySchema.set('toJSON', { virtuals: true });
deliverySchema.set('toObject', { virtuals: true });

const Delivery = mongoose.model('Delivery', deliverySchema);

export default Delivery;
