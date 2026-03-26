const router = require('express').Router();
const Book   = require('../models/Book');
const { protect } = require('../middleware/auth');

// GET /api/books  — list with search & filters
router.get('/', protect, async (req, res) => {
  try {
    const { search, category, available, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) query.$text = { $search: search };
    if (category) query.category = category;
    if (available === 'true')  query.availableCopies = { $gt: 0 };
    if (available === 'false') query.availableCopies = 0;

    const skip  = (page - 1) * limit;
    const [books, total] = await Promise.all([
      Book.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Book.countDocuments(query),
    ]);
    res.json({ books, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/books/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/books
router.post('/', protect, async (req, res) => {
  try {
    const book = await Book.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json(book);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT /api/books/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE /api/books/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
