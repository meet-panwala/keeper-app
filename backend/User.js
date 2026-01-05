const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  password: { 
    type: String, 
    required: true,
    minlength: 6
  }
}, {
  timestamps: true // Adds createdAt and updatedAt fields
});

// Mongoose will create an index from `unique: true` on username; avoid duplicate manual index

module.exports = mongoose.model("User", userSchema);