const fs = require('fs');
const crypto = require('crypto');

if (!fs.existsSync('server/.env')) {
  const text = fs.readFileSync('server/.env.example', 'utf8')
    .replace('change_this_to_a_long_random_text', crypto.randomBytes(32).toString('hex'));
  fs.writeFileSync('server/.env', text);
  console.log('Created server/.env');
}
