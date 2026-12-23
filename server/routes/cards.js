const router = require('express').Router();
const Card = require('../models/Card');
const List = require('../models/List');
const { boardAccess } = require('../access');

router.use(require('../middleware/auth'));

async function editableCard(req) {
  const card = await Card.findById(req.params.id);
  if (!card) throw Object.assign(new Error('Card not found'), { status: 404 });
  await boardAccess(card.board, req.userId, 'editor');
  return card;
}

router.put('/:id', async (req, res) => {
  const card = await editableCard(req);
  const { title, description } = req.body || {};
  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) return res.status(400).json({ message: 'Card title is required' });
    card.title = title;
  }
  if (typeof description === 'string') card.description = description;
  await card.save();
  res.json(card);
});

router.delete('/:id', async (req, res) => {
  const card = await editableCard(req);
  await card.deleteOne();
  res.json({ message: 'Card deleted' });
});

// drag and drop: put the card into list "listId" at position "index", then renumber both lists
router.put('/:id/move', async (req, res) => {
  const card = await editableCard(req);
  const { listId, index } = req.body || {};
  const target = await List.findById(listId);
  if (!target || String(target.board) !== String(card.board)) return res.status(400).json({ message: 'Invalid list' });
  const at = Number.isInteger(index) && index > 0 ? index : 0;

  const destination = (await Card.find({ list: target._id, _id: { $ne: card._id } }).sort('position')).map((c) => c.id);
  destination.splice(Math.min(at, destination.length), 0, card.id);
  const ops = destination.map((id, position) => ({ updateOne: { filter: { _id: id }, update: { position, list: target._id } } }));

  if (String(card.list) !== String(target._id)) {
    const source = (await Card.find({ list: card.list, _id: { $ne: card._id } }).sort('position')).map((c) => c.id);
    source.forEach((id, position) => ops.push({ updateOne: { filter: { _id: id }, update: { position } } }));
  }
  await Card.bulkWrite(ops);
  res.json({ message: 'Card moved' });
});

module.exports = router;
