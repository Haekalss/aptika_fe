"use client";

import type { RefObject } from "react";
import { Send } from "lucide-react";

interface NavBotInputProps {
  input: string;
  disabled?: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
}

export default function NavBotInput({ input, disabled, inputRef, onInputChange, onSubmit }: NavBotInputProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex items-center gap-2 p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
    >
      <input
        ref={inputRef}
        type="text"
        disabled={disabled}
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        placeholder="Ketik tujuan (misal: tambah aset, nodin)..."
        className="flex-1 h-9 text-xs px-3.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
      />
      <button
        type="submit"
        disabled={!input.trim() || disabled}
        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none text-white shadow-xs active:scale-95 transition-all shrink-0"
        aria-label="Kirim"
      >
        <Send className="w-3.5 h-3.5" />
      </button>
    </form>
  );
}
