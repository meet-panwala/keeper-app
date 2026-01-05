const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User",
    required: true
  }
}, {
  timestamps: true // Adds createdAt and updatedAt fields
});

// Add indexes for better performance
noteSchema.index({ user: 1 });
noteSchema.index({ user: 1, createdAt: -1 }); // For sorting user notes by date

module.exports = mongoose.model("Note", noteSchema);