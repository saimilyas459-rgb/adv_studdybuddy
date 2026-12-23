
const express = require("express");
const router = express.Router();

const protect = require("../middlewares/auth.middleware");

const {
  createDeck,
  getDecks,
  updateDeck,
  deleteDeck,
} = require("./deck.controller");

// All routes require login
router.use(protect);

// Create a new deck
router.post("/", createDeck);

// Get all user's decks
router.get("/", getDecks);

// Update a deck
router.put("/:id", updateDeck);

// Delete a deck
router.delete("/:id", deleteDeck);

module.exports = router;
