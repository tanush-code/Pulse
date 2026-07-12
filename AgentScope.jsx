import React, { useState, useEffect } from "react";
import {
  LayoutGrid, FolderKanban, ListTree, GitCommitVertical, BarChart3,
  Sparkles, Settings, Search, Bell, ChevronDown, MessageSquare, Brain,
  FileSearch, Wrench, Database, ShieldCheck, CheckCircle2, AlertTriangle,
  Zap, DollarSign, ChevronRight, X, ArrowUpRight, ArrowDownRight, Activity,
  Clock, TrendingUp, TrendingDown, Circle,
} from "lucide-react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

/* ---------------------------------- data ---------------------------------- */

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "executions", label: "Executions", icon: ListTree },
  { id: "replay", label: "Replay", icon: GitCommitVertical },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "recommendations", label: "Recommendations", icon: Sparkles },
];

const STATUS_COLOR = {
  success: "#2ECC71",
  warning: "#F5A623",
  critical: "#F0454C",
  info: "#4C8DFF",
};

const recentExecutions = [
  { id: "exec_9f21ab", agent: "support-triage-agent", status: "critical", score: 41, latency: "1.86s", cost: "$0.0136", time: "2 min ago" },
  { id: "exec_7c88de", agent: "checkout-assistant-agent", status: "success", score: 96, latency: "0.92s", cost: "$0.0071", time: "6 min ago" },
  { id: "exec_3a10f4", agent: "sql-query-agent", status: "warning", score: 74, latency: "2.41s", cost: "$0.0184", time: "11 min ago" },
  { id: "exec_b642c1", agent: "support-triage-agent", status: "success", score: 91, latency: "1.02s", cost: "$0.0065", time: "14 min ago" },
  { id: "exec_e01d9a", agent: "docs-qa-agent", status: "success", score: 88, latency: "0.77s", cost: "$0.0048", time: "19 min ago" },
  { id: "exec_44f7bb", agent: "checkout-assistant-agent", status: "warning", score: 68, latency: "1.55s", cost: "$0.0102", time: "23 min ago" },
];

const healthMetrics = [
  { key: "prompt", label: "Prompt Quality", icon: MessageSquare, score: 91, detail: "Instructions are unambiguous and well-scoped across 214 sampled runs.", trend: 2 },
  { key: "tool", label: "Tool Reliability", icon: Wrench, score: 88, detail: "3 tool calls failed schema validation in the last 24h, all auto-retried.", trend: 4 },
  { key: "retrieval", label: "Retrieval Quality", icon: FileSearch, score: 58, detail: "Average of 2.3 documents retrieved per query, below the 4–6 target range.", trend: -11 },
  { key: "hallucination", label: "Hallucination Risk", icon: AlertTriangle, score: 46, detail: "12 flagged spans this week, concentrated in low-retrieval-depth executions.", trend: -9 },
  { key: "memory", label: "Memory Consistency", icon: Database, score: 95, detail: "Session state matched across 98.7% of multi-turn executions.", trend: 1 },
  { key: "latency", label: "Latency", icon: Zap, score: 82, detail: "P95 latency of 2.4s, within SLA but trending up over 7 days.", trend: -3 },
  { key: "cost", label: "Cost Efficiency", icon: DollarSign, score: 79, detail: "Token spend per resolved execution down 6% week over week.", trend: 5 },
];

const executionSteps = [
  { id: 1, name: "Prompt", icon: MessageSquare, status: "success", duration: "12ms", tokens: 48, cost: "$0.0002", confidence: null,
    input: "\u201cWhat's the refund policy for orders placed more than 30 days ago?\u201d", output: "Prompt received and parsed.",
    logs: ["Session initialized: sess_8f2a1c", "Input validated, no PII detected"] },
  { id: 2, name: "Reasoning", icon: Brain, status: "success", duration: "340ms", tokens: 212, cost: "$0.0041", confidence: 0.92,
    input: "User query + system instructions", output: "Plan: retrieve refund policy docs, then check order eligibility.",
    logs: ["Chain-of-thought generated", "Plan validated against tool schema"] },
  { id: 3, name: "Retrieve Documents", icon: FileSearch, status: "warning", duration: "188ms", tokens: 96, cost: "$0.0009", confidence: 0.41,
    input: "query: \u201crefund policy 30 days orders\u201d", output: "2 documents retrieved (expected 4\u20136).",
    logs: ["Vector search: top_k=3, returned=2", "Similarity threshold 0.78 filtered 1 result", "Retrieval depth below recommended minimum"] },
  { id: 4, name: "Tool Call", icon: Wrench, status: "success", duration: "420ms", tokens: 64, cost: "$0.0012", confidence: 0.88,
    input: "get_order_status(order_id=\"ORD-88213\")", output: '{ status: "delivered", days_since_delivery: 34 }',
    logs: ["Tool executed successfully", "Response schema validated"] },
  { id: 5, name: "Memory Access", icon: Database, status: "success", duration: "22ms", tokens: 18, cost: "$0.0001", confidence: 0.97,
    input: "session_id: sess_8f2a1c", output: "No prior refund requests found on this order.",
    logs: ["Memory store queried", "Consistency check passed"] },
  { id: 6, name: "Model Response", icon: Sparkles, status: "critical", duration: "610ms", tokens: 284, cost: "$0.0068", confidence: 0.34,
    input: "Retrieved context (2 docs) + tool output", output: "\u201cOrders are eligible for a full refund within 45 days of delivery.\u201d",
    logs: ["Claim not present in retrieved context", "Hallucination classifier flagged span at offset 14\u201367", "Confidence dropped 58% vs. baseline"] },
  { id: 7, name: "Validation", icon: ShieldCheck, status: "warning", duration: "54ms", tokens: 32, cost: "$0.0003", confidence: 0.34,
    input: "Model response + source documents", output: "Grounding check failed: unsupported claim detected.",
    logs: ["Fact-check against 2 sources: 1 contradiction found", "Policy states 30-day window, response stated 45 days"] },
  { id: 8, name: "Completed", icon: CheckCircle2, status: "critical", duration: "\u2014", tokens: "734 total", cost: "$0.0136 total", confidence: null,
    input: null, output: "Execution flagged for review.",
    logs: ["Marked as failed: hallucination detected", "Added to review queue"] },
];

const dailyExec = [
  { d: "Jun 23", executions: 4210, failures: 96 }, { d: "Jun 24", executions: 4488, failures: 112 },
  { d: "Jun 25", executions: 4392, failures: 88 }, { d: "Jun 26", executions: 4710, failures: 141 },
  { d: "Jun 27", executions: 4602, failures: 130 }, { d: "Jun 28", executions: 3980, failures: 71 },
  { d: "Jun 29", executions: 3860, failures: 64 }, { d: "Jun 30", executions: 4830, failures: 158 },
  { d: "Jul 1", executions: 5012, failures: 172 }, { d: "Jul 2", executions: 4926, failures: 149 },
  { d: "Jul 3", executions: 4788, failures: 118 }, { d: "Jul 4", executions: 4102, failures: 82 },
  { d: "Jul 5", executions: 4340, failures: 96 }, { d: "Jul 6", executions: 2210, failures: 61 },
];

const healthTrend = dailyExec.map((r, i) => ({ d: r.d, score: [78,76,79,73,74,81,83,71,68,70,74,79,77,74][i] }));
const hallucinationTrend = dailyExec.map((r, i) => ({ d: r.d, risk: [22,24,21,29,28,17,15,31,34,32,27,23,25,29][i] }));
const latencyTrend = dailyExec.map((r, i) => ({ d: r.d, p50: [0.8,0.9,0.85,1.1,1.0,0.7,0.7,1.2,1.3,1.2,1.05,0.9,0.95,1.0][i], p95: [1.6,1.8,1.7,2.3,2.1,1.4,1.3,2.5,2.7,2.4,2.1,1.8,1.9,2.0][i] }));
const costTrend = dailyExec.map((r, i) => ({ d: r.d, cost: [38,41,40,47,45,33,31,52,58,54,48,39,42,26][i] }));

const recommendations = [
  { title: "Increase retrieval depth on support-triage-agent", body: "Raise top_k from 3 to 6 for the refund-policy knowledge base so the model sees enough source material before answering.", impactScore: "+14", impactHall: "\u221232%", severity: "critical" },
  { title: "Add a grounding check before tool call responses are surfaced", body: "43% of critical executions this week skipped validation when confidence exceeded 0.9, letting one hallucination through.", impactScore: "+9", impactHall: "\u221218%", severity: "warning" },
  { title: "Cache order-status tool results for 5 minutes", body: "checkout-assistant-agent re-calls get_order_status an average of 2.4 times per session for the same order.", impactScore: "+4", impactHall: "0%", severity: "info" },
  { title: "Shorten the system prompt for docs-qa-agent", body: "Current prompt is 1,840 tokens; trimming redundant instructions could reduce cost with no measured quality loss.", impactScore: "+2", impactHall: "0%", severity: "info" },
];

/* --------------------------------- helpers --------------------------------- */

function StatusDot({ status, size = 8 }) {
  return <span style={{ width: size, height: size, background: STATUS_COLOR[status] }} className="rounded-full inline-block shrink-0" />;
}

function PulseView() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(null); // which check is currently running

  const askPulse = async () => {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setMessages([...messages, { ...data, scores: {} }]);
      setQuestion("");
    } catch (err) {
      console.error("Pulse backend error:", err);
    } finally {
      setLoading(false);
    }
  };

  const runCheck = async (checkType) => {
    const last = messages[messages.length - 1];
    if (!last) return;
    setChecking(checkType);

    const endpoints = {
      groundedness: "/check_groundedness",
      relevance: "/check_relevance",
      consistency: "/check_consistency",
    };

    try {
      const res = await fetch(`http://localhost:5000${endpoints[checkType]}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: last.question,
          context: last.context_used,
          answer: last.answer,
        }),
      });
      const result = await res.json();

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          scores: { ...updated[updated.length - 1].scores, [checkType]: result },
        };
        return updated;
      });
    } catch (err) {
      console.error(`${checkType} check failed:`, err);
    } finally {
      setChecking(null);
    }
  };

  return (
    <div className="p-6 flex gap-6 max-w-[1320px] h-full">
      <div className="flex-1 flex flex-col min-w-0">
        <h1 className="text-[18px] font-medium text-[#E8EAED] mb-4">Pulse</h1>
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((m, i) => (
            <div key={i} className="space-y-2">
              <div className="text-[13px] text-[#8A8F98]">Q: {m.question}</div>
              <div className="text-[13px] text-[#E8EAED] bg-[#111318] border border-[#1E2128] rounded-lg p-3">
                {m.answer}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askPulse()}
            placeholder="Ask Pulse a constitutional question…"
            className="flex-1 bg-[#111318] border border-[#1E2128] rounded-md px-3 py-2 text-[13px] text-[#E8EAED] outline-none"
          />
          <button onClick={askPulse} disabled={loading} className="bg-[#4C8DFF] text-[#08090B] font-medium px-4 py-2 rounded-md text-[13px]">
            {loading ? "..." : "Ask"}
          </button>
        </div>
      </div>

      <div className="w-[380px] shrink-0">
        {messages.length > 0 && (() => {
          const last = messages[messages.length - 1];
          return (
            <div className="bg-[#111318] border border-[#1E2128] rounded-lg p-4 space-y-3">
              <div className="text-[13px] font-medium text-[#E8EAED]">Trust Checks</div>

              <button onClick={() => runCheck("groundedness")} disabled={checking === "groundedness"}
                className="w-full text-left bg-[#0A0B0D] border border-[#1E2128] rounded-md p-3 text-[12px] hover:border-[#4C8DFF]">
                <div className="flex justify-between text-[#E8EAED]">
                  <span>Groundedness</span>
                  <span>{checking === "groundedness" ? "Checking…" : last.scores?.groundedness ? last.scores.groundedness.groundedness_score : "Run check"}</span>
                </div>
              </button>

              <button onClick={() => runCheck("relevance")} disabled={checking === "relevance"}
                className="w-full text-left bg-[#0A0B0D] border border-[#1E2128] rounded-md p-3 text-[12px] hover:border-[#4C8DFF]">
                <div className="flex justify-between text-[#E8EAED]">
                  <span>Relevance</span>
                  <span>{checking === "relevance" ? "Checking…" : last.scores?.relevance ? last.scores.relevance.relevance_score : "Run check"}</span>
                </div>
              </button>

              <button onClick={() => runCheck("consistency")} disabled={checking === "consistency"}
                className="w-full text-left bg-[#0A0B0D] border border-[#1E2128] rounded-md p-3 text-[12px] hover:border-[#4C8DFF]">
                <div className="flex justify-between text-[#E8EAED]">
                  <span>Consistency</span>
                  <span>{checking === "consistency" ? "Checking…" : last.scores?.consistency ? last.scores.consistency.consistency_score : "Run check"}</span>
                </div>
              </button>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
function ScoreRing({ score, size = 176, stroke = 12 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? STATUS_COLOR.success : score >= 60 ? STATUS_COLOR.warning : STATUS_COLOR.critical;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#1E2128" strokeWidth={stroke} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
        strokeDasharray={c} strokeDashoffset={c - (score / 100) * c} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s ease" }} />
    </svg>
  );
}

function ChartTooltip({ active, payload, label, suffix = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#15171C] border border-[#262A32] rounded-md px-3 py-2 text-xs font-mono shadow-xl">
      <div className="text-[#5C6270] mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-[#E8EAED]">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          {p.name}: {p.value}{suffix}
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------- shell ---------------------------------- */

function Sidebar({ active, setActive }) {
  return (
    <aside className="w-[224px] shrink-0 bg-[#0A0B0D] border-r border-[#1E2128] flex flex-col">
      <div className="h-14 flex items-center gap-2 px-5 border-b border-[#1E2128]">
        <div className="w-6 h-6 rounded-[6px] bg-[#4C8DFF] flex items-center justify-center">
          <Activity size={14} className="text-[#08090B]" strokeWidth={2.5} />
        </div>
        <span className="font-semibold text-[14px] tracking-tight">AgentScope</span>
      </div>
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {NAV.map((item) => {  
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button key={item.id} onClick={() => setActive(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13px] transition-colors ${
                isActive ? "bg-[#15171C] text-[#E8EAED]" : "text-[#8A8F98] hover:text-[#E8EAED] hover:bg-[#111318]"
              }`}>
              <Icon size={15} strokeWidth={2} className={isActive ? "text-[#4C8DFF]" : ""} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="p-2 border-t border-[#1E2128]">
        <button className="w-full flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13px] text-[#8A8F98] hover:text-[#E8EAED] hover:bg-[#111318]">
          <Settings size={15} strokeWidth={2} /> Settings
        </button>
      </div>
    </aside>
  );
}

function TopNav({ title }) {
  return (
    <header className="h-14 shrink-0 border-b border-[#1E2128] flex items-center justify-between px-5 bg-[#08090B]">
      <div className="flex items-center gap-3">
        <span className="text-[13px] font-medium text-[#E8EAED]">{title}</span>
        <span className="text-[#2A2E36]">/</span>
        <button className="flex items-center gap-1.5 text-[13px] text-[#8A8F98] hover:text-[#E8EAED] px-2 py-1 rounded-md hover:bg-[#111318]">
          production <ChevronDown size={13} />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 bg-[#111318] border border-[#1E2128] rounded-md px-2.5 py-1.5 w-[240px]">
          <Search size={13} className="text-[#5C6270]" />
          <span className="text-[12px] text-[#5C6270]">Search executions, agents…</span>
          <span className="ml-auto text-[10px] text-[#5C6270] font-mono border border-[#262A32] rounded px-1">⌘K</span>
        </div>
        <button className="relative w-8 h-8 rounded-md flex items-center justify-center hover:bg-[#111318] text-[#8A8F98]">
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#F0454C]" />
        </button>
        <div className="w-7 h-7 rounded-full bg-[#262A32] flex items-center justify-center text-[11px] font-medium text-[#E8EAED] ml-1">
          RK
        </div>
      </div>
    </header>
  );
}

/* --------------------------------- dashboard --------------------------------- */

function StatCard({ label, value, sub, deltaGood, delta, icon: Icon }) {
  return (
    <div className="bg-[#111318] border border-[#1E2128] rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[12px] text-[#8A8F98]">{label}</span>
        <Icon size={14} className="text-[#5C6270]" />
      </div>
      <div className="text-[26px] font-mono font-medium text-[#E8EAED] leading-none mb-2">{value}</div>
      <div className="flex items-center gap-1 text-[11px]">
        {delta && (
          <span className={`flex items-center gap-0.5 font-mono ${deltaGood ? "text-[#2ECC71]" : "text-[#F0454C]"}`}>
            {deltaGood ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />} {delta}
          </span>
        )}
        <span className="text-[#5C6270]">{sub}</span>
      </div>
    </div>
  );
}

function DashboardView({ setActive }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/stats")
      .then(res => res.json())
      .then(setStats)
      .catch(err => console.error("Stats fetch failed:", err));
  }, []);

  if (!stats) return <div className="p-6 text-[#8A8F98]">Loading stats…</div>;

  return (
    <div className="p-6 space-y-6 max-w-[1240px]">
      <div>
        <h1 className="text-[18px] font-medium text-[#E8EAED]">Dashboard</h1>
        <p className="text-[13px] text-[#8A8F98] mt-0.5">Live data from Pulse backend.</p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <StatCard label="Total Queries" value={stats.total_calls} icon={Activity} sub="all time" />
        <StatCard label="Avg Trust Score" value={stats.avg_trust_score} icon={CheckCircle2} sub="/ 100" />
        <StatCard label="Avg Hallucination Risk" value={`${stats.avg_hallucination_risk}%`} icon={AlertTriangle} sub="lower is better" />
        <StatCard label="Avg Latency" value={`${stats.avg_latency}s`} icon={Clock} sub="per query" />
        <StatCard label="Total Cost" value={`$${stats.total_cost}`} icon={DollarSign} sub="all time" />
        <StatCard label="Input Tokens" value={stats.total_input_tokens} icon={Database} sub="all time" />
        <StatCard label="Output Tokens" value={stats.total_output_tokens} icon={Database} sub="all time" />
      </div>
    </div>
  );
}

/* ------------------------------- health score ------------------------------- */

function HealthScoreView() {
  const [open, setOpen] = useState("retrieval");
  return (
    <div className="p-6 max-w-[1000px]">
      <h1 className="text-[18px] font-medium text-[#E8EAED] mb-0.5">Agent Health Score</h1>
      <p className="text-[13px] text-[#8A8F98] mb-6">support-triage-agent · updated 2 minutes ago</p>

      <div className="bg-[#111318] border border-[#1E2128] rounded-lg p-6 mb-4 flex items-center gap-8">
        <div className="relative shrink-0">
          <ScoreRing score={74} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[36px] font-mono font-medium leading-none">74</span>
            <span className="text-[11px] text-[#5C6270] mt-1">/ 100</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[13px] font-medium text-[#F5A623]">Needs attention</span>
            <span className="text-[11px] text-[#8A8F98]">down 3 points vs last week</span>
          </div>
          <p className="text-[13px] text-[#8A8F98] leading-relaxed">
            Retrieval quality and hallucination risk are dragging the score down. Both metrics point to the
            same root cause: this agent is retrieving too few documents to reliably ground its answers.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {healthMetrics.map((m) => {
          const Icon = m.icon;
          const isOpen = open === m.key;
          const color = m.score >= 80 ? STATUS_COLOR.success : m.score >= 60 ? STATUS_COLOR.warning : STATUS_COLOR.critical;
          return (
            <div key={m.key} className="bg-[#111318] border border-[#1E2128] rounded-lg overflow-hidden">
              <button onClick={() => setOpen(isOpen ? null : m.key)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                <Icon size={15} className="text-[#8A8F98] shrink-0" />
                <span className="text-[13px] text-[#E8EAED] flex-1">{m.label}</span>
                <span className={`text-[11px] font-mono flex items-center gap-0.5 ${m.trend >= 0 ? "text-[#2ECC71]" : "text-[#F0454C]"}`}>
                  {m.trend >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {m.trend >= 0 ? "+" : ""}{m.trend}
                </span>
                <div className="w-24 h-1.5 rounded-full bg-[#1E2128] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${m.score}%`, background: color }} />
                </div>
                <span className="text-[13px] font-mono w-8 text-right">{m.score}</span>
                <ChevronRight size={14} className={`text-[#5C6270] transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pl-11 text-[12px] text-[#8A8F98] leading-relaxed border-t border-[#1E2128] pt-3">
                  {m.detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- replay --------------------------------- */

function ReplayView() {
  const [selected, setSelected] = useState(executionSteps[5]);
  return (
    <div className="p-6 flex gap-6 max-w-[1320px]">
      <div className="flex-1 min-w-0">
        <div className="mb-6">
          <h1 className="text-[18px] font-medium text-[#E8EAED] mb-0.5">Execution Replay</h1>
          <p className="text-[13px] font-mono text-[#8A8F98]">exec_9f21ab · support-triage-agent · 2 min ago</p>
        </div>

        <div className="relative pl-1">
          {executionSteps.map((step, i) => {
            const Icon = step.icon;
            const isLast = i === executionSteps.length - 1;
            const isSelected = selected.id === step.id;
            const nextColor = !isLast ? STATUS_COLOR[executionSteps[i + 1].status] : null;
            return (
              <div key={step.id} className="relative flex gap-4">
                <div className="flex flex-col items-center">
                  <button onClick={() => setSelected(step)}
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 transition-transform hover:scale-105"
                    style={{ background: isSelected ? STATUS_COLOR[step.status] : "#15171C", border: `1.5px solid ${STATUS_COLOR[step.status]}` }}>
                    <Icon size={14} color={isSelected ? "#08090B" : STATUS_COLOR[step.status]} strokeWidth={2.2} />
                  </button>
                  {!isLast && <div className="w-[1.5px] flex-1 my-0.5" style={{ background: `linear-gradient(${STATUS_COLOR[step.status]}, ${nextColor})`, minHeight: 36 }} />}
                </div>
                <button onClick={() => setSelected(step)} className={`flex-1 text-left mb-1 rounded-lg px-3 py-2.5 border transition-colors ${
                  isSelected ? "bg-[#15171C] border-[#262A32]" : "border-transparent hover:bg-[#111318]"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#E8EAED] font-medium">{step.name}</span>
                    <span className="text-[11px] font-mono text-[#5C6270]">{step.duration}</span>
                  </div>
                  <p className="text-[12px] text-[#8A8F98] mt-0.5 truncate">{step.output}</p>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="w-[380px] shrink-0 space-y-4">
        <div className="bg-[#111318] border border-[#1E2128] rounded-lg">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#1E2128]">
            <span className="flex items-center gap-2 text-[13px] font-medium text-[#E8EAED]">
              <StatusDot status={selected.status} /> {selected.name}
            </span>
          </div>
          <div className="p-4 space-y-3 text-[12px]">
            <div className="grid grid-cols-3 gap-2">
              <div><div className="text-[#5C6270] mb-0.5">Duration</div><div className="font-mono text-[#E8EAED]">{selected.duration}</div></div>
              <div><div className="text-[#5C6270] mb-0.5">Tokens</div><div className="font-mono text-[#E8EAED]">{selected.tokens}</div></div>
              <div><div className="text-[#5C6270] mb-0.5">Cost</div><div className="font-mono text-[#E8EAED]">{selected.cost}</div></div>
            </div>
            {selected.confidence != null && (
              <div>
                <div className="text-[#5C6270] mb-1">Confidence</div>
                <div className="w-full h-1.5 rounded-full bg-[#1E2128] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${selected.confidence * 100}%`, background: selected.confidence > 0.7 ? STATUS_COLOR.success : selected.confidence > 0.5 ? STATUS_COLOR.warning : STATUS_COLOR.critical }} />
                </div>
              </div>
            )}
            {selected.input && (
              <div>
                <div className="text-[#5C6270] mb-1">Input</div>
                <div className="font-mono text-[11px] text-[#8A8F98] bg-[#08090B] border border-[#1E2128] rounded-md p-2 leading-relaxed">{selected.input}</div>
              </div>
            )}
            <div>
              <div className="text-[#5C6270] mb-1">Output</div>
              <div className="font-mono text-[11px] text-[#E8EAED] bg-[#08090B] border border-[#1E2128] rounded-md p-2 leading-relaxed">{selected.output}</div>
            </div>
            <div>
              <div className="text-[#5C6270] mb-1">Logs</div>
              <div className="space-y-1">
                {selected.logs.map((l, i) => (
                  <div key={i} className="font-mono text-[11px] text-[#8A8F98] flex gap-1.5">
                    <span className="text-[#3A3F49] shrink-0">›</span>{l}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#111318] border border-[#F0454C]/30 rounded-lg">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-[#1E2128]">
            <AlertTriangle size={14} className="text-[#F0454C]" />
            <span className="text-[13px] font-medium text-[#E8EAED]">Root Cause</span>
          </div>
          <div className="p-4 space-y-3 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="text-[#8A8F98]">Hallucination Risk</span>
              <span className="text-[#F0454C] font-medium">High</span>
            </div>
            <div>
              <div className="text-[#5C6270] mb-1">Reason</div>
              <p className="text-[#E8EAED] leading-relaxed">
                The model generated an unsupported claim because the retrieved context was insufficient
                to answer the question.
              </p>
            </div>
            <div>
              <div className="text-[#5C6270] mb-1">Evidence</div>
              <p className="text-[#8A8F98] leading-relaxed">Retrieved only 2 relevant documents, below the 4–6 target.</p>
            </div>
            <div className="pt-2 border-t border-[#1E2128]">
              <div className="text-[#5C6270] mb-1">Recommendation</div>
              <p className="text-[#E8EAED] leading-relaxed">Increase retrieval depth from 3 to 6.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- analytics -------------------------------- */

function ChartCard({ title, children }) {
  return (
    <div className="bg-[#111318] border border-[#1E2128] rounded-lg p-4">
      <div className="text-[13px] font-medium text-[#E8EAED] mb-3">{title}</div>
      <div style={{ width: "100%", height: 180 }}>{children}</div>
    </div>
  );
}

function AnalyticsView() {
  const axisProps = { stroke: "#5C6270", fontSize: 11, fontFamily: "JetBrains Mono, monospace", tickLine: false, axisLine: { stroke: "#1E2128" } };
  return (
    <div className="p-6 max-w-[1240px]">
      <h1 className="text-[18px] font-medium text-[#E8EAED] mb-0.5">Analytics</h1>
      <p className="text-[13px] text-[#8A8F98] mb-6">Last 14 days, all agents.</p>
      <div className="grid grid-cols-2 gap-4">
        <ChartCard title="Daily Executions">
          <ResponsiveContainer><AreaChart data={dailyExec}>
            <CartesianGrid stroke="#1E2128" vertical={false} />
            <XAxis dataKey="d" {...axisProps} interval={2} />
            <YAxis {...axisProps} width={38} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="executions" stroke="#4C8DFF" fill="#4C8DFF" fillOpacity={0.12} strokeWidth={1.5} name="Executions" />
          </AreaChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Failures">
          <ResponsiveContainer><BarChart data={dailyExec}>
            <CartesianGrid stroke="#1E2128" vertical={false} />
            <XAxis dataKey="d" {...axisProps} interval={2} />
            <YAxis {...axisProps} width={30} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="failures" fill="#F0454C" radius={[2, 2, 0, 0]} name="Failures" />
          </BarChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Health Score Trend">
          <ResponsiveContainer><LineChart data={healthTrend}>
            <CartesianGrid stroke="#1E2128" vertical={false} />
            <XAxis dataKey="d" {...axisProps} interval={2} />
            <YAxis {...axisProps} width={30} domain={[0, 100]} />
            <Tooltip content={<ChartTooltip />} />
            <Line type="monotone" dataKey="score" stroke="#2ECC71" strokeWidth={1.5} dot={false} name="Score" />
          </LineChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Hallucination Trend">
          <ResponsiveContainer><LineChart data={hallucinationTrend}>
            <CartesianGrid stroke="#1E2128" vertical={false} />
            <XAxis dataKey="d" {...axisProps} interval={2} />
            <YAxis {...axisProps} width={30} />
            <Tooltip content={<ChartTooltip suffix="%" />} />
            <Line type="monotone" dataKey="risk" stroke="#F5A623" strokeWidth={1.5} dot={false} name="Risk %" />
          </LineChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Latency (p50 / p95)">
          <ResponsiveContainer><LineChart data={latencyTrend}>
            <CartesianGrid stroke="#1E2128" vertical={false} />
            <XAxis dataKey="d" {...axisProps} interval={2} />
            <YAxis {...axisProps} width={30} />
            <Tooltip content={<ChartTooltip suffix="s" />} />
            <Line type="monotone" dataKey="p50" stroke="#4C8DFF" strokeWidth={1.5} dot={false} name="p50" />
            <Line type="monotone" dataKey="p95" stroke="#8B5CF6" strokeWidth={1.5} dot={false} name="p95" />
          </LineChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Token Cost">
          <ResponsiveContainer><AreaChart data={costTrend}>
            <CartesianGrid stroke="#1E2128" vertical={false} />
            <XAxis dataKey="d" {...axisProps} interval={2} />
            <YAxis {...axisProps} width={34} />
            <Tooltip content={<ChartTooltip suffix="$" />} />
            <Area type="monotone" dataKey="cost" stroke="#2ECC71" fill="#2ECC71" fillOpacity={0.12} strokeWidth={1.5} name="Cost $" />
          </AreaChart></ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

/* ----------------------------- recommendations ----------------------------- */

function RecommendationsView() {
  return (
    <div className="p-6 max-w-[860px]">
      <h1 className="text-[18px] font-medium text-[#E8EAED] mb-0.5">Recommendations</h1>
      <p className="text-[13px] text-[#8A8F98] mb-6">Generated from patterns across your last 500 executions.</p>
      <div className="space-y-3">
        {recommendations.map((r, i) => (
          <div key={i} className="bg-[#111318] border border-[#1E2128] rounded-lg p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5"><StatusDot status={r.severity} size={9} /></div>
                <div>
                  <div className="text-[13px] font-medium text-[#E8EAED] mb-1">{r.title}</div>
                  <p className="text-[12px] text-[#8A8F98] leading-relaxed max-w-[440px]">{r.body}</p>
                </div>
              </div>
              <button className="shrink-0 text-[12px] bg-[#4C8DFF] text-[#08090B] font-medium px-3 py-1.5 rounded-md hover:opacity-90">
                Apply
              </button>
            </div>
            <div className="flex items-center gap-5 mt-3 pt-3 border-t border-[#1E2128] text-[11px]">
              <span className="text-[#5C6270]">Expected improvement</span>
              <span className="font-mono text-[#2ECC71]">{r.impactScore} Health Score</span>
              <span className="font-mono text-[#F5A623]">{r.impactHall} Hallucination Risk</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------- root ---------------------------------- */

const TITLES = { dashboard: "Dashboard", projects: "Projects", executions: "Executions", replay: "Replay", analytics: "Analytics", recommendations: "Recommendations" };

export default function AgentScopeApp() {
  const [active, setActive] = useState("pulse");
  return (
    <div className="h-screen w-full flex bg-[#08090B] text-[#E8EAED]" style={{ fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: #1E2128; border-radius: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
      `}</style>
      <Sidebar active={active} setActive={setActive} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav title={TITLES[active] || "Dashboard"} />
        <main className="flex-1 overflow-y-auto">
  {active === "pulse" && <PulseView />}
  {active === "dashboard" && <DashboardView setActive={setActive} />}
  {active === "projects" && <DashboardView setActive={setActive} />}
  {active === "executions" && <DashboardView setActive={setActive} />}
  {active === "replay" && <ReplayView />}
  {active === "analytics" && <AnalyticsView />}
  {active === "recommendations" && <RecommendationsView />}
</main>
      </div>
    </div>
    
  );
}


