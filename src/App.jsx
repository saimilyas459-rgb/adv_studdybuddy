
import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import Login from './Login'
import Signup from './Signup'
import './App.css'
import './Auth.css'

// ==========================================
// STUDYBUDDY CONFIGURATION
// ==========================================

const STORAGE_KEY = 'studybuddy-data-v2'

// ==========================================
// INITIAL DECKS
// ==========================================

const initialDecks = [
  {
    id: 'ds',
    icon: '💻',
    title: 'Data Structures',
    subject: 'Computer Science',
    cards: [
      {
        id: 'ds1',
        question: 'What is a Stack?',
        answer: 'A Stack is a linear data structure that follows LIFO (Last In, First Out).'
      },
      {
        id: 'ds2',
        question: 'What is a Queue?',
        answer: 'A Queue is a linear data structure that follows FIFO (First In, First Out).'
      },
      {
        id: 'ds3',
        question: 'What is Binary Search?',
        answer: 'Binary Search finds an element in sorted data in O(log n) time.'
      },
      {
        id: 'ds4',
        question: 'What is an Array?',
        answer: 'An Array stores elements in indexed positions, usually in contiguous memory.'
      }
    ]
  },
  {
    id: 'js',
    icon: '⚡',
    title: 'JavaScript Basics',
    subject: 'Programming',
    cards: [
      {
        id: 'js1',
        question: 'What is a variable?',
        answer: 'A variable stores a value using let, const, or var.'
      },
      {
        id: 'js2',
        question: 'What does === mean?',
        answer: 'It checks strict equality without converting operand types.'
      },
      {
        id: 'js3',
        question: 'What is an arrow function?',
        answer: 'An arrow function is a concise way to write a function using =>.'
      }
    ]
  },
  {
    id: 'os',
    icon: '🖥️',
    title: 'Operating Systems',
    subject: 'Computer Science',
    cards: [
      {
        id: 'os1',
        question: 'What is an Operating System?',
        answer: 'An Operating System manages hardware, software resources, and processes.'
      },
      {
        id: 'os2',
        question: 'What is a process?',
        answer: 'A process is a program currently being executed.'
      },
      {
        id: 'os3',
        question: 'What is multitasking?',
        answer: 'Multitasking allows an operating system to manage multiple tasks.'
      }
    ]
  }
]

// ==========================================
// 20 PROGRAMMING SAMPLE QUESTIONS
// ==========================================

const programmingQuestions = [
  {
    question: 'What is JavaScript?',
    answer: 'JavaScript is a programming language used to create interactive web pages.'
  },
  {
    question: 'What is a variable in JavaScript?',
    answer: 'A variable stores data using let, const, or var.'
  },
  {
    question: 'What is the difference between let and const?',
    answer: 'let allows reassignment, while const does not allow reassignment.'
  },
  {
    question: 'What is a function?',
    answer: 'A function is a reusable block of code that performs a task.'
  },
  {
    question: 'What is an array?',
    answer: 'An array stores multiple values in an ordered collection.'
  },
  {
    question: 'What is an object in JavaScript?',
    answer: 'An object stores data in key-value pairs.'
  },
  {
    question: 'What does === do?',
    answer: 'It compares values and data types without type conversion.'
  },
  {
    question: 'What is a loop?',
    answer: 'A loop repeats a block of code while a condition is satisfied.'
  },
  {
    question: 'What is a for loop?',
    answer: 'A for loop repeats code using initialization, condition, and update.'
  },
  {
    question: 'What is a while loop?',
    answer: 'A while loop repeats code while its condition remains true.'
  },
  {
    question: 'What is DOM?',
    answer: 'DOM stands for Document Object Model and represents an HTML document.'
  },
  {
    question: 'What is React?',
    answer: 'React is a JavaScript library for building user interfaces.'
  },
  {
    question: 'What is a React component?',
    answer: 'A component is a reusable part of a React user interface.'
  },
  {
    question: 'What is JSX?',
    answer: 'JSX is a syntax extension that lets developers write HTML-like code in JavaScript.'
  },
  {
    question: 'What is useState?',
    answer: 'useState is a React Hook used to manage component state.'
  },
  {
    question: 'What is useEffect?',
    answer: 'useEffect handles side effects in React components.'
  },
  {
    question: 'What is an API?',
    answer: 'An API allows different software applications to communicate.'
  },
  {
    question: 'What is JSON?',
    answer: 'JSON is a lightweight format for storing and exchanging data.'
  },
  {
    question: 'What is Git?',
    answer: 'Git is a version control system used to track code changes.'
  },
  {
    question: 'What is debugging?',
    answer: 'Debugging is the process of finding and fixing errors in code.'
  }
]

// ==========================================
// DATE HELPER
// ==========================================

function getToday() {
  const date = new Date()

  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')

  return `${y}-${m}-${d}`
}

// ==========================================
// LOAD SAVED DATA
// ==========================================

function loadData() {
  try {
    const saved =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('studybuddy-data')

    if (saved) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed.decks)) {
        return {
          decks: parsed.decks,
          reviews: Array.isArray(parsed.reviews)
            ? parsed.reviews
            : [],
          studyDays: Array.isArray(parsed.studyDays)
            ? parsed.studyDays
            : []
        }
      }
    }
  } catch (error) {
    console.error('Loading error:', error)
  }

  return {
    decks: initialDecks,
    reviews: [],
    studyDays: []
  }
}

// ==========================================
// CALCULATE STUDY STREAK
// ==========================================

function calculateStreak(days) {
  const unique = [...new Set(days)].sort().reverse()

  if (!unique.length) return 0

  const today = getToday()

  const yesterdayDate = new Date()
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)

  const yesterday = [
    yesterdayDate.getFullYear(),
    String(yesterdayDate.getMonth() + 1).padStart(2, '0'),
    String(yesterdayDate.getDate()).padStart(2, '0')
  ].join('-')

  if (unique[0] !== today && unique[0] !== yesterday) {
    return 0
  }

  let streak = 1
  let previous = new Date(`${unique[0]}T12:00:00`)

  for (let i = 1; i < unique.length; i++) {
    const current = new Date(`${unique[i]}T12:00:00`)
    const diff = Math.round(
      (previous - current) / 86400000
    )

    if (diff !== 1) break

    streak++
    previous = current
  }

  return streak
}

// ==========================================
// MAIN APP COMPONENT
// ==========================================

function App() {

  // ----------------------------------------
  // AUTHENTICATION STATES
  // ----------------------------------------

  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [managingDeckId, setManagingDeckId] = useState(null)

  // ----------------------------------------
  // PASSWORD RECOVERY STATES
  // ----------------------------------------

  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)

  // ----------------------------------------
  // MAIN APPLICATION STATES
  // ----------------------------------------

  const [data, setData] = useState(loadData)

  const [activeSection, setActiveSection] = useState('dashboard')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  const [selectedDeckId, setSelectedDeckId] = useState(null)
  const [cardIndex, setCardIndex] = useState(0)
  const [answerShown, setAnswerShown] = useState(false)

  // ----------------------------------------
  // CREATE DECK AND FLASHCARD STATES
  // ----------------------------------------

  const [showCreateDeck, setShowCreateDeck] = useState(false)
  const [showAddCard, setShowAddCard] = useState(false)
  const [showBulkAdd, setShowBulkAdd] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newSubject, setNewSubject] = useState('Computer Science')

  const [newQuestion, setNewQuestion] = useState('')
  const [newAnswer, setNewAnswer] = useState('')

  const [cardDeckId, setCardDeckId] = useState('')

  // ----------------------------------------
  // EDIT AND DELETE STATES
  // ----------------------------------------

  const [editingDeckId, setEditingDeckId] = useState(null)
  const [editingCardId, setEditingCardId] = useState(null)

  const [editDeckTitle, setEditDeckTitle] = useState('')
  const [editDeckSubject, setEditDeckSubject] = useState('')

  const [editQuestion, setEditQuestion] = useState('')
  const [editAnswer, setEditAnswer] = useState('')

  // ----------------------------------------
  // BULK FLASHCARD STATES
  // ----------------------------------------

  const [bulkQuestions, setBulkQuestions] = useState('')
  const [bulkDeckId, setBulkDeckId] = useState('')

  // ----------------------------------------
  // SHARED DECK STATES
  // ----------------------------------------

  const [sharedDecks, setSharedDecks] = useState([])
  const [loadingShared, setLoadingShared] = useState(false)

  const [sharingDeckId, setSharingDeckId] = useState(null)
  const [importingDeckId, setImportingDeckId] = useState(null)

  // ----------------------------------------
  // AI AGENT STATES
  // ----------------------------------------

  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)

  const [aiMessages, setAiMessages] = useState([
    {
      role: 'assistant',
      content: 'Hi! 👋 I am your StudyBuddy AI Agent. Ask me about your subjects, flashcards, or study plans.'
    }
  ])

  // ----------------------------------------
  // AUTHENTICATION SESSION CHECK
  // ----------------------------------------

  useEffect(() => {
    let mounted = true

    const hashParams = new URLSearchParams(
      window.location.hash.substring(1)
    )

    const queryParams = new URLSearchParams(
      window.location.search
    )

    const recoveryFromUrl =
      hashParams.get('type') === 'recovery' ||
      queryParams.get('type') === 'recovery'

    if (recoveryFromUrl) {
      setIsPasswordRecovery(true)
    }

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
        setNotice('')
      }

      setUser(session?.user ?? null)
      setAuthLoading(false)
    })

    async function checkSession() {
      const { data: sessionData, error } =
        await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        console.error('Session error:', error)
      }

      setUser(sessionData?.session?.user ?? null)
      setAuthLoading(false)
    }

    checkSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // ----------------------------------------
  // SAVE DATA IN LOCAL STORAGE
  // ----------------------------------------

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      )
    } catch (error) {
      console.error('Save error:', error)
    }
  }, [data])

  // ----------------------------------------
  // LOAD SHARED DECKS
  // Function will be added in Part 2
  // ----------------------------------------

  useEffect(() => {
    loadSharedDecks()
  }, [])

  // ----------------------------------------
  // DASHBOARD CALCULATIONS
  // ----------------------------------------

  const totalCards = data.decks.reduce(
    (sum, deck) => sum + deck.cards.length,
    0
  )

  const reviewedCount = data.reviews.length

  const correctCount = data.reviews.filter(
    (item) => item.correct
  ).length

  const accuracy = reviewedCount
    ? Math.round((correctCount / reviewedCount) * 100)
    : 0

  const streak = calculateStreak(data.studyDays)

  const selectedDeck = data.decks.find(
    (deck) => deck.id === selectedDeckId
  )

  const currentCard = selectedDeck?.cards[cardIndex]

  // ----------------------------------------
  // SEARCH DECKS AND FLASHCARDS
  // ----------------------------------------

  const filteredDecks = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return data.decks

    return data.decks.filter((deck) =>
      deck.title.toLowerCase().includes(query) ||
      deck.subject.toLowerCase().includes(query) ||
      deck.cards.some((card) =>
        card.question.toLowerCase().includes(query) ||
        card.answer.toLowerCase().includes(query)
      )
    )
  }, [data.decks, search])

  // ----------------------------------------
  // WEEKLY STUDY ACTIVITY
  // ----------------------------------------

  const weeklyActivity = useMemo(() => {
    const days = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
      ].join('-')

      days.push({
        label: date.toLocaleDateString('en-US', {
          weekday: 'short'
        }),
        value: data.reviews.filter(
          (review) => review.date === key
        ).length
      })
    }

    return days
  }, [data.reviews])

  const chartMax = Math.max(
    5,
    ...weeklyActivity.map((day) => day.value)
  )

  const chartPoints = weeklyActivity
    .map((day, index) => {
      const x = 35 + index * 85
      const y = 150 - (day.value / chartMax) * 115

      return `${x},${y}`
    })
    .join(' ')
    
  // ==========================================
  // DECK PROGRESS
  // ==========================================

  function getDeckStats(deck) {
    const reviews = data.reviews.filter(
      (review) => review.deckId === deck.id
    )

    const ids = new Set(
      reviews.map((review) => review.cardId)
    )

    const reviewed = deck.cards.filter(
      (card) => ids.has(card.id)
    ).length

    return {
      reviewed,
      total: deck.cards.length,
      progress: deck.cards.length
        ? Math.round((reviewed / deck.cards.length) * 100)
        : 0
    }
  }

  // ==========================================
  // NAVIGATION
  // ==========================================

  function navigate(section) {
    setActiveSection(section)
    setSearch('')

    setTimeout(() => {
      document.getElementById(section)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 50)
  }

  // ==========================================
  // LOAD SHARED DECKS FROM SUPABASE
  // ==========================================

  async function loadSharedDecks() {
    setLoadingShared(true)

    try {
      const { data: result, error } = await supabase
        .from('shared_decks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      setSharedDecks(result || [])
    } catch (error) {
      console.error('Shared decks error:', error)
      setNotice(`Could not load shared decks: ${error.message}`)
    } finally {
      setLoadingShared(false)
    }
  }

  // ==========================================
  // SHARE DECK
  // ==========================================

  async function shareDeck(deck) {
    if (!deck || !deck.cards.length) {
      setNotice('Add flashcards before sharing this deck.')
      return
    }

    setSharingDeckId(deck.id)

    try {
      const { error } = await supabase
        .from('shared_decks')
        .insert({
          title: deck.title,
          subject: deck.subject,
          icon: deck.icon || '📘',
          cards: deck.cards
        })

      if (error) throw error

      setNotice(`"${deck.title}" shared successfully! 🎉`)
      await loadSharedDecks()
    } catch (error) {
      console.error('Sharing error:', error)
      setNotice(`Sharing failed: ${error.message}`)
    } finally {
      setSharingDeckId(null)
    }
  }

  // ==========================================
  // IMPORT SHARED DECK
  // ==========================================

  function importSharedDeck(sharedDeck) {
    const exists = data.decks.some(
      (deck) =>
        deck.title === sharedDeck.title &&
        deck.subject === sharedDeck.subject
    )

    if (exists) {
      setNotice('This deck is already in your decks.')
      return
    }

    const imported = {
      id: `import-${Date.now()}`,
      title: sharedDeck.title,
      subject: sharedDeck.subject,
      icon: sharedDeck.icon || '📘',
      cards: (
        Array.isArray(sharedDeck.cards)
          ? sharedDeck.cards
          : []
      ).map((card, index) => ({
        id: `import-card-${Date.now()}-${index}`,
        question: card.question,
        answer: card.answer
      }))
    }

    setData((previous) => ({
      ...previous,
      decks: [...previous.decks, imported]
    }))

    setNotice(`"${sharedDeck.title}" imported successfully!`)
  }

  // ==========================================
  // CREATE NEW DECK
  // ==========================================

  function createDeck(event) {
    event.preventDefault()

    const title = newTitle.trim()

    if (!title) {
      setNotice('Please enter a deck title.')
      return
    }

    const deck = {
      id: `deck-${Date.now()}`,
      icon: '📘',
      title,
      subject: newSubject,
      cards: []
    }

    setData((previous) => ({
      ...previous,
      decks: [...previous.decks, deck]
    }))

    setNewTitle('')
    setNewSubject('Computer Science')
    setShowCreateDeck(false)

    setNotice('New deck created successfully! 🎉')
  }

  // ==========================================
  // ADD SINGLE FLASHCARD
  // ==========================================

  function addFlashcard(event) {
    event.preventDefault()

    const question = newQuestion.trim()
    const answer = newAnswer.trim()
    const targetId = cardDeckId || data.decks[0]?.id

    if (!question || !answer || !targetId) {
      setNotice('Enter a question, answer, and select a deck.')
      return
    }

    const card = {
      id: `card-${Date.now()}`,
      question,
      answer
    }

    setData((previous) => ({
      ...previous,
      decks: previous.decks.map((deck) =>
        deck.id === targetId
          ? {
              ...deck,
              cards: [...deck.cards, card]
            }
          : deck
      )
    }))

    setNewQuestion('')
    setNewAnswer('')
    setShowAddCard(false)

    setNotice('Flashcard added and saved! 📚')
  }

  // ==========================================
  // LOAD 20 SAMPLE PROGRAMMING QUESTIONS
  // ==========================================

  function loadProgrammingSamples() {
    const formatted = programmingQuestions
      .map(
        (item) => `${item.question} | ${item.answer}`
      )
      .join('\n')

    setBulkQuestions(formatted)

    setNotice('20 programming questions loaded! Review and add them.')
  }

  // ==========================================
  // BULK ADD FLASHCARDS
  // Format: Question | Answer
  // ==========================================

  function addBulkFlashcards(event) {
    event.preventDefault()

    const targetId = bulkDeckId || cardDeckId || data.decks[0]?.id

    if (!targetId) {
      setNotice('Please select a deck first.')
      return
    }

    const lines = bulkQuestions
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const validCards = []
    const invalidLines = []

    lines.forEach((line, index) => {
      const separator = line.indexOf('|')

      if (separator === -1) {
        invalidLines.push(index + 1)
        return
      }

      const question = line.slice(0, separator).trim()
      const answer = line.slice(separator + 1).trim()

      if (!question || !answer) {
        invalidLines.push(index + 1)
        return
      }

      validCards.push({
        id: `bulk-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
        question,
        answer
      })
    })

    if (validCards.length < 20) {
      setNotice(
        `At least 20 valid questions are required. Found ${validCards.length}.`
      )
      return
    }

    if (invalidLines.length) {
      setNotice(
        `Please fix invalid lines: ${invalidLines.join(', ')}`
      )
      return
    }

    setData((previous) => ({
      ...previous,
      decks: previous.decks.map((deck) =>
        deck.id === targetId
          ? {
              ...deck,
              cards: [...deck.cards, ...validCards]
            }
          : deck
      )
    }))

    setBulkQuestions('')
    setShowBulkAdd(false)
    setShowAddCard(false)

    setNotice(
      `${validCards.length} flashcards added successfully! 🎉`
    )
  }

  // ==========================================
  // EDIT DECK
  // ==========================================

  function startEditDeck(deck) {
    setEditingDeckId(deck.id)
    setEditDeckTitle(deck.title)
    setEditDeckSubject(deck.subject)
  }

  function saveDeckEdit(event) {
    event.preventDefault()

    const title = editDeckTitle.trim()

    if (!title) {
      setNotice('Deck title cannot be empty.')
      return
    }

    setData((previous) => ({
      ...previous,
      decks: previous.decks.map((deck) =>
        deck.id === editingDeckId
          ? {
              ...deck,
              title,
              subject: editDeckSubject
            }
          : deck
      )
    }))

    setEditingDeckId(null)
    setEditDeckTitle('')
    setEditDeckSubject('')

    setNotice('Deck updated successfully! ✨')
  }

  // ==========================================
  // DELETE DECK
  // ==========================================

  function deleteDeck(deckId) {
    const deck = data.decks.find(
      (item) => item.id === deckId
    )

    if (!deck) return

    const confirmed = window.confirm(
      `Are you sure you want to delete "${deck.title}" and all its flashcards?`
    )

    if (!confirmed) return

    setData((previous) => ({
      ...previous,
      decks: previous.decks.filter(
        (item) => item.id !== deckId
      ),
      reviews: previous.reviews.filter(
        (review) => review.deckId !== deckId
      )
    }))

    if (selectedDeckId === deckId) {
      setSelectedDeckId(null)
      setCardIndex(0)
      setAnswerShown(false)
    }

    setEditingDeckId(null)
    setNotice('Deck deleted successfully.')
  }

  // ==========================================
  // EDIT FLASHCARD
  // ==========================================

  function startEditCard(deckId, card) {
    setCardDeckId(deckId)
    setEditingCardId(card.id)
    setEditQuestion(card.question)
    setEditAnswer(card.answer)
  }

  function saveCardEdit(event) {
    event.preventDefault()

    const question = editQuestion.trim()
    const answer = editAnswer.trim()

    if (!question || !answer) {
      setNotice('Question and answer cannot be empty.')
      return
    }

    setData((previous) => ({
      ...previous,
      decks: previous.decks.map((deck) =>
        deck.id === cardDeckId
          ? {
              ...deck,
              cards: deck.cards.map((card) =>
                card.id === editingCardId
                  ? { ...card, question, answer }
                  : card
              )
            }
          : deck
      )
    }))

    setEditingCardId(null)
    setEditQuestion('')
    setEditAnswer('')

    setNotice('Flashcard updated successfully!')
  }

  // ==========================================
  // DELETE FLASHCARD
  // ==========================================

  function deleteCard(deckId, cardId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this flashcard?'
    )

    if (!confirmed) return

    setData((previous) => ({
      ...previous,
      decks: previous.decks.map((deck) =>
        deck.id === deckId
          ? {
              ...deck,
              cards: deck.cards.filter(
                (card) => card.id !== cardId
              )
            }
          : deck
      ),
      reviews: previous.reviews.filter(
        (review) => review.cardId !== cardId
      )
    }))

    setNotice('Flashcard deleted successfully.')
  }

  // ==========================================
  // DOWNLOAD DECK AS PDF
  // Uses browser print dialog
  // ==========================================

  function downloadDeckPdf(deck) {
    if (!deck || !deck.cards.length) {
      setNotice('This deck has no flashcards to export.')
      return
    }

    const escapeHtml = (value) =>
      String(value ?? '').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[character])

    const cardsHtml = deck.cards.map((card, index) => `
      <article class="card">
        <h3>Question ${index + 1}</h3>
        <p><strong>Question:</strong> ${escapeHtml(card.question)}</p>
        <p><strong>Answer:</strong> ${escapeHtml(card.answer)}</p>
      </article>
    `).join('')

    const printWindow = window.open('', '_blank')

    if (!printWindow) {
      setNotice('Please allow pop-ups to export your PDF.')
      return
    }

    printWindow.document.open()
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${escapeHtml(deck.title)} - StudyBuddy</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 30px;
            color: #222;
          }
          h1 {
            color: #5730d9;
            margin-bottom: 5px;
          }
          .subtitle {
            color: #666;
            margin-bottom: 25px;
          }
          .card {
            border: 1px solid #ddd;
            border-radius: 10px;
            padding: 15px;
            margin-bottom: 15px;
            break-inside: avoid;
          }
          .card h3 {
            color: #5730d9;
            margin-top: 0;
          }
          p {
            line-height: 1.6;
          }
          @media print {
            body { padding: 10px; }
          }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(deck.icon || '📘')} ${escapeHtml(deck.title)}</h1>
        <p class="subtitle">
          ${escapeHtml(deck.subject)} · ${deck.cards.length} Flashcards
        </p>
        ${cardsHtml}
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `)
    printWindow.document.close()

    setNotice('PDF print window opened. Choose Save as PDF.')
  }

  // ==========================================
  // START STUDY SESSION
  // ==========================================

  function startStudy(deckId) {
    const deck = data.decks.find(
      (item) => item.id === deckId
    )

    if (!deck || !deck.cards.length) {
      setNotice('Add at least one flashcard before studying.')
      return
    }

    setSelectedDeckId(deckId)
    setCardIndex(0)
    setAnswerShown(false)
    setNotice('')

    const today = getToday()

    setData((previous) => ({
      ...previous,
      studyDays: previous.studyDays.includes(today)
        ? previous.studyDays
        : [...previous.studyDays, today]
    }))
  }

  // ==========================================
  // CLOSE STUDY SESSION
  // ==========================================

  function closeStudy() {
    setSelectedDeckId(null)
    setCardIndex(0)
    setAnswerShown(false)
  }

  // ==========================================
  // RECORD CORRECT / INCORRECT ANSWERS
  // ==========================================

  function recordAnswer(correct) {
    if (!selectedDeck || !currentCard) return

    const today = getToday()

    const review = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      deckId: selectedDeck.id,
      cardId: currentCard.id,
      correct,
      date: today,
      timestamp: new Date().toISOString()
    }

    setData((previous) => ({
      ...previous,
      reviews: [...previous.reviews, review],
      studyDays: previous.studyDays.includes(today)
        ? previous.studyDays
        : [...previous.studyDays, today]
    }))

    if (cardIndex < selectedDeck.cards.length - 1) {
      setCardIndex((index) => index + 1)
      setAnswerShown(false)
    } else {
      closeStudy()
      setNotice('Deck completed! Great work. 🎉')
    }
  }

  // ==========================================
  // AI AGENT
  // ==========================================

  async function sendAiMessage(event) {
    event.preventDefault()

    const question = aiInput.trim()

    if (!question || aiLoading) return

    setAiMessages((previous) => [
      ...previous,
      {
        role: 'user',
        content: question
      }
    ])

    setAiInput('')
    setAiLoading(true)

    try {
      const { data: result, error } =
        await supabase.functions.invoke(
          'studybuddy-ai',
          {
            body: {
              message: question,
              decks: data.decks
            }
          }
        )

      if (error) throw error

      const reply =
        result?.reply ||
        result?.message ||
        'I could not generate a response. Please try again.'

      setAiMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: reply
        }
      ])
    } catch (error) {
      console.error('AI Agent error:', error)

      let errorDetails = error?.message || 'Unknown error'

      if (error?.context) {
        try {
          const serverMessage = await error.context.clone().text()

          if (serverMessage) {
            errorDetails += ' | Server: ' + serverMessage
          }
        } catch (readError) {
          console.error('Could not read server error:', readError)
        }
      }

      setAiMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: 'AI Connection Error: ' + errorDetails
        }
      ])
    } finally {
      setAiLoading(false)
    }
  }

  // ==========================================
  // UPDATE RECOVERED PASSWORD
  // ==========================================

  async function updateRecoveredPassword(event) {
    event.preventDefault()

    if (newPassword.length < 8) {
      setNotice('Password must be at least 8 characters.')
      return
    }

    if (newPassword !== confirmNewPassword) {
      setNotice('Passwords do not match.')
      return
    }

    setPasswordSaving(true)
    setNotice('')

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) throw error

      setNewPassword('')
      setConfirmNewPassword('')
      setIsPasswordRecovery(false)

      setNotice(
        'Password updated successfully! You can now use your new password.'
      )
    } catch (error) {
      console.error('Password update error:', error)
      setNotice('Password update failed: ' + error.message)
    } finally {
      setPasswordSaving(false)
    }
  }

  // ==========================================
  // RESET REVIEW PROGRESS
  // ==========================================

  function resetProgress() {
    const confirmed = window.confirm(
      'Reset all review history? Your decks and flashcards will remain.'
    )

    if (!confirmed) return

    setData((previous) => ({
      ...previous,
      reviews: [],
      studyDays: []
    }))

    setNotice(
      'Review history reset. Your decks are still saved.'
    )
  }

  // ==========================================
  // AUTHENTICATION SCREENS
  // ==========================================

  if (authLoading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>StudyBuddy 🎓</h2>
          <p>Checking your account...</p>
        </div>
      </div>
    )
  }

  if (isPasswordRecovery) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>StudyBuddy 🎓</h2>
          <h3>Reset Your Password</h3>

          {notice && <p role="status">{notice}</p>}

          <form onSubmit={updateRecoveredPassword}>
            <input
              type="password"
              placeholder="New password (minimum 8 characters)"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength={8}
              required
            />

            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmNewPassword}
              onChange={(event) => setConfirmNewPassword(event.target.value)}
              minLength={8}
              required
            />

            <button type="submit" disabled={passwordSaving}>
              {passwordSaving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  if (!user) {
    return authMode === 'signup' ? (
      <Signup
        onSwitchToLogin={() => setAuthMode('login')}
        onSignupSuccess={() => setAuthMode('login')}
      />
    ) : (
      <Login
        onSwitchToSignup={() => setAuthMode('signup')}
        onLoginSuccess={() => {}}
      />
    )
  }

  // ==========================================
  // MAIN APPLICATION
  // ==========================================

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-icon">🎓</span>
          <div>
            <h2>StudyBuddy</h2>
            <p>Learn · Revise · Remember</p>
          </div>
        </div>

        <nav className="nav-menu">
          {[
            ['dashboard', '🏠', 'Dashboard'],
            ['decks', '📚', 'My Decks'],
            ['review-section', '▶️', 'Review Cards'],
            ['progress', '📊', 'Progress'],
            ['shared', '👥', 'Shared Decks'],
            ['achievements', '🏆', 'Achievements'],
            ['settings', '⚙️', 'Settings']
          ].map(([id, icon, label]) => (
            <button
              key={id}
              className={`nav-link ${activeSection === id ? 'active' : ''}`}
              onClick={() => navigate(id)}
            >
              {icon} <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="trophy">🏆</div>
          <h3>Keep Learning!</h3>
          <p>Small steps, big results.</p>
          <div className="sidebar-streak">
            🔥 {streak} Day Streak
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content" id="dashboard">

        {/* TOPBAR */}
        <header className="topbar">
          <div className="search-box">
            <span>🔍</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search decks, cards, or topics..."
            />
          </div>

          <div className="topbar-actions">
            <button
              className="notification-btn"
              onClick={() => setNotice('Welcome to StudyBuddy! 🎓')}
            >
              🔔
            </button>

            <div className="profile">
              <div className="profile-avatar">
                {(user.email?.[0] || 'S').toUpperCase()}
              </div>
              <span>{user.email || 'Student'}</span>

              <button
                type="button"
                onClick={async () => {
                  const { error } = await supabase.auth.signOut()
                  if (error) setNotice('Logout failed: ' + error.message)
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* NOTICE */}
        {notice && (
          <div className="notice-message" role="status">
            <span>{notice}</span>
            <button onClick={() => setNotice('')}>✕</button>
          </div>
        )}

        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <div className="welcome-text">
            <span className="welcome-tag">✨ YOUR LEARNING SPACE</span>
            <h1>Welcome back, Student! 👋</h1>
            <p>Keep learning, achieve more and build your future.</p>

            <button
              className="start-btn"
              onClick={() => {
                const deck = data.decks.find((item) => item.cards.length)
                if (deck) startStudy(deck.id)
                else setNotice('Create a deck and add flashcards first.')
              }}
            >
              Start Studying →
            </button>
          </div>

          <div className="welcome-art">
            <div className="art-circle">📚</div>
            <span className="floating-icon star">⭐</span>
            <span className="floating-icon bulb">💡</span>
            <span className="floating-icon pencil">✏️</span>
            <div className="welcome-slogan">
              Dream Big<br />Study Smart!
            </div>
          </div>
        </section>

        {/* DASHBOARD STATS */}
        <section className="sb-stats-grid">
          <div className="sb-stat-card purple">
            <div className="sb-stat-icon">📚</div>
            <div>
              <p>Total Decks</p>
              <h2>{data.decks.length}</h2>
              <span>Your learning library</span>
            </div>
          </div>

          <div className="sb-stat-card blue">
            <div className="sb-stat-icon">🗂️</div>
            <div>
              <p>Total Cards</p>
              <h2>{totalCards}</h2>
              <span>Across all decks</span>
            </div>
          </div>

          <div className="sb-stat-card orange">
            <div className="sb-stat-icon">🎯</div>
            <div>
              <p>Cards Reviewed</p>
              <h2>{reviewedCount}</h2>
              <span>{accuracy}% accuracy</span>
            </div>
          </div>

          <div className="sb-stat-card pink">
            <div className="sb-stat-icon">🔥</div>
            <div>
              <p>Study Streak</p>
              <h2>{streak} Days</h2>
              <span>Keep it going!</span>
            </div>
          </div>
        </section>

        {/* PROGRESS CHART */}
        <section className="sb-panel" id="progress">
          <div className="sb-panel-heading">
            <div>
              <h2>📊 Your Study Progress</h2>
              <p>Your daily review activity</p>
            </div>
            <span className="sb-period">Last 7 Days</span>
          </div>

          <div className="sb-chart">
            <div className="sb-chart-y-labels">
              <span>{chartMax}</span>
              <span>{Math.round(chartMax * 0.75)}</span>
              <span>{Math.round(chartMax * 0.5)}</span>
              <span>{Math.round(chartMax * 0.25)}</span>
              <span>0</span>
            </div>

            <svg viewBox="0 0 600 180" className="sb-chart-svg">
              <defs>
                <linearGradient id="studyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7138ee" stopOpacity=".35" />
                  <stop offset="100%" stopColor="#7138ee" stopOpacity=".02" />
                </linearGradient>
              </defs>

              {[25, 54, 83, 112, 150].map((y) => (
                <line
                  key={y}
                  x1="25"
                  y1={y}
                  x2="570"
                  y2={y}
                  className="sb-chart-grid"
                />
              ))}

              <polygon
                points={`35,150 ${chartPoints} 545,150`}
                fill="url(#studyGradient)"
              />

              <polyline points={chartPoints} className="sb-chart-line" />

              {weeklyActivity.map((day, index) => {
                const x = 35 + index * 85
                const y = 150 - (day.value / chartMax) * 115

                return (
                  <circle
                    key={day.label}
                    cx={x}
                    cy={y}
                    r="5"
                    className="sb-chart-dot"
                  />
                )
              })}
            </svg>

            <div className="sb-chart-days">
              {weeklyActivity.map((day) => (
                <span key={day.label}>{day.label}</span>
              ))}
            </div>
          </div>

          <div className="sb-chart-footer">
            <span>● Daily reviews</span>
            <strong>
              {weeklyActivity.reduce((sum, day) => sum + day.value, 0)}
              {' '}reviews this week
            </strong>
          </div>
        </section>

        {/* MY DECKS */}
        <section className="study-content" id="decks">
          <div className="section-heading">
            <div>
              <h2>📚 My Decks</h2>
              <p>Choose a subject and start learning.</p>
            </div>

            <div className="heading-actions">
              <button
                className="create-deck-btn"
                onClick={() => setShowCreateDeck(!showCreateDeck)}
              >
                + Create Deck
              </button>

              <button
                className="create-deck-btn"
                onClick={() => {
                  setCardDeckId(data.decks[0]?.id || '')
                  setShowAddCard(!showAddCard)
                }}
                disabled={!data.decks.length}
              >
                + Add Card
              </button>

              <button
                className="create-deck-btn"
                onClick={() => setShowBulkAdd(!showBulkAdd)}
                disabled={!data.decks.length}
              >
                + Add 20 Questions
              </button>
            </div>
          </div>

          {/* CREATE DECK FORM */}
          {showCreateDeck && (
            <form className="quick-review-card form-card" onSubmit={createDeck}>
              <h3>Create a New Deck</h3>

              <input
                value={newTitle}
                onChange={(event) => setNewTitle(event.target.value)}
                placeholder="Deck title"
                required
              />

              <select
                value={newSubject}
                onChange={(event) => setNewSubject(event.target.value)}
              >
                <option>Computer Science</option>
                <option>Programming</option>
                <option>Mathematics</option>
                <option>English</option>
                <option>Other</option>
              </select>

              <button className="study-btn" type="submit">Save Deck</button>
            </form>
          )}

          {/* ADD SINGLE CARD FORM */}
          {showAddCard && (
            <form className="quick-review-card form-card" onSubmit={addFlashcard}>
              <h3>Add a Flashcard</h3>

              <select
                value={cardDeckId}
                onChange={(event) => setCardDeckId(event.target.value)}
                required
              >
                {data.decks.map((deck) => (
                  <option key={deck.id} value={deck.id}>{deck.title}</option>
                ))}
              </select>

              <textarea
                value={newQuestion}
                onChange={(event) => setNewQuestion(event.target.value)}
                placeholder="Enter your question"
                rows={2}
                required
              />

              <textarea
                value={newAnswer}
                onChange={(event) => setNewAnswer(event.target.value)}
                placeholder="Enter the answer"
                rows={2}
                required
              />

              <button className="study-btn" type="submit">Save Flashcard</button>
            </form>
          )}

          {/* BULK ADD 20 QUESTIONS */}
          {showBulkAdd && (
            <form className="quick-review-card form-card" onSubmit={addBulkFlashcards}>
              <h3>📝 Add 20 or More Questions</h3>
              <p>
                Select a deck, then add one question per line using
                Question | Answer format.
              </p>

              <select
                value={bulkDeckId}
                onChange={(event) => setBulkDeckId(event.target.value)}
                required
              >
                <option value="">Select a deck</option>
                {data.decks.map((deck) => (
                  <option key={deck.id} value={deck.id}>{deck.title}</option>
                ))}
              </select>

              <button
                type="button"
                className="reveal-btn"
                onClick={loadProgrammingSamples}
              >
                ✨ Load 20 Programming Sample Questions
              </button>

              <textarea
                value={bulkQuestions}
                onChange={(event) => setBulkQuestions(event.target.value)}
                placeholder={'Question 1? | Answer 1\nQuestion 2? | Answer 2\n...'}
                rows={12}
                required
              />

              <p className="bulk-help">
                Current lines: {
                  bulkQuestions.split('\n').filter((line) => line.trim()).length
                } · Minimum required: 20
              </p>

              <button className="study-btn" type="submit">
                Add Questions to Deck
              </button>
            </form>
          )}

          {/* DECK CARDS */}
          <div className="decks-grid">
            {filteredDecks.map((deck) => {
              const stats = getDeckStats(deck)

              return (
                <div className="deck-card" key={deck.id}>
                  <div className="deck-icon">{deck.icon || '📘'}</div>
                  <p>{deck.subject}</p>
                  <h3>{deck.title}</h3>
                  <p>{deck.cards.length} flashcards</p>

                  <div className="deck-progress">
                    <div className="progress-info">
                      <span>Progress</span>
                      <strong>{stats.progress}%</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${stats.progress}%` }}
                      />
                    </div>
                  </div>

                  <button
                    className="study-btn"
                    onClick={() => startStudy(deck.id)}
                    disabled={!deck.cards.length}
                  >
                    {deck.cards.length ? 'Study Now →' : 'Add Cards First'}
                  </button>

                  <button
                    className="reveal-btn"
                    onClick={() => downloadDeckPdf(deck)}
                    disabled={!deck.cards.length}
                  >
                    📄 Download PDF
                  </button>

                  <button
                    className="reveal-btn share-button"
                    onClick={() => shareDeck(deck)}
                    disabled={sharingDeckId === deck.id || !deck.cards.length}
                  >
                    {sharingDeckId === deck.id ? 'Sharing...' : '👥 Share Deck'}
                  </button>

                  <div className="deck-management-actions">
  <button
    className="management-btn"
    onClick={() => startEditingDeck(deck)}
  >
    ✏️ Edit Deck
  </button>

  <button
    className="management-btn delete-management-btn"
    onClick={() => deleteDeck(deck.id)}
  >
    🗑️ Delete Deck
  </button>

  <button
    className="management-btn manage-cards-btn"
    onClick={() =>
      setManagingDeckId(
        managingDeckId === deck.id ? null : deck.id
      )
    }
  >
    📁 Manage Cards
  </button>
</div>

                  {editingDeckId === deck.id && (
                    <form className="deck-edit-form" onSubmit={saveDeckEdit}>
                      <input
                        value={editDeckTitle}
                        onChange={(event) => setEditDeckTitle(event.target.value)}
                        placeholder="Deck title"
                        required
                      />
                      <select
                        value={editDeckSubject}
                        onChange={(event) => setEditDeckSubject(event.target.value)}
                      >
                        <option>Computer Science</option>
                        <option>Programming</option>
                        <option>Mathematics</option>
                        <option>English</option>
                        <option>Other</option>
                      </select>
                      <button type="submit">Save Changes</button>
                      <button type="button" onClick={() => setEditingDeckId(null)}>
                        Cancel
                      </button>
                    </form>
                  )}

                  {managingDeckId === deck.id && (
                    <div className="card-manager">
                      <h4>Manage Flashcards</h4>

                      {deck.cards.map((card, index) => (
                        <div className="managed-card" key={card.id}>
                          <p><strong>{index + 1}. {card.question}</strong></p>
                          <p>{card.answer}</p>

                          <button onClick={() => startEditCard(deck.id, card)}>
                            Edit
                          </button>
                          <button onClick={() => deleteCard(deck.id, card.id)}>
                            Delete
                          </button>

                          {editingCardId === card.id && (
                            <form className="card-edit-form" onSubmit={saveCardEdit}>
                              <textarea
                                value={editQuestion}
                                onChange={(event) => setEditQuestion(event.target.value)}
                                required
                              />
                              <textarea
                                value={editAnswer}
                                onChange={(event) => setEditAnswer(event.target.value)}
                                required
                              />
                              <button type="submit">Save Card</button>
                              <button
                                type="button"
                                onClick={() => setEditingCardId(null)}
                              >
                                Cancel
                              </button>
                            </form>
                          )}
                        </div>
                      ))}

                      {!deck.cards.length && <p>No cards in this deck yet.</p>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {!filteredDecks.length && <p>No matching decks found.</p>}
        </section>

        {/* AI AGENT */}
        <section className="sb-panel sb-ai-panel" id="ai-agent">
          <div className="sb-ai-heading">
            <div className="sb-ai-avatar">🤖</div>
            <div>
              <h2>StudyBuddy AI Agent</h2>
              <p>
                <span className="sb-online-dot" />
                Your personal study assistant
              </p>
            </div>
          </div>

          <div className="sb-ai-messages">
            {aiMessages.map((message, index) => (
              <div
                key={index}
                className={`sb-chat-message ${
                  message.role === 'user'
                    ? 'sb-user-message'
                    : 'sb-agent-message'
                }`}
              >
                {message.role === 'assistant' && (
                  <span className="sb-message-avatar">🤖</span>
                )}
                <p>{message.content}</p>
              </div>
            ))}

            {aiLoading && (
              <div className="sb-chat-message sb-agent-message">
                <span className="sb-message-avatar">🤖</span>
                <p>Thinking... ✨</p>
              </div>
            )}
          </div>

          <form className="sb-ai-input-area" onSubmit={sendAiMessage}>
            <input
              value={aiInput}
              onChange={(event) => setAiInput(event.target.value)}
              placeholder="Ask your AI Agent anything..."
              disabled={aiLoading}
            />
            <button type="submit" disabled={aiLoading || !aiInput.trim()}>
              ➤
            </button>
          </form>

          <div className="sb-ai-suggestions">
            <button onClick={() => setAiInput('Make a study plan for me')}>
              📅 Study plan
            </button>
            <button onClick={() => setAiInput('Explain Big O notation')}>
              💡 Explain topic
            </button>
            <button onClick={() => setAiInput('Create practice questions')}>
              📝 Practice questions
            </button>
          </div>
        </section>

        {/* REVIEW SECTION */}
        <section className="review-section" id="review-section">
          <h2>Quick Review 🧠</h2>
          <p>Test your knowledge with flashcards.</p>

          <div className="quick-review-card">
            {data.decks.some((deck) => deck.cards.length > 0) ? (
              <>
                <h3>Ready for your next study session?</h3>
                <button
                  className="reveal-btn"
                  onClick={() => {
                    const deck = data.decks.find((item) => item.cards.length)
                    if (deck) startStudy(deck.id)
                  }}
                >
                  Start Flashcard Review →
                </button>
              </>
            ) : (
              <p>Create a deck and add your first flashcard.</p>
            )}
          </div>
        </section>

        {/* LEARNING PROGRESS */}
        <section className="study-content" id="progress-details">
          <div className="section-heading">
            <div>
              <h2>Learning Progress 📊</h2>
              <p>Your results from recorded reviews.</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <h2>{totalCards}</h2>
              <p>Total Flashcards</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <h2>{correctCount}</h2>
              <p>Correct Answers</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🔁</div>
              <h2>{reviewedCount - correctCount}</h2>
              <p>Incorrect Answers</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <h2>{data.studyDays.length}</h2>
              <p>Days Studied</p>
            </div>
          </div>

          <div className="quick-review-card">
            <h3>Progress by Deck</h3>
            {data.decks.map((deck) => {
              const stats = getDeckStats(deck)
              return (
                <div className="deck-progress" key={deck.id}>
                  <div className="progress-info">
                    <span>{deck.title}</span>
                    <strong>{stats.progress}%</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${stats.progress}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* SHARED DECKS */}
        <section className="study-content" id="shared">
          <div className="section-heading">
            <div>
              <h2>Shared Decks 👥</h2>
              <p>Discover and import decks shared by other students.</p>
            </div>

            <button
              className="create-deck-btn"
              onClick={loadSharedDecks}
              disabled={loadingShared}
            >
              {loadingShared ? 'Loading...' : '🔄 Refresh'}
            </button>
          </div>

          {loadingShared ? (
            <div className="quick-review-card">Loading shared decks...</div>
          ) : sharedDecks.length === 0 ? (
            <div className="quick-review-card">
              <h3>No shared decks available</h3>
              <p>Be the first person to share a study deck!</p>
            </div>
          ) : (
            <div className="decks-grid">
              {sharedDecks.map((deck) => (
                <div className="deck-card" key={deck.id}>
                  <div className="deck-icon">{deck.icon || '📘'}</div>
                  <p>{deck.subject}</p>
                  <h3>{deck.title}</h3>
                  <p>
                    {Array.isArray(deck.cards) ? deck.cards.length : 0}
                    {' '}flashcards
                  </p>
                  <button
                    className="study-btn"
                    onClick={() => importSharedDeck(deck)}
                  >
                    📥 Import Deck
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ACHIEVEMENTS */}
        <section className="study-content" id="achievements">
          <div className="section-heading">
            <div>
              <h2>Achievements 🏆</h2>
              <p>Unlock milestones through real study activity.</p>
            </div>
          </div>

          <div className="stats-grid">
            {[
              {
                icon: '🌱',
                title: 'First Review',
                unlocked: reviewedCount >= 1,
                description: 'Review your first card.'
              },
              {
                icon: '📚',
                title: '10 Reviews',
                unlocked: reviewedCount >= 10,
                description: 'Record 10 review attempts.'
              },
              {
                icon: '🎯',
                title: 'Accuracy Star',
                unlocked: reviewedCount >= 5 && accuracy >= 80,
                description: 'Reach 80% accuracy over 5 reviews.'
              },
              {
                icon: '🔥',
                title: '3-Day Streak',
                unlocked: streak >= 3,
                description: 'Study on 3 consecutive days.'
              }
            ].map((item) => (
              <div className="stat-card" key={item.title}>
                <div className="stat-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <span>{item.unlocked ? '✅ Unlocked' : '🔒 Locked'}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SETTINGS */}
        <section className="study-content" id="settings">
          <div className="section-heading">
            <div>
              <h2>Settings ⚙️</h2>
              <p>Manage your StudyBuddy data.</p>
            </div>
          </div>

          <div className="quick-review-card">
            <h3>Data Storage</h3>
            <p>
              Your personal decks and progress are saved in this browser.
              Shared decks are stored in Supabase.
            </p>

            <button
              className="reveal-btn"
              onClick={() => {
                try {
                  const saved = localStorage.getItem(STORAGE_KEY)
                  if (saved) {
                    JSON.parse(saved)
                    setNotice('Your saved data is available in this browser.')
                  } else {
                    setNotice('No saved data found yet.')
                  }
                } catch {
                  setNotice('Could not verify your saved data.')
                }
              }}
            >
              Check Saved Data
            </button>

            <button
              className="reveal-btn reset-button"
              onClick={resetProgress}
            >
              Reset Review Progress
            </button>
          </div>
        </section>

        <footer className="app-footer">
          StudyBuddy · Learn · Revise · Remember
        </footer>
      </main>

      {/* STUDY MODAL */}
      {selectedDeck && currentCard && (
        <div
          className="study-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeStudy()
          }}
        >
          <div className="study-modal">
            <div className="study-modal-header">
              <div>
                <span className="question-label">{selectedDeck.title}</span>
                <h3>Study Session</h3>
              </div>
              <button className="close-study" onClick={closeStudy}>✕</button>
            </div>

            <p className="study-counter">
              Card {cardIndex + 1} of {selectedDeck.cards.length}
            </p>

            <div className="study-modal-progress">
              <div
                className="progress-fill"
                style={{
                  width: `${((cardIndex + 1) / selectedDeck.cards.length) * 100}%`
                }}
              />
            </div>

            <h2>{currentCard.question}</h2>

            {answerShown ? (
              <div className="answer-box">
                <strong>Answer</strong>
                <p>{currentCard.answer}</p>
              </div>
            ) : (
              <p>Think about your answer, then reveal it.</p>
            )}

            {!answerShown ? (
              <button
                className="reveal-btn"
                onClick={() => setAnswerShown(true)}
              >
                Reveal Answer
              </button>
            ) : (
              <>
                <p>How well did you know the answer?</p>
                <div className="study-actions">
                  <button
                    className="practice-btn"
                    onClick={() => recordAnswer(false)}
                  >
                    Need Practice
                  </button>
                  <button
                    className="known-btn"
                    onClick={() => recordAnswer(true)}
                  >
                    Got It ✓
                  </button>
                </div>
              </>
            )}

            <button className="cancel-study" onClick={closeStudy}>
              End Study Session
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

