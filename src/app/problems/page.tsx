"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Problem {
  id: number; title: string; description: string; difficulty: string;
  xp_reward: number; tags: string[]; module_id: number;
}

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetch("/api/problems")
      .then((r) => r.json())
      .then((data) => { setProblems(data.problems || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = problems.filter((p) =>
    filter === "all" ? true : p.difficulty === filter
  );

  const difficultyColor = (d: string) => {
    switch (d) {
      case "easy": return "bg-green-500/10 text-green-400 border-green-500/20";
      case "medium": return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
      case "hard": return "bg-red-500/10 text-red-400 border-red-500/20";
      case "expert": return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      default: return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🐍</span>
            <span className="text-lg font-bold gradient-text">HAXE</span>
          </Link>
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link href="/modules" className="hover:text-white transition-colors">Modules</Link>
            <Link href="/problems" className="text-white font-medium">Problems</Link>
            <Link href="/lab" className="hover:text-white transition-colors">Lab</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10 animate-fade-in">
          <h1 className="text-4xl font-bold mb-3">
            Practice <span className="gradient-text">Problems</span>
          </h1>
          <p className="text-gray-400 text-lg">Sharpen your skills with real coding challenges</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-8 flex-wrap">
          {["all", "easy", "medium", "hard", "expert"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                filter === f ? "bg-accent text-white" : "glass text-gray-400 hover:text-white"
              }`}
            >
              {f === "all" ? `All (${problems.length})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${problems.filter((p) => p.difficulty === f).length})`}
            </button>
          ))}
        </div>

        {/* Problem List */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xl skeleton" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl">
            <div className="text-4xl mb-4">💻</div>
            <h3 className="text-lg font-semibold mb-2">No Problems Found</h3>
            <p className="text-gray-400">Try a different filter or check back later.</p>
          </div>
        ) : (
          <div className="space-y-3 stagger-children">
            {filtered.map((problem, i) => (
              <Link
                key={problem.id}
                href={`/problems/${problem.id}`}
                className="block group p-5 rounded-xl glass card-hover"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600 font-mono w-8">{i + 1}</span>
                    <div>
                      <h3 className="font-semibold group-hover:text-accent-light transition-colors">
                        {problem.title}
                      </h3>
                      <div className="flex gap-2 mt-1.5">
                        {(problem.tags || []).slice(0, 3).map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-full text-xs bg-white/5 text-gray-500">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${difficultyColor(problem.difficulty)}`}>
                      {problem.difficulty}
                    </span>
                    <span className="text-sm text-gray-500">⚡ {problem.xp_reward}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
