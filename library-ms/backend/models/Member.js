const mongoose = require('mongoose');

const MemberSchema = new mongoose.Schema({
  memberId:  { type: String, unique: true }, // auto-generated e.g. MEM-0001
  name:      { type: String, required: [true, 'Name is required'], trim: true },
  email:     {
    type: String, required: [true, 'Email is required'],
    unique: true, lowercase: true, trim: true,
  },
  phone:     { type: String, default: '' },
  address:   { type: String, default: '' },
  memberType: {
    type: String,
    enum: ['Student', 'Faculty', 'Staff', 'External'],
    default: 'Student',
  },
  department: { type: String, default: '' },
  joinDate:   { type: Date, default: Date.now },
  expiryDate: { type: Date },
  isActive:   { type: Boolean, default: true },
  fineBalance: { type: Number, default: 0 },        // outstanding fine in ₹
  totalBorrowed: { type: Number, default: 0 },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Auto-generate memberId
MemberSchema.pre('save', async function(next) {
  if (!this.memberId) {
    const count = await this.constructor.countDocuments();
    this.memberId = 'MEM-' + String(count + 1).padStart(4, '0');
  }
  next();
});

module.exports = mongoose.model('Member', MemberSchema);
