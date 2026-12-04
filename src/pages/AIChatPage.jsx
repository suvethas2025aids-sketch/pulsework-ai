import { useEffect, useRef, useState } from "react";
import { Bot, CornerDownLeft, Loader2, RotateCcw, Sparkles, TriangleAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ── Lightweight markdown renderer ─────────────────────────────────────────────
// No external dependency. Handles **bold**, `code`, fenced blocks, lists.

function MarkdownLine({ text }) {
  const parts = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) parts.push({ type: "text", value: text.slice(last, match.index) });
    const raw = match[0];
    if (raw.startsWith("`")) {
      parts.push({ type: "code", value: raw.slice(1, -1) });
    } else {
      parts.push({ type: "bold", value: raw.slice(2, -2) });
    }
    last = match.index + raw.length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });

  return (
    <>
      {parts.map((p, i) =>
        p.type === "bold" ? (
          <strong key={i} className="font-semibold text-slate-900">{p.value}</strong>
        ) : p.type === "code" ? (
          <code key={i} className="bg-slate-100 text-indigo-700 rounded-md px-1.5 py-0.5 text-[13px] font-mono">
            {p.value}
          </code>
        ) : (
          <span key={i}>{p.value}</span>
        )
      )}
    </>
  );
}

function MarkdownContent({ content }) {
  const lines = content.split("\n");
  const nodes = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      nodes.push(
        <pre key={i} className="bg-slate-900 text-slate-100 rounded-xl p-4 my-2 text-[13px] overflow-x-auto font-mono leading-relaxed">
          {lang && <div className="text-slate-500 text-[11px] mb-2 font-sans">{lang}</div>}
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      i++;
      continue;
    }

    // Bullet list
    if (/^[-*]\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s/, ""));
        i++;
      }
      nodes.push(
        <ul key={i} className="list-disc list-inside space-y-1 my-1.5 pl-1">
          {items.map((item, idx) => (
            <li key={idx} className="text-[15px] text-slate-700 leading-relaxed">
              <MarkdownLine text={item} />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ""));
        i++;
      }
      nodes.push(
        <ol key={i} className="list-decimal list-inside space-y-1 my-1.5 pl-1">
          {items.map((item, idx) => (
            <li key={idx} className="text-[15px] text-slate-700 leading-relaxed">
              <MarkdownLine text={item} />
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Heading
    if (/^#{1,3}\s/.test(line)) {
      const text = line.replace(/^#{1,3}\s/, "");
      nodes.push(
        <p key={i} className="text-[16px] font-bold text-slate-900 mt-3 mb-1">
          <MarkdownLine text={text} />
        </p>
      );
      i++;
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      nodes.push(<div key={i} className="h-2" />);
      i++;
      continue;
    }

    // Normal text
    nodes.push(
      <p key={i} className="text-[15px] text-slate-700 leading-relaxed">
        <MarkdownLine text={line} />
      </p>
    );
    i++;
  }

  return <div className="flex flex-col gap-0.5">{nodes}</div>;
}

// ── Suggestion chips ──────────────────────────────────────────────────────────

const SUGGESTIONS = [
  "How should I prioritize tasks this sprint?",
  "Write a task description for adding OAuth2 login.",
  "What makes a good bug report?",
  "Suggest tags for a performance optimization task.",
  "How do I estimate story points effectively?",
  "What's the difference between bugs and technical debt?",
];

// ── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({ message, initials }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex gap-3 items-end", isUser ? "flex-row-reverse" : "flex-row")}>
      {/* Avatar */}
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[12px] font-bold ring-2 ring-white shadow-sm",
          isUser ? "gradient-primary text-white" : "bg-slate-700 text-slate-200"
        )}
      >
        {isUser ? initials : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-5 py-3.5 shadow-sm",
          isUser
            ? "gradient-primary text-white rounded-br-sm"
            : "bg-white border border-slate-200/80 rounded-bl-sm"
        )}
      >
        {isUser ? (
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-white">{message.content}</p>
        ) : (
          <MarkdownContent content={message.content} />
        )}
      </div>
    </div>
  );
}

// ── Typing indicator ──────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex gap-3 items-end">
      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0 ring-2 ring-white shadow-sm">
        <Bot className="w-4 h-4 text-slate-200" />
      </div>
      <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm">
        <div className="flex gap-1.5 items-center">
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function AIChatPage() {
  const { user } = useAuth();
  const [messages,  setMessages]  = useState([]);
  const [input,     setInput]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const bottomRef   = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const initials =
    (user?.name || "U")
      .trim()
      .split(/\s+/)
      .map((n) => n[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "U";

  async function sendMessage(text) {
    const content = text.trim();
    if (!content || loading) return;

    const userMsg = { role: "user", content };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const payload = await apiRequest("/ai/chat", {
        method: "POST",
        body: { messages: updated },
      });
      const reply = payload?.data?.message;
      if (reply) {
        setMessages((prev) => [...prev, reply]);
      }
    } catch (err) {
      setError(err?.message ?? "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleClear() {
    setMessages([]);
    setError("");
    setInput("");
  }

  return (
    <div className="page-padding w-full max-w-[1680px] mx-auto flex flex-col h-full" style={{ height: "calc(100vh - 72px)" }}>

      {/* ── Header ──────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 mb-6 shrink-0">
        <div>
          <h1 className="text-[28px] lg:text-[30px] font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center shadow-md shadow-indigo-200 shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            AI Assistant
          </h1>
          <p className="text-[15px] text-slate-500 mt-1 ml-[52px]">
            Your project management copilot — ask about tasks, sprints, planning, or writing.
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleClear} className="gap-2 shrink-0">
            <RotateCcw className="w-4 h-4" /> New chat
          </Button>
        )}
      </div>

      {/* ── Message area ────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50/60 p-5 flex flex-col gap-5 min-h-0">

        {/* Empty state */}
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center h-full gap-8 py-12">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-20 h-20 gradient-primary rounded-3xl flex items-center justify-center shadow-xl shadow-indigo-200">
                <Bot className="w-10 h-10 text-white" />
              </div>
              <div>
                <p className="text-[20px] font-bold text-slate-900">PulseWorks AI Assistant</p>
                <p className="text-[15px] text-slate-500 mt-1.5 max-w-sm">
                  Ask anything about project management, task writing, sprint planning, or team workflows.
                </p>
              </div>
            </div>

            {/* Suggestion chips */}
            <div className="flex flex-wrap gap-2.5 justify-center max-w-2xl">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-[13px] px-4 py-2 rounded-full border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 hover:border-indigo-400 hover:shadow-sm transition-all font-medium"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} initials={initials} />
        ))}

        {/* Typing */}
        {loading && <TypingIndicator />}

        {/* Error */}
        {error && (
          <div className="flex justify-center">
            <div className="flex items-center gap-2.5 text-[14px] text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 max-w-md">
              <TriangleAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input bar ───────────────────────────────────── */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 flex gap-3 items-end bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm shrink-0"
      >
        {/* Avatar */}
        <div className="w-9 h-9 gradient-primary rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0 shadow-sm">
          {initials}
        </div>

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message AI Assistant… (Enter to send, Shift+Enter for new line)"
          rows={1}
          className="flex-1 resize-none bg-transparent text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none leading-relaxed py-1"
          style={{ minHeight: "28px", maxHeight: "160px" }}
          disabled={loading}
        />

        <Button
          type="submit"
          size="icon"
          disabled={loading || !input.trim()}
          className="shrink-0 w-10 h-10 gradient-primary border-0 shadow-md shadow-indigo-200 disabled:shadow-none"
          aria-label="Send"
        >
          {loading
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <CornerDownLeft className="w-4 h-4" />}
        </Button>
      </form>

      {/* Footer */}
      <p className="text-[12px] text-slate-400 text-center mt-2.5 shrink-0">
        AI responses are generated by OpenAI · Rate limited to 20 requests / 15 min · Responses may be inaccurate
      </p>
    </div>
  );
}
