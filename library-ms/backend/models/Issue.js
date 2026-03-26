const mongoose = require('mongoose');

const IssueSchema = new mongoose.Schema({
  book:      { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  member:    { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  issuedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  returnedTo:{ type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issueDate: { type: Date, default: Date.now },
  dueDate:   { type: Date, required: true },
  returnDate:{ type: Date },
  status: {
    type: String,
    enum: ['issued', 'returned', 'overdue', 'lost'],
    default: 'issued',
  },
  renewCount:{ type: Number, default: 0 },
  fine:      { type: Number, default: 0 },
  finePaid:  { type: Boolean, default: false },
  notes:     { type: String, default: '' },
}, { timestamps: true });

// Auto-mark overdue
IssueSchema.methods.checkOverdue = function() {
  if (this.status === 'issued' && new Date() > this.dueDate) {
    this.status = 'overdue';
    const days = Math.floor((new Date() - this.dueDate) / (1000 * 60 * 60 * 24));
    this.fine = days * 2; // ₹2 per day
  }
  return this;
};

module.exports = mongoose.model('Issue', IssueSchema);
