
const express = require("express");
const cors = require("cors");

const authRoutes = require("./modules/auth/auth.routes");
const deckRoutes = require("./modules/decks/deck.routes");
const flashcardRoutes = require("./modules/flashcards/flashcard.routes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.send("StudyBuddy Backend is Running!");
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Deck Management Routes
app.use("/api/decks", deckRoutes);

// Flashcard Management Routes
app.use("/api/flashcards", flashcardRoutes);

// Not Found Route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

module.exports = app;
