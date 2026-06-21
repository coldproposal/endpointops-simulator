"use client";

import { useEffect, useRef, useState } from "react";
import { nextMode, promptFor, runCisco, SWITCH_HOSTNAME } from "@/lib/ciscoData";

type Mode = "user" | "priv" | "config" | "config-if";

interface Block {
  prompt: string;
  command: string;
  output: string[];
}

const SUGGESTIONS = [
  "show vlan brief",
  "show interfaces status",
  "show spanning-tree",
  "show port-security interface Gi0/5",
  "show ip dhcp pool",
  "show power inline",
  "show logging",
  "show running-config",
];

function lineColor(line: string): string {
  if (/err-disabled|%PM-4|%PORT_SECURITY|%SPANTREE-2|%ILPOWER-3|violation|exhausted|down|deny|invalid|mismatch|BKN/i.test(line))
    return "#f87171";
  if (/%CDP-4|%DHCPD-4|warning|topology change|insufficient|fallback|apipa|notconnect/i.test(line))
    return "#fbbf24";
  if (/connected|root|active|enabled|updated|FWD|on\b/i.test(line)) return "#86efac";
  return "#cbd5e1";
}

export function CiscoConsole() {
  const [mode, setMode] = useState<Mode>("priv");
  const [blocks, setBlocks] = useState<Block[]>([
    {
      prompt: "",
      command: "",
      output: [
        `${SWITCH_HOSTNAME} — Catalyst 9300 (simulated console)`,
        "Connected via console 9600 8N1. Privileged EXEC mode.",
        "Type '?' for supported commands, or click a suggestion below.",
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
    const output = runCisco(command);
    const prompt = promptFor(mode);
    if (output[0] === "__CLEAR__") {
      setBlocks([]);
    } else {
      setBlocks((b) => [...b, { prompt, command, output }]);
    }
    setMode((m) => nextMode(m, command));
    setHistory((h) => [...h, command]);
    setHistIdx(-1);
    setInput("");
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") submit(input);
    else if (e.key === "ArrowUp") {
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
      <div className="flex items-center gap-2 border-b border-[#143b4a] bg-[#0a1b22] px-3 py-2">
        <span className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
        </span>
        <span className="ml-1 font-mono text-[12px] font-semibold text-white/90">
          Cisco IOS — {SWITCH_HOSTNAME}
        </span>
        <span className="ml-auto font-mono text-[10px] text-white/50">console 0</span>
      </div>

      {/* Terminal body */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="scroll-thin h-[420px] cursor-text overflow-auto bg-[#04090c] px-3 py-2.5 font-mono text-[12.5px] leading-relaxed"
      >
        {blocks.map((b, i) => (
          <div key={i} className="mb-1.5">
            {b.command && (
              <div className="text-white">
                <span className="text-[#5fd0a8]">{b.prompt} </span>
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
        <div className="flex items-center text-white">
          <span className="text-[#5fd0a8]">{promptFor(mode)}&nbsp;</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            autoFocus
            spellCheck={false}
            className="flex-1 bg-transparent font-mono text-[12.5px] text-white caret-[#5fd0a8] outline-none"
            placeholder="type an IOS command…"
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
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
