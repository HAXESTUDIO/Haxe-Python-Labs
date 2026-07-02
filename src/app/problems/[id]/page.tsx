"use client";

import { useState, useEffect, useRef, useCallback, use } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

interface Problem {
  id: number; title: string; description: string; difficulty: string;
  starterCode: string; solutionCode: string;
  testCases: { input: string; expectedOutput: string; isHidden: boolean }[];
  hints: string[]; xpReward: number; tags: string[];
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (msg: string) => void }) => void;
  setStderr: (options: { batched: (msg: string) => void }) => void;
}

export default function ProblemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [pyodideReady, setPyodideReady] = useState(false);
  const [pyodideLoading, setPyodideLoading] = useState(false);
  const [testResults, setTestResults] = useState<{ passed: boolean; input: string; expected: string; got: string; isHidden: boolean }[]>([]);
  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"description" | "output" | "tests">("description");
  const pyodideRef = useRef<PyodideInstance | null>(null);

  useEffect(() => {
    fetch(`/api/problems/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.problem) {
          setProblem(data.problem);
          setCode(data.problem.starterCode || "");
        }
      });
  }, [id]);

  // Load Pyodide
  useEffect(() => {
    if (pyodideRef.current || pyodideLoading) return;
    setPyodideLoading(true);

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js";
    script.onload = async () => {
      try {
        const win = window as unknown as { loadPyodide: () => Promise<PyodideInstance> };
        const pyodide = await win.loadPyodide();
        pyodideRef.current = pyodide;
        setPyodideReady(true);
      } catch (err) {
        console.error("Pyodide error:", err);
      }
      setPyodideLoading(false);
    };
    document.head.appendChild(script);
  }, [pyodideLoading]);

  const runCode = async () => {
    if (!pyodideRef.current || running) return;
    setRunning(true);
    setOutput([]);
    setErrors([]);
    setActiveTab("output");

    const pyodide = pyodideRef.current;
    const outputLines: string[] = [];

    pyodide.setStdout({ batched: (msg: string) => { outputLines.push(msg); setOutput([...outputLines]); } });
    pyodide.setStderr({ batched: (msg: string) => { setErrors((prev) => [...prev, msg]); } });

    const start = performance.now();
    try {
      await pyodide.runPythonAsync(code);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setErrors((prev) => [...prev, errorMsg]);
    }
    setExecutionTime(Math.round(performance.now() - start));
    setRunning(false);
  };

  const runTests = async () => {
    if (!pyodideRef.current || !problem || running) return;
    setRunning(true);
    setTestResults([]);
    setActiveTab("tests");

    const pyodide = pyodideRef.current;
    const results: typeof testResults = [];

    for (const tc of problem.testCases) {
      const outputLines: string[] = [];
      pyodide.setStdout({ batched: (msg: string) => { outputLines.push(msg); } });
      pyodide.setStderr({ batched: () => {} });

      try {
        // Mock input() to provide test input
        const inputLines = tc.input.split("\n");
        const setupInput = `
import builtins
_input_lines = ${JSON.stringify(inputLines)}
_input_idx = 0
_orig_input = builtins.input
def _mock_input(prompt=''):
    global _input_idx
    if _input_idx < len(_input_lines):
        val = _input_lines[_input_idx]
        _input_idx += 1
        return val
    return ''
builtins.input = _mock_input
`;
        await pyodide.runPythonAsync(setupInput + "\n" + code + "\nbuiltins.input = _orig_input");
        const got = outputLines.join("\n").trim();
        const expected = tc.expectedOutput.trim();
        results.push({
          passed: got === expected,
          input: tc.input,
          expected,
          got,
          isHidden: tc.isHidden,
        });
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        results.push({
          passed: false,
          input: tc.input,
          expected: tc.expectedOutput.trim(),
          got: `Error: ${errorMsg}`,
          isHidden: tc.isHidden,
        });
      }
    }

    setTestResults(results);
    setRunning(false);

    // Submit if all tests pass
    const passed = results.filter((r) => r.passed).length;
    const total = results.length;
    const allPassed = passed === total;

    if (allPassed) {
      setSubmitted(true);
    }

    // Save submission
    try {
      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: problem.id,
          code,
          output: results.map((r) => r.got).join("\n"),
          status: allPassed ? "accepted" : "wrong_answer",
          executionTimeMs: executionTime,
          passedTests: passed,
          totalTests: total,
        }),
      });
    } catch {}
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      runTests();
    }
  }, [code, running, pyodideReady, problem]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  const passedCount = testResults.filter((r) => r.passed).length;
  const totalCount = testResults.length;

  return (
    <div className="h-screen bg-surface flex flex-col">
      {/* Top bar */}
      <div className="glass border-b border-white/5 px-4 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/problems" className="text-gray-400 hover:text-white transition-colors text-sm">← Problems</Link>
          <span className="text-gray-600">|</span>
          <span className="font-semibold text-sm">{problem.title}</span>
          <span className={`px-2.5 py-0.5 rounded-lg text-xs font-medium ${
            problem.difficulty === "easy" ? "bg-green-500/10 text-green-400" :
            problem.difficulty === "medium" ? "bg-yellow-500/10 text-yellow-400" :
            "bg-red-500/10 text-red-400"
          }`}>
            {problem.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {pyodideLoading && (
            <span className="text-xs text-yellow-400 flex items-center gap-1">
              <span className="w-3 h-3 border border-yellow-400/30 border-t-yellow-400 rounded-full animate-spin" />
              Loading...
            </span>
          )}
          {executionTime !== null && <span className="text-xs text-gray-500">⏱ {executionTime}ms</span>}
          <button
            onClick={runCode}
            disabled={!pyodideReady || running}
            className="px-4 py-1.5 glass rounded-lg text-sm font-medium hover:bg-white/10 transition-all disabled:opacity-50"
          >
            ▶ Run
          </button>
          <button
            onClick={runTests}
            disabled={!pyodideReady || running}
            className="px-4 py-1.5 bg-success hover:bg-green-600 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
          >
            {running ? "Testing..." : "Submit"}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex min-h-0">
        {/* Left: Problem description */}
        <div className="w-[40%] border-r border-white/5 overflow-auto p-6">
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">{problem.title}</h1>
              <div className="flex gap-2 mb-4">
                {problem.tags?.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 rounded-full text-xs bg-white/5 text-gray-500">{tag}</span>
                ))}
              </div>
              <div className="text-gray-300 leading-relaxed whitespace-pre-line">{problem.description}</div>
            </div>

            {/* Test Cases */}
            <div>
              <h3 className="font-semibold mb-3">Examples</h3>
              {problem.testCases.filter((tc) => !tc.isHidden).map((tc, i) => (
                <div key={i} className="mb-3 p-4 rounded-xl bg-black/20 border border-white/5">
                  <div className="text-xs text-gray-500 mb-1">Input:</div>
                  <pre className="text-sm text-gray-300 font-mono mb-2">{tc.input || "(none)"}</pre>
                  <div className="text-xs text-gray-500 mb-1">Expected Output:</div>
                  <pre className="text-sm text-green-400 font-mono">{tc.expectedOutput}</pre>
                </div>
              ))}
              {problem.testCases.some((tc) => tc.isHidden) && (
                <p className="text-xs text-gray-600 mt-2">+ {problem.testCases.filter((tc) => tc.isHidden).length} hidden test case(s)</p>
              )}
            </div>

            {/* Hints */}
            {problem.hints && problem.hints.length > 0 && (
              <div>
                <button
                  onClick={() => setShowHints(!showHints)}
                  className="text-sm text-accent hover:text-accent-light transition-colors"
                >
                  {showHints ? "Hide Hints" : "💡 Show Hints"}
                </button>
                {showHints && (
                  <div className="mt-2 p-4 rounded-xl bg-accent/5 border border-accent/10">
                    {problem.hints.map((hint, i) => (
                      <p key={i} className="text-sm text-gray-300 mb-1">• {hint}</p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Solution */}
            <div>
              <button
                onClick={() => setShowSolution(!showSolution)}
                className="text-sm text-yellow-500 hover:text-yellow-400 transition-colors"
              >
                {showSolution ? "Hide Solution" : "🔓 Show Solution"}
              </button>
              {showSolution && (
                <div className="mt-2 p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/10">
                  <pre className="text-sm text-gray-300 font-mono whitespace-pre-wrap">{problem.solutionCode}</pre>
                </div>
              )}
            </div>

            {/* XP Reward */}
            <div className="p-4 rounded-xl glass">
              <span className="text-sm text-gray-400">Reward: </span>
              <span className="font-bold text-accent-light">⚡ {problem.xpReward} XP</span>
            </div>
          </div>
        </div>

        {/* Right: Code editor + output */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Editor */}
          <div className="flex-1 min-h-0">
            <MonacoEditor
              height="100%"
              language="python"
              theme="vs-dark"
              value={code}
              onChange={(v) => setCode(v || "")}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                lineNumbers: "on",
                roundedSelection: true,
                scrollBeyondLastLine: false,
                wordWrap: "on",
                automaticLayout: true,
                tabSize: 4,
                padding: { top: 12 },
                suggest: { showKeywords: true },
              }}
            />
          </div>

          {/* Output / Test Results */}
          <div className="h-[35%] border-t border-white/5 flex flex-col min-h-0">
            <div className="flex gap-1 px-3 pt-2 shrink-0">
              {(["output", "tests"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-t-lg text-xs font-medium transition-all ${
                    activeTab === tab ? "bg-white/5 text-white" : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {tab === "output" ? "Output" : `Tests ${totalCount > 0 ? `(${passedCount}/${totalCount})` : ""}`}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-auto p-4 font-mono text-sm">
              {activeTab === "output" && (
                <>
                  {output.map((line, i) => (
                    <div key={`o-${i}`} className="text-green-400 whitespace-pre-wrap">{line}</div>
                  ))}
                  {errors.map((line, i) => (
                    <div key={`e-${i}`} className="text-red-400 whitespace-pre-wrap">{line}</div>
                  ))}
                  {output.length === 0 && errors.length === 0 && (
                    <div className="text-gray-600 text-center py-4">Run your code to see output</div>
                  )}
                </>
              )}
              {activeTab === "tests" && (
                <>
                  {submitted && passedCount === totalCount && (
                    <div className="mb-4 p-4 rounded-xl bg-success/10 border border-success/20 text-success text-center">
                      🎉 All tests passed! +{problem.xpReward} XP earned!
                    </div>
                  )}
                  {testResults.length === 0 ? (
                    <div className="text-gray-600 text-center py-4">Click &quot;Submit&quot; to run test cases</div>
                  ) : (
                    <div className="space-y-2">
                      {testResults.map((r, i) => (
                        <div key={i} className={`p-3 rounded-lg border ${r.passed ? "bg-success/5 border-success/20" : "bg-danger/5 border-danger/20"}`}>
                          <div className="flex items-center gap-2 mb-1">
                            <span>{r.passed ? "✅" : "❌"}</span>
                            <span className="text-xs font-medium">Test {i + 1} {r.isHidden ? "(Hidden)" : ""}</span>
                          </div>
                          {!r.isHidden && (
                            <div className="text-xs space-y-1">
                              <div><span className="text-gray-500">Input:</span> <span className="text-gray-300">{r.input || "(none)"}</span></div>
                              <div><span className="text-gray-500">Expected:</span> <span className="text-green-400">{r.expected}</span></div>
                              <div><span className="text-gray-500">Got:</span> <span className={r.passed ? "text-green-400" : "text-red-400"}>{r.got || "(empty)"}</span></div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
