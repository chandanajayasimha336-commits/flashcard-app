import { useState, useEffect } from "react";
import "./App.css";

const initialCards = [
  { id: 1, question: "What does JSX stand for?", answer: "JavaScript XML" },
  { id: 2, question: "Which hook stores state in React?", answer: "useState" },
  { id: 3, question: "How do you pass data to a child component?", answer: "Through props" },
];

function App() {
  const [cards, setCards] = useState(() => {
    try {
      const saved = localStorage.getItem("flashcards");
      return saved ? JSON.parse(saved) : initialCards;
    } catch {
       return initialCards;
     }
  });

  useEffect(() => {
    localStorage.setItem("flashcards", JSON.stringify(cards));
  }, [cards]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);

  // State for the new card form
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [summary, setSummary] = useState("");

  const currentCard = cards[currentIndex];

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };
  const handlePrev = () => {
    if (cards.length === 0) return;
     setIsFlipped(false);
      setCurrentIndex((prev) => (prev - 1 >= 0 ? prev - 1 : cards.length - 1));
  };
  const handleNext = () => {
   setIsFlipped(false);
   const finalScore = knownCount;
   setCurrentIndex(0);
   setKnownCount(0);
   setSummary(`Cycle complete! You scored ${finalScore} / ${cards.length}.`);
    if (currentIndex + 1 < cards.length) {
    // Still inside the deck: go to the next card
      setCurrentIndex(currentIndex + 1);
    } else {
    // Cycle finished! Loop back to card 1 and reset "Got it"
     const finalScore = knownCount;
     setCurrentIndex(0);
     setKnownCount(0);
     setSummary(`Cycle complete! You scored ${finalScore} / ${cards.length}.`);
    }
  };

 const handleGotIt = () => {
    const nextScore = knownCount + 1;
    setIsFlipped(false);

   if (currentIndex + 1 < cards.length) {
     setKnownCount(nextScore);
     setCurrentIndex(currentIndex + 1);
    } else {
       setCurrentIndex(0);
       setKnownCount(0);
       setSummary(`Cycle complete! You scored ${nextScore} / ${cards.length}.`);
     }
  };
  const handleReset = () => {
    setKnownCount(0);
    setCurrentIndex(0);
    setIsFlipped(false);
  };
  //add a deletecard safe feature
  const handleDeleteCard = () => {
     const updatedCards = cards.filter((_, index) => index !== currentIndex);
     setCards(updatedCards);
     setIsFlipped(false);
     setSummary("");

     if (updatedCards.length === 0) {
        setCurrentIndex(0);
        setKnownCount(0);
      } else if (currentIndex >= updatedCards.length) {
          setCurrentIndex(updatedCards.length - 1);
       }
  };


  // Add a new flashcard to the array
  const handleAddCard = (e) => {
    e.preventDefault(); // Prevents page reload
    if (!newQuestion.trim() || !newAnswer.trim()) return;

    const newCard = {
      id: Date.now(),
      question: newQuestion.trim(),
      answer: newAnswer.trim(),
    };

    setCards([...cards, newCard]);
    setNewQuestion("");
    setNewAnswer("");
  };

  const handleShuffle = () => {
    if (cards.length <= 1) return;

    const shuffled = [...cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownCount(0);
    setSummary("");
  };
  useEffect(() => {
   const handleKeyDown = (e) => {
    // Don't hijack typing inside inputs, textareas, or selects
    const tag = e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.code === "Space") {
      e.preventDefault(); // Stops Space from scrolling the page
      handleFlip();
    } else if (e.key === "ArrowRight") {
      handleNext();
    } else if (e.key === "ArrowLeft") {
      handlePrev();
    }
  };

  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
 }, [cards.length, currentIndex, isFlipped]);

  return (
    <div className="app">
      <h1>React Flashcards</h1>
      <p className="stats">
        Card {currentIndex + 1} of {cards.length} | Got it: {knownCount}
      </p>

        
        {summary && <p className="summary">{summary}</p>}

        {cards.length > 0 ? (
        <div className="scene" onClick={handleFlip}>
         <div className={`card ${isFlipped ? "is-flipped" : ""}`}>
          <div className="card-face card-front">
           <h2>{currentCard.question}</h2>
            <small>Click to reveal answer</small>
          </div>
          <div className="card-face card-back">
            <h2>{currentCard.answer}</h2>
            <small>Click to see question</small>
          </div>
         </div>
        </div>
       ) : (
         <div className="scene">
          <div className="card">
           <div className="card-face card-front">
             <h2>No cards left</h2>
             <small>Add a new flashcard below to start studying.</small>
           </div>
          </div>
        </div>
       )}

      <div className="buttons">
        <button className="btn-got-it" onClick={handleGotIt}>Got It</button>
        <button className="btn-review" onClick={handleNext}>Need to Review</button>
        <button className="btn-shuffle" onClick={handleShuffle} disabled={cards.length <= 1}>Shuffle</button>
        <button className="btn-reset-score" onClick={handleReset}>Reset Score</button>
        <button className="btn-delete" onClick={handleDeleteCard} disabled={cards.length === 0}>Delete Card</button>
      </div>

      {/* New Card Form */}
      <form className="add-form" onSubmit={handleAddCard}>
        <h3>Add a New Flashcard</h3>
        <input
          type="text"
          placeholder="Enter question..."
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
        />
        <input
          type="text"
          placeholder="Enter answer..."
          value={newAnswer}
          onChange={(e) => setNewAnswer(e.target.value)}
        />
        <button type="submit" className="btn-add">Add Card</button>
      </form>
    </div>
  );
}

export default App;