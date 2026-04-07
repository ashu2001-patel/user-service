const Animal = require("../models/animal.model");

// CREATE animal
exports.createAnimal = async (req, res) => {
  try {
    const images = req.files?.images?.map(f => f.location) || [];
    const videos = req.files?.videos?.map(f => f.location) || [];

    const animal = new Animal({
      employerId: req.user.id,  // ✅ comes from JWT token
      name: req.body.name,
      price: req.body.price,
      description: req.body.description,
      location: req.body.location,
      contact: req.body.contact,
      images,
      videos
    });

    await animal.save();
    res.status(201).json({ success: true, animal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET all animals (with optional filters)
exports.getAnimals = async (req, res) => {
  try {
    const { name, location, minPrice, maxPrice } = req.query;

    const filter = {};
    if (name) filter.name = { $regex: name, $options: "i" };
    if (location) filter.location = { $regex: location, $options: "i" };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const animals = await Animal.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: animals.length, animals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET single animal by ID
exports.getAnimalById = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: "Animal not found" });
    }
    res.status(200).json({ success: true, animal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET animals by employerId
exports.getAnimalsByEmployer = async (req, res) => {
  try {
    const animals = await Animal.find({ employerId: req.params.employerId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: animals.length, animals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE animal (owner only)
exports.updateAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: "Animal not found" });
    }

    // ✅ Check ownership using token id
    if (animal.employerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to update this animal" });
    }

    const images = req.files?.images?.map(f => f.location) || animal.images;
    const videos = req.files?.videos?.map(f => f.location) || animal.videos;

    const updatedAnimal = await Animal.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name || animal.name,
        price: req.body.price || animal.price,
        description: req.body.description || animal.description,
        location: req.body.location || animal.location,
        contact: req.body.contact || animal.contact,
        images,
        videos
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, animal: updatedAnimal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE animal (owner only)
exports.deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: "Animal not found" });
    }

    // ✅ Check ownership using token id
    if (animal.employerId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this animal" });
    }

    await animal.deleteOne();
    res.status(200).json({ success: true, message: "Animal deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};