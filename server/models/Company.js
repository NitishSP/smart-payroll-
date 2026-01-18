const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: { type: String, default: 'India' }
  },
  contactDetails: {
    phone: String,
    email: String,
    website: String
  },
  taxDetails: {
    pan: String,
    tan: String,
    gstin: String
  },
  pfDetails: {
    pfNumber: String,
    pfOffice: String,
    pfRegion: String
  },
  esicDetails: {
    esicNumber: String,
    esicBranch: String,
    esicRegion: String
  },
  bankDetails: {
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    branch: String
  },
  logo: String,
  officeLocations: [{
    name: String,
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    radius: { type: Number, default: 200 } // in meters
  }],
  workingDays: {
    type: [String],
    default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  },
  workingHours: {
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '18:00' }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Company', companySchema);
