"use client";

import { useEffect, useRef, useState } from "react";
import { runPowerShell } from "@/lib/consoleData";

interface Block {
  prompt: string;
  command: string;
  output: string[];
}

const PROMPT = "PS C:\\>";

const SUGGESTIONS = [
  "Get-IntuneManagedDevice",
  "Sync-IntuneDevice -DeviceName LT-MKTG-0417",
  "Get-MgUser -UserId deb.cole@contoso.com",
  "Revoke-MgUserSignInSession -UserId lee.park@contoso.com",
  "Get-Mailbox orders@contoso.com",
  "Set-Mailbox orders@contoso.com -ProhibitSendQuota 100GB",
  "Test-NetConnection ztd.dds.microsoft.com -Port 443",
  "help",
];

function lineColor(line: string): string {
  if (/error|not recognized|fail|denied|false|disabled|invalid|0x8/i.test(line)) return "#f87171";
  if (/warn|deprecated|requires|note:|tip:|grace/i.test(line)) return "#fbbf24";
  if (/success|true|connected|welcome|✓|queued|revoked/i.test(line)) return "#4ade80";
  return "#d7e3f4";
}

export function PowerShellTerminal() {
  const [blocks, setBlocks] = useState<Block[]>([
    {
      prompt: "",
      command: "",
      output: [
        "Windows PowerShell — EndpointOps simulated session",
        "Modules: Microsoft.Graph, ExchangeOnline, IntuneSamples, NetTCPIP",
        "Type 'help' for supported commands, or click a suggestion below.",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [blocks]);

  function submit(raw: string) {
    const command = raw.trim();
    if (!command) return;
    const output = runPowerShell(command);
    if (output[0] === "__CLEAR__") {
      setBlocks([]);
    } else {
      setBlocks((b) => [...b, { prompt: PROMPT, command, output }]);
    }
    setHistory((h) => [...h, command]);
    setHistIdx(-1);
    setInput("");
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      submit(input);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const idx = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx < 0) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx]);
      }
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border shadow-2xl">
      {/* Title bar */}
      <div className="flex items-center gap-2 border-b border-[#0a2a5e] bg-[#012456] px-3 py-2">
        <span className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
        </span>
        <span className="ml-1 font-mono text-[12px] font-semibold text-white/90">
          Windows PowerShell
        </span>
        <span className="ml-auto font-mono text-[10px] text-white/50">admin@contoso.com</span>
      </div>

      {/* Terminal body */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="scroll-thin h-[420px] cursor-text overflow-auto bg-[#012456] px-3 py-2.5 font-mono text-[12.5px] leading-relaxed"
      >
        {blocks.map((b, i) => (
          <div key={i} className="mb-1.5">
            {b.command && (
              <div className="text-white">
                <span className="text-[#7cc7ff]">{b.prompt} </span>
                {b.command}
              </div>
            )}
            {b.output.map((line, j) => (
              <div key={j} style={{ color: lineColor(line) }} className="whitespace-pre-wrap">
                {line || " "}
              </div>
            ))}
          </div>
        ))}
        {/* Active input line */}
        <div className="flex items-center text-white">
          <span className="text-[#7cc7ff]">{PROMPT}&nbsp;</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            autoFocus
            spellCheck={false}
            className="flex-1 bg-transparent font-mono text-[12.5px] text-white caret-[#7cc7ff] outline-none"
            placeholder="type a command…"
          />
        </div>
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5 border-t border-border bg-[#0a0f1a] px-3 py-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => {
              submit(s);
              inputRef.current?.focus();
            }}
            className="rounded-md border border-border bg-[#111726] px-2 py-1 font-mono text-[10.5px] text-foreground/80 hover:border-accent hover:text-foreground"
          >
            {s.length > 38 ? s.slice(0, 36) + "…" : s}
          </button>
        ))}
      </div>
    </div>
  );
}
