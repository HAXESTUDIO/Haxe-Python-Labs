"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface LeaderboardEntry {
  id: number; name: string; xp: number; level: number;
  streak: number; challenges_solved: number; lessons_completed: number;
}

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => { setLeaders(data.leaderboard || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const getMedal = (i: number) => {
    if (i === 0) return "🥇";
    if (i === 1) return "🥈";
    if (i === 2) return "🥉";
    return `${i + 1}`;
  };

  return (
    <div className="min-h-screen bg-surface">
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🐍</span>
            <span className="text-lg font-bold gradient-text">HAXE</span>
          </Link>
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link href="/modules" className="hover:text-white transition-colors">Modules</Link>
            <Link href="/problems" className="hover:text-white transition-colors">Problems</Link>
            <Link href="/leaderboard" className="text-white font-medium">Leaderboard</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10 text-center animate-fade-in">
          <h1 className="text-4xl font-bold mb-3">
            🏆 <span className="gradient-text">Leaderboard</span>
          </h1>
          <p className="text-gray-400 text-lg">Top Python learners ranked by XP</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl skeleton" />
            ))}
          </div>
        ) : leaders.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl">
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-lg font-semibold mb-2">No Rankings Yet</h3>
            <p className="text-gray-400">Be the first to earn XP and appear on the leaderboard!</p>
            <Link href="/modules" className="inline-block mt-4 px-6 py-2.5 bg-accent rounded-lg text-sm font-medium">
              Start Learning →
            </Link>
          </div>
        ) : (
          <div className="space-y-3 stagger-children">
            {/* Header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-3 text-xs text-gray-500 font-medium uppercase">
              <div className="col-span-1">Rank</div>
              <div className="col-span-4">Name</div>
              <div className="col-span-2 text-right">XP</div>
              <div className="col-span-1 text-right">Level</div>
              <div className="col-span-2 text-right">Problems</div>
              <div className="col-span-2 text-right">Streak</div>
            </div>

            {leaders.map((entry, i) => (
              <div
                key={entry.id}
                className={`grid grid-cols-12 gap-4 items-center p-5 rounded-xl glass card-hover ${
                  i < 3 ? "border border-yellow-500/10" : ""
                }`}
              >
                <div className="col-span-1 text-lg font-bold">{getMedal(i)}</div>
                <div className="col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-blue-500 flex items-center justify-center text-sm font-bold">
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold">{entry.name}</div>
                      <div className="text-xs text-gray-500">Level {entry.level}</div>
                    </div>
                  </div>
                </div>
                <div className="col-span-2 text-right font-bold text-accent-light">⚡ {entry.xp.toLocaleString()}</div>
                <div className="col-span-1 text-right text-gray-400">{entry.level}</div>
                <div className="col-span-2 text-right text-gray-400">{entry.challenges_solved}</div>
                <div className="col-span-2 text-right">
                  {entry.streak > 0 && <span className="text-orange-400">🔥 {entry.streak}d</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
