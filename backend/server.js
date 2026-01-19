const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors({
  origin: ['http://localhost:8000', 'http://127.0.0.1:8000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Data storage paths
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PAPERS_FILE = path.join(DATA_DIR, 'papers.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize data files
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}
if (!fs.existsSync(PAPERS_FILE)) {
  fs.writeFileSync(PAPERS_FILE, JSON.stringify([]));
}

// Helper functions
const readUsersFile = () => {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users file:', error);
    return [];
  }
};

const writeUsersFile = (users) => {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error writing users file:', error);
  }
};

const readPapersFile = () => {
  try {
    const data = fs.readFileSync(PAPERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading papers file:', error);
    return [];
  }
};

const writePapersFile = (papers) => {
  try {
    fs.writeFileSync(PAPERS_FILE, JSON.stringify(papers, null, 2));
  } catch (error) {
    console.error('Error writing papers file:', error);
  }
};

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Exam Crafter Backend API is running' });
});

// User Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const users = readUsersFile();

    // Check if user already exists
    if (users.find(user => user.email === email)) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      lastLogin: null
    };

    users.push(newUser);
    writeUsersFile(users);

    // Generate JWT token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt
      },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = readUsersFile();
    const user = users.find(u => u.email === email);

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();
    writeUsersFile(users);

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        lastLogin: user.lastLogin
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get User Profile
app.get('/api/auth/profile', authenticateToken, (req, res) => {
  try {
    const users = readUsersFile();
    const user = users.find(u => u.id === req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save Question Paper
app.post('/api/papers', authenticateToken, (req, res) => {
  try {
    const { title, description, questions, parameters } = req.body;

    if (!title || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: 'Title and questions are required' });
    }

    const papers = readPapersFile();
    
    const newPaper = {
      id: Date.now().toString(),
      userId: req.user.id,
      title,
      description: description || '',
      questions,
      parameters: parameters || {},
      createdAt: new Date().toISOString(),
      downloadCount: 0
    };

    papers.push(newPaper);
    writePapersFile(papers);

    res.status(201).json({
      message: 'Question paper saved successfully',
      paper: newPaper
    });
  } catch (error) {
    console.error('Save paper error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get User's Question Papers
app.get('/api/papers', authenticateToken, (req, res) => {
  try {
    const papers = readPapersFile();
    const userPapers = papers.filter(paper => paper.userId === req.user.id)
                           .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      papers: userPapers,
      total: userPapers.length
    });
  } catch (error) {
    console.error('Get papers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete Question Paper
app.delete('/api/papers/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const papers = readPapersFile();
    
    const paperIndex = papers.findIndex(paper => paper.id === id && paper.userId === req.user.id);
    
    if (paperIndex === -1) {
      return res.status(404).json({ error: 'Question paper not found' });
    }

    papers.splice(paperIndex, 1);
    writePapersFile(papers);

    res.json({ message: 'Question paper deleted successfully' });
  } catch (error) {
    console.error('Delete paper error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update Download Count
app.patch('/api/papers/:id/download', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const papers = readPapersFile();
    
    const paper = papers.find(p => p.id === id && p.userId === req.user.id);
    
    if (!paper) {
      return res.status(404).json({ error: 'Question paper not found' });
    }

    paper.downloadCount = (paper.downloadCount || 0) + 1;
    writePapersFile(papers);

    res.json({ message: 'Download count updated', downloadCount: paper.downloadCount });
  } catch (error) {
    console.error('Update download count error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, '../frontend')));

// Catch-all handler for frontend routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Exam Crafter Backend running on port ${PORT}`);
  console.log(`📁 Frontend served at http://localhost:${PORT}`);
  console.log(`🔗 API endpoints available at http://localhost:${PORT}/api`);
});

module.exports = app;