const router = require('express').Router();
const Member = require('../models/Member');
const Issue  = require('../models/Issue');
const { protect } = require('../middleware/auth');

// GET /api/members
router.get('/', protect, async (req, res) => {
  try {
    const { search, memberType, active, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [
      { name:     { $regex: search, $options: 'i' } },
      { email:    { $regex: search, $options: 'i' } },
      { memberId: { $regex: search, $options: 'i' } },
    ];
    if (memberType) query.memberType = memberType;
    if (active !== undefined) query.isActive = active === 'true';

    const skip = (page - 1) * limit;
    const [members, total] = await Promise.all([
      Member.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Member.countDocuments(query),
    ]);
    res.json({ members, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/members/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    // attach active loans
    const loans = await Issue.find({ member: member._id, status: { $in: ['issued','overdue'] } })
      .populate('book', 'title author isbn');
    res.json({ ...member.toObject(), activeLoans: loans });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/members
router.post('/', protect, async (req, res) => {
  try {
    const member = await Member.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json(member);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT /api/members/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const member = await Member.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE /api/members/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const active = await Issue.countDocuments({ member: req.params.id, status: { $in: ['issued','overdue'] } });
    if (active > 0) return res.status(400).json({ message: 'Member has active loans — cannot delete' });
    await Member.findByIdAndDelete(req.params.id);
    res.json({ message: 'Member deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
