const mongoose = require("mongoose");

const animalSchema = new mongoose.Schema({
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  name: String,
  price: Number,
  description: String,
  location: String,
  contact: String,
  images: [String],
  videos: [String]
}, { timestamps: true });

module.exports = mongoose.model("Animal", animalSchema);