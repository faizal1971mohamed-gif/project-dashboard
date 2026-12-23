# Project Management Dashboard

React (Vite) + Express + MongoDB. JWT login, bcrypt password hashing. Everything is saved in MongoDB.

## Features
- Boards with lists and task cards
- Drag and drop: move cards inside a list or to another list (the order is saved)
- Role-based access per board:
  - **owner**: everything, including adding or removing members and deleting the board
  - **editor**: create, edit, delete and move lists and cards
  - **viewer**: read only
- Add a member by email (they must register first)

## How to run
Needs Node.js 20.6+ and MongoDB running on `localhost:27017`.

1. `npm install`
2. `npm run dev`
3. Open http://localhost:5173, register, create a board, then add lists and cards

## API summary
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Boards: `GET/POST /api/boards`, `GET/DELETE /api/boards/:id`, `POST /api/boards/:id/members`, `DELETE /api/boards/:id/members/:userId`, `POST /api/boards/:id/lists`
- Lists: `PUT/DELETE /api/lists/:id`, `POST /api/lists/:id/cards`
- Cards: `PUT/DELETE /api/cards/:id`, `PUT /api/cards/:id/move` with `{ listId, index }`
