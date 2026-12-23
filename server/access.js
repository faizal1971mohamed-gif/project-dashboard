const Board = require('./models/Board');

// Roles: owner (everything), editor (lists and cards), viewer (read only)
const RANK = { viewer: 1, editor: 2, owner: 3 };

const roleOf = (board, userId) =>
  String(board.owner) === String(userId)
    ? 'owner'
    : board.members.find((m) => String(m.user) === String(userId))?.role;

// loads a board and makes sure the user has at least the "min" role on it
async function boardAccess(boardId, userId, min) {
  const board = await Board.findById(boardId);
  const role = board && roleOf(board, userId);
  if (!role) throw Object.assign(new Error('Board not found'), { status: 404 });
  if (RANK[role] < RANK[min]) throw Object.assign(new Error('You do not have permission to do this'), { status: 403 });
  return { board, role };
}

module.exports = { boardAccess, roleOf };
