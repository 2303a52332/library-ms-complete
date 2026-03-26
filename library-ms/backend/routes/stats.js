const router  = require('express').Router();
const Book    = require('../models/Book');
const Member  = require('../models/Member');
const Issue   = require('../models/Issue');
const { protect } = require('../middleware/auth');

// GET /api/stats  — dashboard summary
router.get('/', protect, async (req, res) => {
  try {
    await Issue.updateMany(
      { status: 'issued', dueDate: { $lt: new Date() } },
      { $set: { status: 'overdue' } }
    );

    const [
      totalBooks, totalMembers, totalAvailable,
      activeLoans, overdueLoans, returnedToday,
      recentIssues, categoryStats,
    ] = await Promise.all([
      Book.countDocuments(),
      Member.countDocuments({ isActive: true }),
      Book.aggregate([{ $group: { _id: null, sum: { $sum: '$availableCopies' } } }]),
      Issue.countDocuments({ status: 'issued' }),
      Issue.countDocuments({ status: 'overdue' }),
      Issue.countDocuments({
        status: 'returned',
        returnDate: { $gte: new Date(new Date().setHours(0,0,0,0)) },
      }),
      Issue.find({ status: { $in: ['issued','overdue'] } })
        .populate('book',   'title author isbn')
        .populate('member', 'name memberId')
        .sort({ createdAt: -1 }).limit(8),
      Book.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      totalBooks,
      totalMembers,
      totalAvailable: totalAvailable[0]?.sum || 0,
      activeLoans,
      overdueLoans,
      returnedToday,
      recentIssues,
      categoryStats,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
