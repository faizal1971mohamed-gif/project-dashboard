const router = require('express').Router();
const List = require('../models/List');
const Card = require('../models/Card');
const { boardAccess } = require('../access');

router.use(require('../middleware/auth'));
const text = (v) => (typeof v === 'string' ? v.trim() : '');

// finds the list and checks the user may edit its board
async function editableList(req) {
  const list = await List.findById(req.params.id);
  if (!list) throw Object.assign(new Error('List not found'), { status: 404 });
  await boardAccess(list.board, req.userId, 'editor');
  return list;
}

router.put('/:id', async (req, res) => {
  const list = await editableList(req);
  if (!text(req.body?.title)) return res.status(400).json({ message: 'List title is required' });
  list.title = req.body.title;
  await list.save();
  res.json(list);
});

router.delete('/:id', async (req, res) => {
  const list = await editableList(req);
  await Card.deleteMany({ list: list._id });
  await list.deleteOne();
  res.json({ message: 'List deleted' });
});

router.post('/:id/cards', async (req, res) => {
  const list = await editableList(req);
  if (!text(req.body?.title)) return res.status(400).json({ message: 'Card title is required' });
  const position = await Card.countDocuments({ list: list._id });
  const description = typeof req.body.description === 'string' ? req.body.description : '';
  res.status(201).json(await Card.create({ board: list.board, list: list._id, title: req.body.title, description, position }));
});

module.exports = router;
