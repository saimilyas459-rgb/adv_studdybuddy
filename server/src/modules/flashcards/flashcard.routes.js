
const express = require("express");
const router = express.Router();

const protect = require("../middlewares/auth.middleware");

const {
  createFlashcard,
  getFlashcards,
  updateFlashcard,
  deleteFlashcard,
} = require("./flashcard.controller");

// All routes require login
router.use(protect);

// Create Flashcard
router.post("/", createFlashcard);

// Get Flashcards of a Deck
router.get("/deck/:deckId", getFlashcards);

// Update Flashcard
router.put("/:id", updateFlashcard);

// Delete Flashcard
router.delete("/:id", deleteFlashcard);

module.exports = router;
