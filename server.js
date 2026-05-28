const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'emails.json');
const MAX_TESTERS = 200;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const loadEmails = () => {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) || [];
  } catch (err) {
    console.error('Failed to read stored emails:', err);
    return [];
  }
};

const saveEmails = (emails) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(emails, null, 2), 'utf8');
};

app.get('/count', (req, res) => {
  const emails = loadEmails();
  res.json({ count: emails.length, max: MAX_TESTERS });
});

app.post('/subscribe', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  const emails = loadEmails();
  if (emails.length >= MAX_TESTERS) {
    return res.status(400).json({ success: false, message: 'Signup is full. The first 200 testers are already registered.' });
  }
  if (emails.includes(email)) {
    return res.json({ success: true, message: 'You are already on the list!', count: emails.length, max: MAX_TESTERS });
  }

  emails.push(email);
  saveEmails(emails);
  res.json({ success: true, message: 'Thanks! Your email has been saved for the first 200 testers.', count: emails.length, max: MAX_TESTERS });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Email signup site running at http://localhost:${PORT}`);
});
