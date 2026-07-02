"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";

interface Module {
  id: number; number: number; title: string; description: string;
  icon: string; color: string; totalLessons: number; totalXp: number;
}

interface Lesson {
  id: number; moduleId: number; title: string; slug: string;
  content: string; objectives: string[]; theory: string | null;
  examples: { code: string; explanation: string }[];
  commonMistakes: string[]; bestPractices: string[];
  summary: string | null; xpReward: number; orderIndex: number;
}

interface Problem {
  id: number; title: string; difficulty: string; xpReward: number; tags: string[];
}

interface Quiz {
  id: number; title: string; xpReward: number; passingScore: number;
  questions: { question: string; options: string[]; correctIndex: number; explanation: string }[];
}

export default function ModuleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [mod, setMod] = useState<Module | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeTab, setActiveTab] = useState<"lessons" | "problems" | "quizzes">("lessons");
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/modules/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setMod(data.module);
        setLessons(data.lessons || []);
        setProblems(data.problems || []);
        setQuizzes(data.quizzes || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!mod) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Module Not Found</h1>
          <Link href="/modules" className="text-accent">Back to Modules</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/modules" className="text-gray-400 hover:text-white transition-colors">← Back</Link>
            <span className="text-gray-600">|</span>
            <span className="text-sm text-gray-400">Module {mod.number}</span>
          </div>
          <Link href="/lab" className="px-4 py-2 bg-accent hover:bg-accent-light rounded-lg text-sm font-medium transition-all">
            🧪 Open Lab
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Module Header */}
        <div className="p-8 rounded-2xl glass mb-8 animate-fade-in relative overflow-hidden">
          <div className={`absolute inset-0 bg-gradient-to-br ${mod.color} opacity-5`} />
          <div className="relative z-10 flex items-start gap-6">
            <div className="text-6xl animate-bounce-subtle">{mod.icon}</div>
            <div className="flex-1">
              <div className="text-sm text-gray-500 font-medium mb-1">MODULE {mod.number}</div>
              <h1 className="text-3xl font-bold mb-2">{mod.title}</h1>
              <p className="text-gray-400 mb-4">{mod.description}</p>
              <div className="flex items-center gap-6 text-sm text-gray-500">
                <span>📖 {lessons.length} Lessons</span>
                <span>💻 {problems.length} Problems</span>
                <span>📝 {quizzes.length} Quizzes</span>
                <span>⚡ {mod.totalXp} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(["lessons", "problems", "quizzes"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSelectedLesson(null); }}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab ? "bg-accent text-white" : "glass text-gray-400 hover:text-white"
              }`}
            >
              {tab === "lessons" && "📖 "}
              {tab === "problems" && "💻 "}
              {tab === "quizzes" && "📝 "}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === "lessons" && !selectedLesson && (
          <div className="space-y-3 stagger-children">
            {lessons.length === 0 ? (
              <div className="text-center py-16 glass rounded-2xl">
                <div className="text-4xl mb-4">📚</div>
                <h3 className="text-lg font-semibold mb-2">Lessons Coming Soon</h3>
                <p className="text-gray-400">This module&apos;s lessons are being prepared.</p>
                <Link href="/lab" className="inline-block mt-4 px-6 py-2.5 bg-accent rounded-lg text-sm">
                  Practice in Lab →
                </Link>
              </div>
            ) : (
              lessons.map((lesson, i) => (
                <button
                  key={lesson.id}
                  onClick={() => setSelectedLesson(lesson)}
                  className="w-full text-left group p-5 rounded-xl glass card-hover flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center text-sm font-bold text-accent-light shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold group-hover:text-accent-light transition-colors">{lesson.title}</h3>
                    <p className="text-sm text-gray-500 truncate">{lesson.content.slice(0, 100)}...</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 shrink-0">
                    <span>⚡ {lesson.xpReward} XP</span>
                    <span className="text-gray-600">→</span>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* Lesson Detail */}
        {activeTab === "lessons" && selectedLesson && (
          <div className="animate-fade-in">
            <button
              onClick={() => setSelectedLesson(null)}
              className="mb-4 text-sm text-gray-400 hover:text-white transition-colors"
            >
              ← Back to Lessons
            </button>

            <div className="space-y-8">
              {/* Lesson Header */}
              <div className="p-6 rounded-2xl glass">
                <h2 className="text-2xl font-bold mb-3">{selectedLesson.title}</h2>
                <p className="text-gray-400 leading-relaxed">{selectedLesson.content}</p>
              </div>

              {/* Objectives */}
              {selectedLesson.objectives && selectedLesson.objectives.length > 0 && (
                <div className="p-6 rounded-2xl glass">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">🎯 Learning Objectives</h3>
                  <ul className="space-y-2">
                    {selectedLesson.objectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-300">
                        <span className="text-success mt-0.5">✓</span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Theory */}
              {selectedLesson.theory && (
                <div className="p-6 rounded-2xl glass">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">📖 Theory</h3>
                  <p className="text-gray-300 leading-relaxed whitespace-pre-line">{selectedLesson.theory}</p>
                </div>
              )}

              {/* Examples */}
              {selectedLesson.examples && selectedLesson.examples.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">💻 Code Examples</h3>
                  {selectedLesson.examples.map((ex, i) => (
                    <div key={i} className="rounded-2xl glass overflow-hidden">
                      <div className="p-4 bg-black/40 border-b border-white/5">
                        <pre className="text-sm text-green-400 font-mono overflow-x-auto whitespace-pre">{ex.code}</pre>
                      </div>
                      <div className="p-4">
                        <p className="text-sm text-gray-400">{ex.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Common Mistakes */}
              {selectedLesson.commonMistakes && selectedLesson.commonMistakes.length > 0 && (
                <div className="p-6 rounded-2xl glass border-l-4 border-warning">
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">⚠️ Common Mistakes</h3>
                  <ul className="space-y-2">
                    {selectedLesson.commonMistakes.map((m, i) => (
                      <li key={i} className="text-gray-300 text-sm flex items-start gap-2">
                        <span className="text-warning">•</span> {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Best Practices */}
              {selectedLesson.bestPractices && selectedLesson.bestPractices.length > 0 && (
                <div className="p-6 rounded-2xl glass border-l-4 border-success">
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">✅ Best Practices</h3>
                  <ul className="space-y-2">
                    {selectedLesson.bestPractices.map((p, i) => (
                      <li key={i} className="text-gray-300 text-sm flex items-start gap-2">
                        <span className="text-success">•</span> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Summary */}
              {selectedLesson.summary && (
                <div className="p-6 rounded-2xl glass border-l-4 border-accent">
                  <h3 className="text-lg font-semibold mb-3">📋 Summary</h3>
                  <p className="text-gray-300 leading-relaxed">{selectedLesson.summary}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4">
                <Link
                  href={`/lab?module=${mod.id}&lesson=${selectedLesson.id}`}
                  className="px-6 py-3 bg-accent hover:bg-accent-light rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-accent/20"
                >
                  🧪 Open Lab for this Lesson
                </Link>
                <button
                  onClick={async () => {
                    await fetch("/api/progress", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ moduleId: mod.id, lessonId: selectedLesson.id, completed: true, score: 100, timeSpentMinutes: 5 }),
                    });
                    alert("Lesson marked as completed! +50 XP");
                  }}
                  className="px-6 py-3 glass rounded-xl font-semibold hover:bg-white/10 transition-all"
                >
                  ✅ Mark as Complete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Problems Tab */}
        {activeTab === "problems" && (
          <div className="space-y-3 stagger-children">
            {problems.length === 0 ? (
              <div className="text-center py-16 glass rounded-2xl">
                <div className="text-4xl mb-4">💻</div>
                <h3 className="text-lg font-semibold mb-2">Problems Coming Soon</h3>
                <p className="text-gray-400">Practice problems for this module are being created.</p>
              </div>
            ) : (
              problems.map((problem) => (
                <Link
                  key={problem.id}
                  href={`/problems/${problem.id}`}
                  className="block group p-5 rounded-xl glass card-hover"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        problem.difficulty === "easy" ? "bg-green-400" :
                        problem.difficulty === "medium" ? "bg-yellow-400" :
                        problem.difficulty === "hard" ? "bg-red-400" : "bg-purple-400"
                      }`} />
                      <div>
                        <h3 className="font-semibold group-hover:text-accent-light transition-colors">{problem.title}</h3>
                        <div className="flex gap-2 mt-1">
                          {problem.tags?.map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-full text-xs bg-white/5 text-gray-500">{tag}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                        problem.difficulty === "easy" ? "bg-green-500/10 text-green-400" :
                        problem.difficulty === "medium" ? "bg-yellow-500/10 text-yellow-400" :
                        problem.difficulty === "hard" ? "bg-red-500/10 text-red-400" : "bg-purple-500/10 text-purple-400"
                      }`}>
                        {problem.difficulty}
                      </span>
                      <span className="text-gray-500">⚡ {problem.xpReward}</span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {/* Quizzes Tab */}
        {activeTab === "quizzes" && (
          <div className="space-y-3 stagger-children">
            {quizzes.length === 0 ? (
              <div className="text-center py-16 glass rounded-2xl">
                <div className="text-4xl mb-4">📝</div>
                <h3 className="text-lg font-semibold mb-2">Quizzes Coming Soon</h3>
                <p className="text-gray-400">Quizzes for this module are being prepared.</p>
              </div>
            ) : (
              quizzes.map((quiz) => (
                <Link
                  key={quiz.id}
                  href={`/quizzes/${quiz.id}`}
                  className="block group p-5 rounded-xl glass card-hover"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold group-hover:text-accent-light transition-colors">{quiz.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">{quiz.questions?.length || 0} questions · Pass: {quiz.passingScore}%</p>
                    </div>
                    <span className="text-sm text-gray-500">⚡ {quiz.xpReward} XP</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
