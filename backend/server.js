const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Note = require("./Note.js");
const User = require("./User.js");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 5000;
const JWT_SECRET = process.env.JWT_SECRET;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/keepersDB", {})
  .then(() => {
    console.log("Connected to MongoDB database: keepersDB");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });


function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error("JWT verification error:", err);
      return res.status(403).json({ message: "Invalid token" });
    }
    console.log("Authenticated user ID:", user.id);
    req.userId = user.id;
    next();
  });
}


// Register
app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;
  const existingUser = await User.findOne({ username });
  if (existingUser) return res.status(400).json({ message: "Username already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hashedPassword });
  await user.save();
  res.status(201).json({ message: "User registered successfully" });
});

// Login
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ token });
});

app.get("/api/notes", authenticateToken, async (req, res) => {
  try {
    console.log("Fetching notes for user ID:", req.userId);
    
    // First, let's clean up any notes without a user field by deleting them
    await Note.deleteMany({ user: { $exists: false } });
    console.log("Cleaned up notes without user field");
    
    // Now fetch only notes for this specific user
    const notes = await Note.find({ user: req.userId });
    console.log("Found notes for user:", notes.length);
    res.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ message: "Error fetching notes" });
  }
});

// Add a new note
app.post("/api/notes", authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content || !String(title).trim() || !String(content).trim()) {
      return res.status(400).json({ message: "Title and content are required" });
    }
    console.log("Creating note for user ID:", req.userId);
    const newNote = new Note({ 
      title, 
      content, 
      user: req.userId 
    });
    await newNote.save();
    console.log("Note created successfully:", newNote._id);
    res.status(201).json(newNote);
  } catch (error) {
    console.error("Error creating note:", error);
    res.status(500).json({ message: "Error creating note" });
  }
});

// Edit a note
app.put("/api/notes/:id", authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    const note = await Note.findOne({ _id: req.params.id, user: req.userId });
    
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content },
      { new: true }
    );
    res.json(updatedNote);
  } catch (error) {
    res.status(500).json({ message: "Error updating note" });
  }
});

// Delete a note
app.delete("/api/notes/:id", authenticateToken, async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.userId });
    
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    
    await Note.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: "Error deleting note" });
  }
});

// Debug route to check all notes in database (remove in production)
app.get("/api/debug/notes", async (req, res) => {
  try {
    const allNotes = await Note.find({});
    console.log("All notes in database:", allNotes);
    res.json({ 
      totalNotes: allNotes.length, 
      notes: allNotes.map(note => ({
        id: note._id,
        title: note.title,
        user: note.user,
        hasUser: !!note.user
      }))
    });
  } catch (error) {
    console.error("Error fetching all notes:", error);
    res.status(500).json({ message: "Error fetching all notes" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
