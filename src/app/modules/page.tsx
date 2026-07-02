"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Module {
  id: number; number: number; title: string; description: string;
  icon: string; color: string; totalLessons: number; totalXp: number; isLocked: boolean;
}

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "beginner" | "intermediate" | "advanced">("all");

  useEffect(() => {
    fetch("/api/modules")
      .then((r) => r.json())
      .then((data) => { setModules(data.modules || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filteredModules = modules.filter((m) => {
    if (filter === "beginner") return m.number <= 12;
    if (filter === "intermediate") return m.number > 12 && m.number <= 24;
    if (filter === "advanced") return m.number > 24;
    return true;
  });

  const getDifficulty = (n: number) => {
    if (n <= 12) return { label: "Beginner", color: "bg-green-500/20 text-green-400" };
    if (n <= 24) return { label: "Intermediate", color: "bg-yellow-500/20 text-yellow-400" };
    return { label: "Advanced", color: "bg-red-500/20 text-red-400" };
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
            <Link href="/modules" className="text-white font-medium">Modules</Link>
            <Link href="/problems" className="hover:text-white transition-colors">Problems</Link>
            <Link href="/lab" className="hover:text-white transition-colors">Lab</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-10 animate-fade-in">
          <h1 className="text-4xl font-bold mb-3">
            Python <span className="gradient-text">Curriculum</span>
          </h1>
          <p className="text-gray-400 text-lg">32 comprehensive modules from beginner to expert</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-8 flex-wrap">
          {(["all", "beginner", "intermediate", "advanced"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                filter === f ? "bg-accent text-white" : "glass text-gray-400 hover:text-white"
              }`}
            >
              {f === "all" ? "All Modules" : f.charAt(0).toUpperCase() + f.slice(1)}
              {f === "beginner" && " (1-12)"}
              {f === "intermediate" && " (13-24)"}
              {f === "advanced" && " (25-32)"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 rounded-2xl skeleton" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {filteredModules.map((mod) => {
              const diff = getDifficulty(mod.number);
              return (
                <Link
                  key={mod.id}
                  href={`/modules/${mod.id}`}
                  className="group relative p-6 rounded-2xl glass card-hover overflow-hidden"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${mod.color} opacity-5 group-hover:opacity-10 transition-opacity`} />
                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-4xl group-hover:scale-110 transition-transform">{mod.icon}</div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${diff.color}`}>
                        {diff.label}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mb-1 font-medium">MODULE {mod.number}</div>
                    <h3 className="text-lg font-bold mb-2">{mod.title}</h3>
                    <p className="text-sm text-gray-400 line-clamp-2 mb-4">{mod.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">📖 {mod.totalLessons} lessons</span>
                      <span className="flex items-center gap-1">⚡ {mod.totalXp} XP</span>
                    </div>
                    {/* Progress bar placeholder */}
                    <div className="mt-4 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-accent to-blue-500 rounded-full" style={{ width: "0%" }} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
