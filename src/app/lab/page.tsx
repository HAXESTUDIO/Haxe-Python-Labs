"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

const DEFAULT_CODE = `# 🐍 Welcome to HAXE Python Labs!
# Write your Python code here and click Run (or press Ctrl+Enter)

def greet(name):
    """Greet someone with a friendly message"""
    return f"Hello, {name}! Welcome to Python! 🐍"

# Try it out
message = greet("Developer")
print(message)

# Some math
numbers = [1, 2, 3, 4, 5]
total = sum(numbers)
average = total / len(numbers)
print(f"Numbers: {numbers}")
print(f"Sum: {total}")
print(f"Average: {average}")

# List comprehension
squares = [x**2 for x in range(1, 11)]
print(f"Squares: {squares}")
`;

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (msg: string) => void }) => void;
  setStderr: (options: { batched: (msg: string) => void }) => void;
}

function LabContent() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState(DEFAULT_CODE);
  const [output, setOutput] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [pyodideReady, setPyodideReady] = useState(false);
  const [pyodideLoading, setPyodideLoading] = useState(false);
  const [theme, setTheme] = useState<"vs-dark" | "light">("vs-dark");
  const [fontSize, setFontSize] = useState(14);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [waitingForInput, setWaitingForInput] = useState(false);
  const pyodideRef = useRef<PyodideInstance | null>(null);
  const inputResolveRef = useRef<((value: string) => void) | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  // Load Pyodide
  const loadPyodide = useCallback(async () => {
    if (pyodideRef.current || pyodideLoading) return;
    setPyodideLoading(true);

    try {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js";
      script.onload = async () => {
        try {
          const win = window as unknown as { loadPyodide: () => Promise<PyodideInstance> };
          const pyodide = await win.loadPyodide();
          pyodideRef.current = pyodide;
          setPyodideReady(true);
          setPyodideLoading(false);
        } catch (err) {
          console.error("Pyodide init error:", err);
          setPyodideLoading(false);
        }
      };
      document.head.appendChild(script);
    } catch (err) {
      console.error("Script load error:", err);
      setPyodideLoading(false);
    }
  }, [pyodideLoading]);

  useEffect(() => {
    loadPyodide();
  }, [loadPyodide]);

  // Auto-scroll output
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output, errors]);

  const runCode = async () => {
    if (!pyodideRef.current || running) return;
    setRunning(true);
    setOutput([]);
    setErrors([]);
    setExecutionTime(null);

    const pyodide = pyodideRef.current;
    const outputLines: string[] = [];

    pyodide.setStdout({
      batched: (msg: string) => {
        outputLines.push(msg);
        setOutput([...outputLines]);
      },
    });
    pyodide.setStderr({
      batched: (msg: string) => {
        setErrors((prev) => [...prev, msg]);
      },
    });

    const start = performance.now();
    try {
      // Replace input() calls with a mock that uses pre-provided input
      const modifiedCode = code.replace(
        /input\s*\(\s*(['"][^'"]*['"])?\s*\)/g,
        `__builtins__.__import__('builtins').input($1 if $1 else '')`
      );
      await pyodide.runPythonAsync(modifiedCode);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setErrors((prev) => [...prev, errorMsg]);
    }
    const elapsed = performance.now() - start;
    setExecutionTime(Math.round(elapsed));
    setRunning(false);
  };

  const handleSubmitInput = () => {
    if (inputResolveRef.current) {
      inputResolveRef.current(inputValue);
      inputResolveRef.current = null;
      setWaitingForInput(false);
      setInputValue("");
    }
  };

  const clearOutput = () => {
    setOutput([]);
    setErrors([]);
    setExecutionTime(null);
  };

  const resetCode = () => {
    setCode(DEFAULT_CODE);
    clearOutput();
  };

  const downloadCode = () => {
    const blob = new Blob([code], { type: "text/python" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "haxe_lab.py";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runCode();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        // Auto-save feedback
      }
      if (e.key === "F11") {
        e.preventDefault();
        setFullscreen((f) => !f);
      }
    },
    [code, running, pyodideReady]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className={`${fullscreen ? "fixed inset-0 z-50" : "min-h-screen"} bg-surface flex flex-col`}>
      {/* Toolbar */}
      <div className="glass border-b border-white/5 px-4 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <a href="/dashboard" className="text-lg mr-2">🐍</a>
          <span className="text-sm font-medium gradient-text">HAXE Python Lab</span>
          <span className="text-xs text-gray-600">|</span>
          <span className="text-xs text-gray-500">Python 3.11 (Pyodide)</span>
          {pyodideReady && (
            <span className="flex items-center gap-1 text-xs text-success">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              Ready
            </span>
          )}
          {pyodideLoading && (
            <span className="flex items-center gap-1 text-xs text-yellow-400">
              <span className="w-3 h-3 border border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin" />
              Loading Python...
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {executionTime !== null && (
            <span className="text-xs text-gray-500 mr-2">⏱ {executionTime}ms</span>
          )}
          <button
            onClick={runCode}
            disabled={!pyodideReady || running}
            className="px-4 py-1.5 bg-success hover:bg-green-600 rounded-lg text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {running ? (
              <>
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running
              </>
            ) : (
              <>▶ Run</>
            )}
          </button>
          <button onClick={clearOutput} className="px-3 py-1.5 glass rounded-lg text-sm hover:bg-white/10 transition-all" title="Clear Output">
            🗑
          </button>
          <button onClick={resetCode} className="px-3 py-1.5 glass rounded-lg text-sm hover:bg-white/10 transition-all" title="Reset Code">
            ↺
          </button>
          <button onClick={downloadCode} className="px-3 py-1.5 glass rounded-lg text-sm hover:bg-white/10 transition-all" title="Download">
            ⬇
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-3 py-1.5 glass rounded-lg text-sm hover:bg-white/10 transition-all"
            title="Settings"
          >
            ⚙
          </button>
          <button
            onClick={() => setFullscreen(!fullscreen)}
            className="px-3 py-1.5 glass rounded-lg text-sm hover:bg-white/10 transition-all"
            title="Toggle Fullscreen"
          >
            {fullscreen ? "⊡" : "⊞"}
          </button>
        </div>
      </div>

      {/* Settings Bar */}
      {showSettings && (
        <div className="glass border-b border-white/5 px-4 py-2 flex items-center gap-4 text-sm animate-fade-in shrink-0">
          <label className="flex items-center gap-2 text-gray-400">
            Theme:
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as "vs-dark" | "light")}
              className="bg-white/5 rounded px-2 py-1 text-white border border-white/10"
            >
              <option value="vs-dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-gray-400">
            Font Size:
            <input
              type="range"
              min="10"
              max="24"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-24"
            />
            <span className="text-white">{fontSize}px</span>
          </label>
          <span className="text-gray-600">|</span>
          <span className="text-gray-500">Ctrl+Enter = Run · Ctrl+S = Save · F11 = Fullscreen</span>
        </div>
      )}

      {/* Editor + Output */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Editor Panel */}
        <div className="flex-1 min-h-0 flex flex-col border-r border-white/5">
          <div className="px-4 py-2 bg-black/20 text-xs text-gray-500 flex items-center justify-between shrink-0">
            <span>📄 main.py</span>
            <span>{code.split("\n").length} lines</span>
          </div>
          <div className="flex-1 min-h-0">
            <MonacoEditor
              height="100%"
              language="python"
              theme={theme}
              value={code}
              onChange={(v) => setCode(v || "")}
              options={{
                fontSize,
                minimap: { enabled: false },
                lineNumbers: "on",
                roundedSelection: true,
                scrollBeyondLastLine: false,
                wordWrap: "on",
                automaticLayout: true,
                tabSize: 4,
                insertSpaces: true,
                renderWhitespace: "selection",
                bracketPairColorization: { enabled: true },
                padding: { top: 12 },
                suggest: { showKeywords: true, showSnippets: true },
                quickSuggestions: true,
              }}
            />
          </div>
        </div>

        {/* Output Panel */}
        <div className="flex-1 min-h-0 flex flex-col bg-black/20 lg:max-w-[50%]">
          <div className="px-4 py-2 bg-black/20 text-xs text-gray-500 flex items-center gap-4 shrink-0">
            <span className="font-medium text-gray-400">Output</span>
            {output.length > 0 && <span className="text-success">{output.length} line(s)</span>}
            {errors.length > 0 && <span className="text-danger">{errors.length} error(s)</span>}
          </div>
          <div ref={outputRef} className="flex-1 overflow-auto p-4 font-mono text-sm">
            {!pyodideReady && !pyodideLoading && (
              <div className="text-gray-500 text-center py-8">
                <p>Click to load the Python runtime</p>
                <button onClick={loadPyodide} className="mt-2 px-4 py-2 bg-accent rounded-lg text-sm">
                  Load Python
                </button>
              </div>
            )}
            {pyodideLoading && (
              <div className="text-yellow-400 text-center py-8">
                <div className="w-8 h-8 border-2 border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin mx-auto mb-3" />
                <p>Loading Python runtime...</p>
                <p className="text-xs text-gray-500 mt-1">This may take a few seconds on first load</p>
              </div>
            )}
            {pyodideReady && output.length === 0 && errors.length === 0 && (
              <div className="text-gray-600 text-center py-8">
                <p className="text-lg mb-1">🐍</p>
                <p>Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-xs">▶ Run</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-xs">Ctrl+Enter</kbd></p>
              </div>
            )}
            {output.map((line, i) => (
              <div key={`o-${i}`} className="text-green-400 whitespace-pre-wrap leading-relaxed">{line}</div>
            ))}
            {errors.map((line, i) => (
              <div key={`e-${i}`} className="text-red-400 whitespace-pre-wrap leading-relaxed">{line}</div>
            ))}
            {executionTime !== null && (
              <div className="mt-4 pt-4 border-t border-white/5 text-xs text-gray-600">
                ✅ Execution completed in {executionTime}ms
              </div>
            )}
          </div>

          {/* Input area */}
          {waitingForInput && (
            <div className="p-3 border-t border-white/5 flex gap-2 shrink-0">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmitInput()}
                className="flex-1 px-3 py-2 bg-white/5 rounded-lg text-sm text-white border border-white/10 focus:outline-none focus:border-accent"
                placeholder="Enter input..."
                autoFocus
              />
              <button onClick={handleSubmitInput} className="px-4 py-2 bg-accent rounded-lg text-sm">
                Submit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LabPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    }>
      <LabContent />
    </Suspense>
  );
}
