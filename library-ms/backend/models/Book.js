const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title:       { type: String, required: [true, 'Title is required'], trim: true },
  author:      { type: String, required: [true, 'Author is required'], trim: true },
  isbn:        { type: String, required: [true, 'ISBN is required'], unique: true, trim: true },
  category:    {
    type: String,
    enum: ['Fiction','Non-Fiction','Science','Technology','History','Biography',
           'Philosophy','Arts','Religion','Law','Medicine','Education','Children','Other'],
    default: 'Other',
  },
  publisher:   { type: String, trim: true, default: '' },
  publishYear: { type: Number },
  edition:     { type: String, default: '1st' },
  language:    { type: String, default: 'English' },
  pages:       { type: Number, default: 0 },
  description: { type: String, default: '' },
  coverUrl:    { type: String, default: '' },
  location:    { type: String, default: '' }, // shelf / rack number
  totalCopies: { type: Number, default: 1, min: 0 },
  availableCopies: { type: Number, default: 1, min: 0 },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Text index for search
BookSchema.index({ title: 'text', author: 'text', isbn: 'text', description: 'text' });

module.exports = mongoose.model('Book', BookSchema);
