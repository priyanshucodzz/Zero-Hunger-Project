import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    sparse: true, // Allow multiple null values
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password by default
  },
  roles: [{
    type: String,
    enum: ['donor', 'receiver', 'volunteer', 'admin'],
    default: ['donor']
  }],
  language: {
    type: String,
    enum: ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu'],
    default: 'en'
  },
  orgId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization'
  },
  active: {
    type: Boolean,
    default: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  lastKnownLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    },
    updatedAt: Date
  },
  stats: {
    donationsCount: { type: Number, default: 0 },
    deliveriesCount: { type: Number, default: 0 },
    kgDonated: { type: Number, default: 0 },
    peopleFed: { type: Number, default: 0 }
  },
  badges: [{
    name: String,
    earnedAt: Date
  }],
  otp: {
    code: String,
    expiresAt: Date
  }
}, {
  timestamps: true
});

// Index for geospatial queries
userSchema.index({ 'lastKnownLocation.coordinates': '2dsphere' });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  if (this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to check if user has role
userSchema.methods.hasRole = function(role) {
  return this.roles.includes(role);
};

// Virtual for location as {lat, lng}
userSchema.virtual('location').get(function() {
  if (!this.lastKnownLocation?.coordinates) return null;
  return {
    lng: this.lastKnownLocation.coordinates[0],
    lat: this.lastKnownLocation.coordinates[1],
    updatedAt: this.lastKnownLocation.updatedAt
  };
});

// Ensure virtuals are included in JSON
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

const User = mongoose.model('User', userSchema);

export default User;
