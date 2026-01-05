const express = require('express');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');

const app = express();

// ----- MongoDB connection -----
mongoose.connect('mongodb://mongo:27017/student-registration', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const selectionSchema = new mongoose.Schema({
  studentName: String,
  selectedCourses: [String],
  createdAt: { type: Date, default: Date.now },
});

const Selection = mongoose.model('Selection', selectionSchema);

// ----- Middleware -----
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ----- View engine (EJS) -----
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ----- Home route -> dashboard page -----
app.get('/', (req, res) => {
  res.render('dashboard', { name: 'Student', active: 'dashboard' });
});

// Home route -> dashboard page
app.get('/', (req, res) => {
  res.render('dashboard', { name: 'Student', active: 'dashboard' });
});

// Login page
app.get('/login', (req, res) => {
  res.render('login', { active: 'login' });
});

// Register page
app.get('/register', (req, res) => {
  res.render('register', { active: 'register' });
});



// ----- API: save course selection -----
app.post('/api/save-selection', async (req, res) => {
  try {
    const { studentName, selectedCourses } = req.body;

    if (!Array.isArray(selectedCourses) || selectedCourses.length === 0) {
      return res.status(400).json({ error: 'No courses selected' });
    }

    // 1) Save to MongoDB
    const doc = new Selection({
      studentName: studentName || 'Anonymous',
      selectedCourses,
    });
    await doc.save();

    // 2) Also save to selections.json file
    const filePath = path.join(__dirname, 'selections.json');
    let data = [];
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      data = JSON.parse(raw);
    } catch (e) {
      data = [];
    }

    data.push({
      studentName: studentName || 'Anonymous',
      selectedCourses,
      timestamp: new Date().toISOString(),
    });

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    res.json({ ok: true });
  } catch (err) {
    console.error('Error saving selection:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ----- API: get recent selections for dashboard -----
app.get('/api/selections', async (req, res) => {
  try {
    const items = await Selection.find().sort({ createdAt: -1 }).limit(20);
    return res.json(items);
  } catch (err) {
    console.error('Error reading selections:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ----- Start server -----
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
