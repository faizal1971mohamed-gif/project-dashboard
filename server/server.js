const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing in server/.env');
  process.exit(1);
}
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));

app.use('/api/boards', require('./routes/boards'));
app.use('/api/lists', require('./routes/lists'));
app.use('/api/cards', require('./routes/cards'));

const dist = require('path').join(__dirname, '../client/dist');
app.use(express.static(dist));
app.get(/^\/(?!api|uploads|ws).*/, (req, res) => res.sendFile(require('path').join(dist, 'index.html')));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError', 'MulterError'].includes(err.name);
  const status = bad ? 400 : err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Server error' : err.message });
});

mongoose.connect(process.env.MONGO_URI).then(() => {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log('Server running on port ' + port));
}).catch((err) => {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
});
