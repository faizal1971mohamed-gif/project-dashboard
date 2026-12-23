const router = require('express').Router();
const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');
const User = require('../models/User');
const { boardAccess, roleOf } = require('../access');

router.use(require('../middleware/auth'));
const text = (v) => (typeof v === 'string' ? v.trim() : '');

router.get('/', async (req, res) => {
  const boards = await Board.find({ $or: [{ owner: req.userId }, { 'members.user': req.userId }] }).sort('-createdAt');
  res.json(boards.map((b) => ({ _id: b._id, name: b.name, role: roleOf(b, req.userId) })));
});

router.post('/', async (req, res) => {
  if (!text(req.body?.name)) return res.status(400).json({ message: 'Board name is required' });
  const board = await Board.create({ name: req.body.name, owner: req.userId });
  res.status(201).json({ _id: board._id, name: board.name, role: 'owner' });
});

router.get('/:id', async (req, res) => {
  const { board, role } = await boardAccess(req.params.id, req.userId, 'viewer');
  await board.populate([{ path: 'owner', select: 'name' }, { path: 'members.user', select: 'name email' }]);
  const [lists, cards] = await Promise.all([
    List.find({ board: board._id }).sort('position'),
    Card.find({ board: board._id }).sort('position'),
  ]);
  res.json({
    board: {
      _id: board._id,
      name: board.name,
      role,
      owner: board.owner,
      members: board.members.filter((m) => m.user).map((m) => ({ user: m.user, role: m.role })),
    },
    lists: lists.map((l) => ({ _id: l._id, title: l.title, cards: cards.filter((c) => String(c.list) === String(l._id)) })),
  });
});

router.delete('/:id', async (req, res) => {
  const { board } = await boardAccess(req.params.id, req.userId, 'owner');
  await Promise.all([Card.deleteMany({ board: board._id }), List.deleteMany({ board: board._id })]);
  await board.deleteOne();
  res.json({ message: 'Board deleted' });
});

router.post('/:id/members', async (req, res) => {
  const { board } = await boardAccess(req.params.id, req.userId, 'owner');
  const { email, role } = req.body || {};
  if (typeof email !== 'string' || !['editor', 'viewer'].includes(role)) {
    return res.status(400).json({ message: 'email and role (editor or viewer) are required' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) return res.status(404).json({ message: 'No user with that email' });
  if (String(user._id) === String(board.owner)) return res.status(400).json({ message: 'The owner is already on the board' });
  const existing = board.members.find((m) => String(m.user) === String(user._id));
  if (existing) existing.role = role;
  else board.members.push({ user: user._id, role });
  await board.save();
  res.status(201).json({ message: 'Member saved' });
});

router.delete('/:id/members/:userId', async (req, res) => {
  const { board } = await boardAccess(req.params.id, req.userId, 'owner');
  await Board.updateOne({ _id: board._id }, { $pull: { members: { user: req.params.userId } } });
  res.json({ message: 'Member removed' });
});

router.post('/:id/lists', async (req, res) => {
  const { board } = await boardAccess(req.params.id, req.userId, 'editor');
  if (!text(req.body?.title)) return res.status(400).json({ message: 'List title is required' });
  const position = await List.countDocuments({ board: board._id });
  res.status(201).json(await List.create({ board: board._id, title: req.body.title, position }));
});

module.exports = router;
