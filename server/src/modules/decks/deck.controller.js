
const Deck = require("./deck.model");

// CREATE DECK
exports.createDeck = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Deck title is required",
      });
    }

    const deck = await Deck.create({
      title: title.trim(),
      description: description || "",
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Deck created successfully",
      deck,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL DECKS
exports.getDecks = async (req, res) => {
  try {
    const decks = await Deck.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: decks.length,
      decks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE DECK
exports.updateDeck = async (req, res) => {
  try {
    const { title, description } = req.body;

    const deck = await Deck.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!deck) {
      return res.status(404).json({
        success: false,
        message: "Deck not found",
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Deck title cannot be empty",
        });
      }
      deck.title = title.trim();
    }

    if (description !== undefined) {
      deck.description = description.trim();
    }

    await deck.save();

    res.status(200).json({
      success: true,
      message: "Deck updated successfully",
      deck,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE DECK
exports.deleteDeck = async (req, res) => {
  try {
    const deck = await Deck.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!deck) {
      return res.status(404).json({
        success: false,
        message: "Deck not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Deck deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
