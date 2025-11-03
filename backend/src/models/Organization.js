import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Organization name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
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
  serviceAreaKm: {
    type: Number,
    default: 10,
    min: [1, 'Service area must be at least 1 km'],
    max: [100, 'Service area cannot exceed 100 km']
  },
  capacityPerDay: {
    type: Number,
    required: [true, 'Daily capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  foodTypes: [{
    type: String,
    enum: ['veg', 'non-veg', 'vegan', 'any']
  }],
  contactPhone: {
    type: String,
    required: [true, 'Contact phone is required'],
    match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number']
  },
  contactEmail: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  verified: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  },
  registrationNumber: {
    type: String,
    trim: true
  },
  documents: [{
    type: String,
    url: String,
    uploadedAt: Date
  }],
  stats: {
    donationsReceived: { type: Number, default: 0 },
    kgReceived: { type: Number, default: 0 },
    peopleFed: { type: Number, default: 0 }
  },
  operatingHours: {
    open: String,  // e.g., "09:00"
    close: String  // e.g., "21:00"
  }
}, {
  timestamps: true
});

// Index for geospatial queries
organizationSchema.index({ 'location.coordinates': '2dsphere' });

// Virtual for location as {lat, lng}
organizationSchema.virtual('geo').get(function() {
  if (!this.location?.coordinates) return null;
  return {
    lng: this.location.coordinates[0],
    lat: this.location.coordinates[1]
  };
});

// Ensure virtuals are included in JSON
organizationSchema.set('toJSON', { virtuals: true });
organizationSchema.set('toObject', { virtuals: true });

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;
