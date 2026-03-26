const router = require('express').Router();
const Issue  = require('../models/Issue');
const Book   = require('../models/Book');
const Member = require('../models/Member');
const { protect } = require('../middleware/auth');

const FINE_PER_DAY   = Number(process.env.FINE_PER_DAY)   || 2;
const LOAN_PERIOD    = Number(process.env.LOAN_PERIOD_DAYS) || 14;

// GET /api/issues
router.get('/', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 20, memberId, bookId } = req.query;
    const query = {};
    if (status)   query.status   = status;
    if (memberId) query.member   = memberId;
    if (bookId)   query.book     = bookId;

    // auto-flag overdue
    await Issue.updateMany(
      { status: 'issued', dueDate: { $lt: new Date() } },
      { $set: { status: 'overdue' } }
    );

    const skip = (page - 1) * limit;
    const [issues, total] = await Promise.all([
      Issue.find(query)
        .populate('book',   'title author isbn coverUrl')
        .populate('member', 'name memberId email')
        .populate('issuedBy',   'name')
        .populate('returnedTo', 'name')
        .sort({ createdAt: -1 })
        .skip(skip).limit(Number(limit)),
      Issue.countDocuments(query),
    ]);
    res.json({ issues, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/issues/overdue
router.get('/overdue', protect, async (req, res) => {
  try {
    await Issue.updateMany(
      { status: 'issued', dueDate: { $lt: new Date() } },
      { $set: { status: 'overdue' } }
    );
    const issues = await Issue.find({ status: 'overdue' })
      .populate('book',   'title author isbn')
      .populate('member', 'name memberId email phone')
      .sort({ dueDate: 1 });
    res.json(issues);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/issues  — issue a book
router.post('/', protect, async (req, res) => {
  try {
    const { bookId, memberId, notes } = req.body;

    const [book, member] = await Promise.all([
      Book.findById(bookId),
      Member.findById(memberId),
    ]);
    if (!book)   return res.status(404).json({ message: 'Book not found' });
    if (!member) return res.status(404).json({ message: 'Member not found' });
    if (book.availableCopies < 1)
      return res.status(400).json({ message: 'No copies available' });
    if (!member.isActive)
      return res.status(400).json({ message: 'Member account is inactive' });

    // Check member has < 5 active loans
    const activeCount = await Issue.countDocuments({ member: memberId, status: { $in: ['issued','overdue'] } });
    if (activeCount >= 5)
      return res.status(400).json({ message: 'Member has reached the 5-book loan limit' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + LOAN_PERIOD);

    const issue = await Issue.create({
      book: bookId, member: memberId,
      issuedBy: req.user._id,
      dueDate, notes,
    });

    // Decrement available copies & increment member's total
    book.availableCopies -= 1;
    member.totalBorrowed += 1;
    await Promise.all([book.save(), member.save()]);

    const populated = await issue.populate([
      { path: 'book',   select: 'title author isbn' },
      { path: 'member', select: 'name memberId email' },
    ]);
    res.status(201).json(populated);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT /api/issues/:id/return  — return a book
router.put('/:id/return', protect, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).populate('book member');
    if (!issue) return res.status(404).json({ message: 'Issue record not found' });
    if (issue.status === 'returned')
      return res.status(400).json({ message: 'Book already returned' });

    const now = new Date();
    issue.returnDate  = now;
    issue.returnedTo  = req.user._id;
    issue.status      = 'returned';

    // Calculate fine
    if (now > issue.dueDate) {
      const days  = Math.ceil((now - issue.dueDate) / (1000 * 60 * 60 * 24));
      issue.fine  = days * FINE_PER_DAY;
      if (issue.member) {
        issue.member.fineBalance = (issue.member.fineBalance || 0) + issue.fine;
        await issue.member.save();
      }
    }

    // Restore available copies
    if (issue.book) {
      issue.book.availableCopies += 1;
      await issue.book.save();
    }

    await issue.save();
    res.json(issue);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/issues/:id/renew
router.put('/:id/renew', protect, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (issue.status !== 'issued') return res.status(400).json({ message: 'Only active loans can be renewed' });
    if (issue.renewCount >= 2) return res.status(400).json({ message: 'Maximum renewals (2) reached' });

    const newDue = new Date(issue.dueDate);
    newDue.setDate(newDue.getDate() + LOAN_PERIOD);
    issue.dueDate    = newDue;
    issue.renewCount += 1;
    await issue.save();
    res.json(issue);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
