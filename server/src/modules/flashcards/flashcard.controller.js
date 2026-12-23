
const Flashcard = require("./flashcard.model");
const Deck = require("../decks/deck.model");

// Create Flashcard
exports.createFlashcard = async (req, res) => {
  try {
    const { question, answer, deckId } = req.body;

    if (!question || !answer || !deckId) {
      return res.status(400).json({
        success: false,
        message: "Question, answer and deck ID are required",
      });
    }

    const deck = await Deck.findOne({
      _id: deckId,
      user: req.user.id,
    });

    if (!deck) {
      return res.status(404).json({
        success: false,
        message: "Deck not found",
      });
    }

    const flashcard = await Flashcard.create({
      question,
      answer,
      deck: deckId,
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Flashcard created successfully",
      flashcard,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create flashcard",
      error: error.message,
    });
  }
};

// Get Flashcards of a Deck
exports.getFlashcards = async (req, res) => {
  try {
    const { deckId } = req.params;

    const deck = await Deck.findOne({
      _id: deckId,
      user: req.user.id,
    });

    if (!deck) {
      return res.status(404).json({
        success: false,
        message: "Deck not found",
      });
    }

    const flashcards = await Flashcard.find({
      deck: deckId,
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: flashcards.length,
      flashcards,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get flashcards",
      error: error.message,
    });
  }
};


// Update Flashcard
exports.updateFlashcard = async (req, res) => {
  try {
    const { question, answer } = req.body;

    const flashcard = await Flashcard.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!flashcard) {
      return res.status(404).json({
        success: false,
        message: "Flashcard not found",
      });
    }

    if (question !== undefined) flashcard.question = question;
    if (answer !== undefined) flashcard.answer = answer;

    await flashcard.save();

    res.status(200).json({
      success: true,
      message: "Flashcard updated successfully",
      flashcard,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update flashcard",
      error: error.message,
    });
  }
};

// Delete Flashcard
exports.deleteFlashcard = async (req, res) => {
  try {
    const flashcard = await Flashcard.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!flashcard) {
      return res.status(404).json({
        success: false,
        message: "Flashcard not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Flashcard deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete flashcard",
      error: error.message,
    });
  }
};
