const Accommodation = require("../models/Accommodation");

const createAccommodation = async (req, res) => {
  try {
    const accommodation = await Accommodation.create({
      ...req.body,
      host: req.user.userId,
    });
    res.status(201).json(accommodation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getAccommodations = async (req, res) => {
  try {
    const accommodations = await Accommodation.find().populate(
      "host",
      "username"
    );
    res.json(accommodations);
  } catch (err) {
    res.status(500).json({ message: "something went wrong" });
  }
};

const updateAccommodation = async (req, res) => {
  try {
    const accommodation = await Accommodation.findById(req.params.id);

    if (!accommodation) {
      return res.status(404).json({ message: "listing not found" });
    }

    // hosts can only edit their own listings, admins can edit any
    if (
      accommodation.host.toString() !== req.user.userId &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "not allowed to edit this listing" });
    }

    Object.assign(accommodation, req.body);
    await accommodation.save();
    res.json(accommodation);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteAccommodation = async (req, res) => {
  try {
    const accommodation = await Accommodation.findById(req.params.id);

    if (!accommodation) {
      return res.status(404).json({ message: "listing not found" });
    }

    if (
      accommodation.host.toString() !== req.user.userId &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "not allowed to delete this listing" });
    }

    await accommodation.deleteOne();
    res.json({ message: "listing deleted" });
  } catch (err) {
    res.status(500).json({ message: "something went wrong" });
  }
};

module.exports = {
  createAccommodation,
  getAccommodations,
  updateAccommodation,
  deleteAccommodation,
};
