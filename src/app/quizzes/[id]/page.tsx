"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";

interface Quiz {
  id: number;
  title: string;
  xpReward: number;
  passingScore: number;
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export default function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/quizzes/${id}`)
      .then((r) => r.json())
      .then((data) => { setQuiz(data.quiz); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Quiz Not Found</h1>
          <Link href="/modules" className="text-accent">Back to Modules</Link>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQ];
  const totalQuestions = quiz.questions.length;
  const isAnswered = answers[currentQ] !== undefined;

  const calculateScore = () => {
    let correct = 0;
    for (let i = 0; i < totalQuestions; i++) {
      if (answers[i] === quiz.questions[i].correctIndex) correct++;
    }
    return Math.round((correct / totalQuestions) * 100);
  };

  const handleSubmitQuiz = async () => {
    setSubmitted(true);
    const score = calculateScore();

    // Save progress
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId: 1,
          lessonId: null,
          completed: score >= quiz.passingScore,
          score,
          timeSpentMinutes: 5,
        }),
      });
    } catch {}
  };

  if (submitted) {
    const score = calculateScore();
    const passed = score >= quiz.passingScore;

    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-4">
        <div className="max-w-lg w-full animate-scale-in">
          <div className="p-8 rounded-2xl glass text-center">
            <div className="text-6xl mb-4">{passed ? "🎉" : "😔"}</div>
            <h2 className="text-2xl font-bold mb-2">
              {passed ? "Quiz Passed!" : "Keep Practicing!"}
            </h2>
            <p className="text-gray-400 mb-6">{quiz.title}</p>

            <div className="w-32 h-32 mx-auto mb-6 relative">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={passed ? "#22c55e" : "#ef4444"}
                  strokeWidth="3"
                  strokeDasharray={`${score}, 100`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold">{score}%</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-3 rounded-xl bg-white/5">
                <div className="text-lg font-bold text-success">{Object.values(answers).filter((a, i) => a === quiz.questions[i].correctIndex).length}</div>
                <div className="text-xs text-gray-500">Correct</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5">
                <div className="text-lg font-bold text-danger">{totalQuestions - Object.values(answers).filter((a, i) => a === quiz.questions[i].correctIndex).length}</div>
                <div className="text-xs text-gray-500">Wrong</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5">
                <div className="text-lg font-bold text-accent-light">⚡ {passed ? quiz.xpReward : 0}</div>
                <div className="text-xs text-gray-500">XP Earned</div>
              </div>
            </div>

            {/* Review answers */}
            <div className="text-left space-y-3 mb-6">
              {quiz.questions.map((q, i) => {
                const isCorrect = answers[i] === q.correctIndex;
                return (
                  <div key={i} className={`p-3 rounded-lg border ${isCorrect ? "border-success/20 bg-success/5" : "border-danger/20 bg-danger/5"}`}>
                    <div className="flex items-center gap-2 text-sm">
                      <span>{isCorrect ? "✅" : "❌"}</span>
                      <span className="font-medium">{q.question}</span>
                    </div>
                    {!isCorrect && (
                      <p className="text-xs text-gray-400 mt-1 ml-6">
                        Correct: {q.options[q.correctIndex]} — {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 justify-center">
              <Link href="/modules" className="px-6 py-2.5 glass rounded-xl font-medium hover:bg-white/10 transition-all">
                Back to Modules
              </Link>
              <button
                onClick={() => { setSubmitted(false); setAnswers({}); setCurrentQ(0); }}
                className="px-6 py-2.5 bg-accent rounded-xl font-medium hover:bg-accent-light transition-all"
              >
                Retry Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/modules" className="text-gray-400 hover:text-white text-sm transition-colors">← Back</Link>
          <span className="text-sm font-medium">{quiz.title}</span>
          <span className="text-sm text-gray-500">{currentQ + 1} / {totalQuestions}</span>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Progress */}
        <div className="h-2 bg-white/5 rounded-full mb-8 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${((currentQ + 1) / totalQuestions) * 100}%` }}
          />
        </div>

        {/* Question */}
        <div className="animate-fade-in" key={currentQ}>
          <h2 className="text-2xl font-bold mb-8">{question.question}</h2>

          <div className="space-y-3 mb-8">
            {question.options.map((option, i) => {
              const isSelected = answers[currentQ] === i;
              const isCorrect = isAnswered && i === question.correctIndex;
              const isWrong = isAnswered && isSelected && i !== question.correctIndex;

              return (
                <button
                  key={i}
                  onClick={() => {
                    if (!isAnswered) {
                      setAnswers({ ...answers, [currentQ]: i });
                      setShowExplanation(true);
                    }
                  }}
                  disabled={isAnswered}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    isCorrect ? "border-success bg-success/10 text-success" :
                    isWrong ? "border-danger bg-danger/10 text-danger" :
                    isSelected ? "border-accent bg-accent/10" :
                    "border-white/10 glass hover:border-white/20 hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                      isCorrect ? "bg-success/20" :
                      isWrong ? "bg-danger/20" :
                      isSelected ? "bg-accent/20" :
                      "bg-white/5"
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span>{option}</span>
                    {isCorrect && <span className="ml-auto">✅</span>}
                    {isWrong && <span className="ml-auto">❌</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {showExplanation && isAnswered && (
            <div className="p-4 rounded-xl bg-accent/5 border border-accent/10 mb-8 animate-fade-in">
              <p className="text-sm text-gray-300">💡 {question.explanation}</p>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={() => { setCurrentQ(Math.max(0, currentQ - 1)); setShowExplanation(false); }}
              disabled={currentQ === 0}
              className="px-6 py-2.5 glass rounded-xl font-medium hover:bg-white/10 transition-all disabled:opacity-30"
            >
              ← Previous
            </button>
            {currentQ < totalQuestions - 1 ? (
              <button
                onClick={() => { setCurrentQ(currentQ + 1); setShowExplanation(false); }}
                disabled={!isAnswered}
                className="px-6 py-2.5 bg-accent rounded-xl font-medium hover:bg-accent-light transition-all disabled:opacity-30"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(answers).length < totalQuestions}
                className="px-6 py-2.5 bg-success rounded-xl font-medium hover:bg-green-600 transition-all disabled:opacity-30"
              >
                Submit Quiz ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
