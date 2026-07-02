"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface User {
  id: number; name: string; email: string; role: string; xp: number;
  level: number; coins: number; streak: number; longestStreak: number;
  challengesSolved: number; lessonsCompleted: number; accuracy: number;
  totalTimeMinutes: number;
}

interface Module {
  id: number; number: number; title: string; description: string;
  icon: string; color: string; totalLessons: number; totalXp: number; isLocked: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/modules").then((r) => r.json()),
    ]).then(([userData, moduleData]) => {
      if (!userData.user) {
        router.push("/login");
        return;
      }
      setUser(userData.user);
      setModules(moduleData.modules || []);
      setLoading(false);
    }).catch(() => router.push("/login"));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const xpToNext = (user.level * 500) - user.xp;
  const xpProgress = ((user.xp % 500) / 500) * 100;

  return (
    <div className="min-h-screen bg-surface">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl">🐍</span>
            <span className="text-lg font-bold gradient-text">HAXE</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
            <Link href="/dashboard" className="text-white font-medium">Dashboard</Link>
            <Link href="/modules" className="hover:text-white transition-colors">Modules</Link>
            <Link href="/problems" className="hover:text-white transition-colors">Problems</Link>
            <Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-yellow-500/10 text-yellow-400 text-sm">
              <span>🪙</span> {user.coins}
            </div>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/10 text-accent-light text-sm">
              <span>⚡</span> {user.xp} XP
            </div>
            <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white transition-colors">
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold mb-1">
            Welcome back, <span className="gradient-text">{user.name}</span>! 👋
          </h1>
          <p className="text-gray-400">Continue your Python mastery journey</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8 stagger-children">
          {[
            { label: "Level", value: user.level, icon: "🎮", color: "from-violet-500/20 to-purple-500/20" },
            { label: "Total XP", value: user.xp.toLocaleString(), icon: "⚡", color: "from-blue-500/20 to-cyan-500/20" },
            { label: "Streak", value: `${user.streak} days`, icon: "🔥", color: "from-orange-500/20 to-red-500/20" },
            { label: "Problems", value: user.challengesSolved, icon: "✅", color: "from-green-500/20 to-emerald-500/20" },
            { label: "Lessons", value: user.lessonsCompleted, icon: "📖", color: "from-pink-500/20 to-rose-500/20" },
            { label: "Coins", value: user.coins, icon: "🪙", color: "from-yellow-500/20 to-amber-500/20" },
          ].map((stat) => (
            <div key={stat.label} className={`p-5 rounded-2xl bg-gradient-to-br ${stat.color} border border-white/5 card-hover`}>
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Level Progress */}
        <div className="p-6 rounded-2xl glass mb-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-sm text-gray-400">Level {user.level}</span>
              <span className="mx-2 text-gray-600">→</span>
              <span className="text-sm text-accent-light">Level {user.level + 1}</span>
            </div>
            <span className="text-sm text-gray-400">{xpToNext > 0 ? xpToNext : 0} XP to next level</span>
          </div>
          <div className="h-3 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-accent to-blue-500 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${Math.min(xpProgress, 100)}%` }}
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-8 stagger-children">
          <Link href="/modules" className="group p-6 rounded-2xl glass card-hover">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">📚</div>
              <div>
                <h3 className="font-semibold">Continue Learning</h3>
                <p className="text-sm text-gray-400">Pick up where you left off</p>
              </div>
            </div>
          </Link>
          <Link href="/problems" className="group p-6 rounded-2xl glass card-hover">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">💻</div>
              <div>
                <h3 className="font-semibold">Practice Problems</h3>
                <p className="text-sm text-gray-400">Solve coding challenges</p>
              </div>
            </div>
          </Link>
          <Link href="/lab" className="group p-6 rounded-2xl glass card-hover">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">🧪</div>
              <div>
                <h3 className="font-semibold">Open Lab</h3>
                <p className="text-sm text-gray-400">Free Python playground</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Modules Grid */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Python Modules</h2>
            <Link href="/modules" className="text-sm text-accent hover:text-accent-light transition-colors">
              View All →
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
            {modules.slice(0, 8).map((mod) => (
              <Link
                key={mod.id}
                href={mod.isLocked && mod.number > 1 ? "#" : `/modules/${mod.id}`}
                className={`group p-5 rounded-2xl glass card-hover relative overflow-hidden ${mod.isLocked && mod.number > 1 ? "opacity-50" : ""}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${mod.color} opacity-5 group-hover:opacity-10 transition-opacity`} />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl group-hover:scale-110 transition-transform">{mod.icon}</span>
                    {mod.isLocked && mod.number > 1 && <span className="text-lg">🔒</span>}
                  </div>
                  <h3 className="font-semibold mb-1 text-sm">Module {mod.number}</h3>
                  <p className="text-sm text-gray-300 line-clamp-1">{mod.title}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                    <span>📖 {mod.totalLessons} lessons</span>
                    <span>⚡ {mod.totalXp} XP</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Achievements Preview */}
        <div className="p-6 rounded-2xl glass animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <h2 className="text-xl font-bold mb-4">🏅 Recent Achievements</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { icon: "👶", name: "First Steps", desc: "Complete first lesson" },
              { icon: "🧩", name: "Problem Solver", desc: "Solve 10 problems" },
              { icon: "🔥", name: "Streak Master", desc: "7-day streak" },
              { icon: "💯", name: "Century", desc: "Earn 1000 XP" },
              { icon: "⚡", name: "Speed Demon", desc: "Solve in < 60s" },
            ].map((a) => (
              <div key={a.name} className="text-center p-4 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                <div className="text-3xl mb-2">{a.icon}</div>
                <div className="text-xs font-medium">{a.name}</div>
                <div className="text-xs text-gray-500 mt-1">{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
