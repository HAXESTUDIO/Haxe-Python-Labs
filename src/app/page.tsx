"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const FEATURES = [
  { icon: "🧪", title: "Interactive Labs", desc: "Write and execute real Python code in your browser with our Monaco-powered IDE" },
  { icon: "📚", title: "32 Modules", desc: "From basics to deep learning — a complete Python curriculum covering every topic" },
  { icon: "🏆", title: "5000+ Problems", desc: "Practice with problems sorted by difficulty, topic, and company" },
  { icon: "🤖", title: "AI Tutor", desc: "Get instant help, error explanations, and optimization suggestions" },
  { icon: "📊", title: "Progress Tracking", desc: "Track XP, streaks, levels, achievements, and learning analytics" },
  { icon: "🎓", title: "Certificates", desc: "Earn verified certificates with unique IDs and QR verification" },
];

const STATS = [
  { label: "Modules", value: "32", icon: "📦" },
  { label: "Lessons", value: "200+", icon: "📖" },
  { label: "Problems", value: "5000+", icon: "💡" },
  { label: "Projects", value: "50+", icon: "🚀" },
];

const CODE_EXAMPLE = `# Welcome to HAXE Python Labs! 🐍
def fibonacci(n):
    """Generate Fibonacci sequence"""
    a, b = 0, 1
    result = []
    for _ in range(n):
        result.append(a)
        a, b = b, a + b
    return result

# Run it!
print(fibonacci(10))
# [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`;

function TypeWriter({ text, speed = 30 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timer = setTimeout(() => {
        setDisplayed((prev) => prev + text[index]);
        setIndex((i) => i + 1);
      }, speed);
      return () => clearTimeout(timer);
    }
  }, [index, text, speed]);

  return (
    <span>
      {displayed}
      {index < text.length && <span className="animate-pulse">|</span>}
    </span>
  );
}

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full opacity-20"
          style={{
            width: Math.random() * 6 + 2 + "px",
            height: Math.random() * 6 + 2 + "px",
            background: `hsl(${Math.random() * 60 + 230}, 80%, 70%)`,
            left: Math.random() * 100 + "%",
            top: Math.random() * 100 + "%",
            animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: Math.random() * 3 + "s",
          }}
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    // Auto-seed on first visit
    fetch("/api/seed", { method: "POST" }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🐍</span>
            <span className="text-xl font-bold gradient-text">HAXE</span>
            <span className="text-sm text-gray-400 hidden sm:inline">Python Labs</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#modules" className="hover:text-white transition-colors">Curriculum</a>
            <a href="#stats" className="hover:text-white transition-colors">Stats</a>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm text-gray-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-5 py-2 text-sm bg-accent hover:bg-accent-light rounded-lg font-medium transition-all hover:shadow-lg hover:shadow-accent/20"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        <FloatingParticles />
        {/* Gradient orbs */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-gray-300">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Now with AI-powered tutoring
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
              <span className="gradient-text">Master Python</span>
              <br />
              <span className="text-white">From Zero to Hero</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-lg leading-relaxed">
              Learn • Practice • Build • Master Python with interactive labs,
              real code execution, 5000+ problems, and AI-powered guidance.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/register"
                className="px-8 py-4 bg-accent hover:bg-accent-light rounded-xl font-semibold text-lg transition-all hover:shadow-xl hover:shadow-accent/30 hover:-translate-y-0.5"
              >
                Start Learning Free →
              </Link>
              <Link
                href="/modules"
                className="px-8 py-4 glass rounded-xl font-semibold text-lg hover:bg-white/10 transition-all"
              >
                Explore Curriculum
              </Link>
            </div>
            <div className="flex items-center gap-8 pt-4">
              {STATS.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-2xl font-bold text-white">{s.value}</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Code Preview */}
          <div className="animate-slide-up hidden lg:block" style={{ animationDelay: "0.2s" }}>
            <div className="rounded-2xl overflow-hidden glass border border-white/10 shadow-2xl shadow-black/50">
              <div className="flex items-center gap-2 px-4 py-3 bg-black/30 border-b border-white/5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-3 text-xs text-gray-500">fibonacci.py — HAXE Python Labs</span>
              </div>
              <div className="p-6 font-mono text-sm leading-relaxed">
                <pre className="text-gray-300">
                  <TypeWriter text={CODE_EXAMPLE} speed={15} />
                </pre>
              </div>
              <div className="px-6 py-3 bg-black/30 border-t border-white/5 flex items-center justify-between">
                <span className="text-xs text-gray-500">Python 3.12</span>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  <span className="text-xs text-success">Ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-surface via-card to-surface" />
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Everything You Need to <span className="gradient-text">Master Python</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              A comprehensive platform that combines the best of LeetCode, Codecademy, and Replit
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group p-8 rounded-2xl glass card-hover cursor-default"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                  {f.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules Preview */}
      <section id="modules" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">
              Complete Python <span className="gradient-text">Roadmap</span>
            </h2>
            <p className="text-gray-400 text-lg">32 modules from beginner to expert level</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 stagger-children">
            {Array.from({ length: 32 }).map((_, i) => (
              <div
                key={i}
                className="group relative p-4 rounded-xl glass card-hover text-center"
              >
                <div className="text-2xl mb-1 group-hover:scale-125 transition-transform">
                  {["🐍", "📦", "🔢", "➕", "📝", "📋", "🔗", "⭕", "📖", "🔀", "🔄", "⚡", "📦", "🛡️", "📁", "🏗️", "🔍", "📅", "🗄️", "🌐", "⚙️", "🖥️", "🕷️", "🤖", "🔬", "🐼", "📊", "🧠", "🔮", "🔒", "💼", "🏆"][i]}
                </div>
                <div className="text-xs font-medium text-gray-400">Module {i + 1}</div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent hover:bg-accent-light rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-accent/20"
            >
              Start Your Journey →
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-surface via-accent/5 to-surface" />
        <div className="relative z-10 max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "32", label: "Learning Modules", icon: "📚" },
              { value: "5,000+", label: "Practice Problems", icon: "💻" },
              { value: "50+", label: "Real Projects", icon: "🚀" },
              { value: "∞", label: "Code Executions", icon: "▶️" },
            ].map((s) => (
              <div key={s.label} className="text-center p-8 rounded-2xl glass">
                <div className="text-3xl mb-3">{s.icon}</div>
                <div className="text-4xl font-bold gradient-text mb-2">{s.value}</div>
                <div className="text-sm text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl lg:text-6xl font-bold mb-6">
            Ready to <span className="gradient-text">Start Coding</span>?
          </h2>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Join thousands of learners mastering Python with interactive labs, real-time feedback, and a structured curriculum.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-10 py-5 bg-accent hover:bg-accent-light rounded-2xl font-bold text-xl transition-all hover:shadow-2xl hover:shadow-accent/30 hover:-translate-y-1 animate-pulse-glow"
          >
            🐍 Get Started — It&apos;s Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="text-xl">🐍</span>
              <span className="font-bold gradient-text">HAXE Python Labs</span>
            </div>
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} HAXE Python Labs. Learn • Practice • Build • Master Python.
            </p>
            <div className="flex gap-6 text-sm text-gray-400">
              <Link href="/modules" className="hover:text-white transition-colors">Curriculum</Link>
              <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
