"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SHORT_FORM_HANDLERS } from "@/lib/nav-bot/forms/form-handlers";
import { NavRouteItem } from "@/lib/nav-bot/routing/route-registry";
import NavBotMiniForm from "./NavBotMiniForm";
import { ChatMessage } from "../utils/nav-bot-utils";

interface NavBotMessageListProps {
  messages: ChatMessage[];
  isTyping: boolean;
  activeFormMsgId: string | null;
  formValues: Record<string, string>;
  dynamicFormOptions: Record<string, string[]>;
  isSubmittingForm: boolean;
  onFormChange: (name: string, value: string) => void;
  onFormSubmit: (formKey: string) => void;
  onFormCancel: () => void;
  onNavigate: (route: NavRouteItem) => void;
  onPrefetch: (path: string) => void;
  listEndRef: React.RefObject<HTMLDivElement | null>;
}

export default function NavBotMessageList({
  messages,
  isTyping,
  activeFormMsgId,
  formValues,
  dynamicFormOptions,
  isSubmittingForm,
  onFormChange,
  onFormSubmit,
  onFormCancel,
  onNavigate,
  onPrefetch,
  listEndRef,
}: NavBotMessageListProps) {
  return (
    <div className="h-[340px] overflow-y-auto px-3.5 py-3 space-y-3 bg-slate-50/60 dark:bg-slate-950/60">
      {messages.map((msg) => (
        <div key={msg.id} className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}>
          <div className={`flex items-end gap-2 max-w-[88%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
            {msg.sender === "bot" && (
              <div className="w-6 h-6 rounded-full bg-white border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 mb-0.5 shadow-xs">
                <Image src="/image/nav-bot-logo.png" alt="Bot" width={16} height={16} className="w-4 h-4 rounded-full object-contain" />
              </div>
            )}
            <div
              className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-xs ${
                msg.sender === "user"
                  ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-xs"
                  : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-bl-xs"
              }`}
            >
              <p>{msg.text.replace(/\*\*/g, "").replace(/`/g, "")}</p>
              {msg.time && (
                <span className={`block text-[9px] mt-1 ${msg.sender === "user" ? "text-blue-100/80 text-right" : "text-slate-400"}`}>
                  {msg.time}
                </span>
              )}
            </div>
          </div>

          {msg.formKey && activeFormMsgId === msg.id && SHORT_FORM_HANDLERS[msg.formKey] && (
            <NavBotMiniForm
              formCfg={SHORT_FORM_HANDLERS[msg.formKey]}
              formValues={formValues}
              dynamicOptions={dynamicFormOptions}
              isSubmitting={isSubmittingForm}
              onChange={onFormChange}
              onSubmit={() => onFormSubmit(msg.formKey!)}
              onCancel={onFormCancel}
            />
          )}

          {msg.suggestions && msg.suggestions.length > 0 && (
            <div className="mt-2 ml-8 flex flex-col gap-1.5 w-[85%]">
              {msg.suggestions.map((s) => (
                <button
                  key={s.path}
                  type="button"
                  onMouseEnter={() => onPrefetch(s.path)}
                  onClick={() => onNavigate(s)}
                  className="group text-left text-xs px-3 py-2 rounded-xl bg-white hover:bg-blue-50/80 dark:bg-slate-900 dark:hover:bg-blue-950/50 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 shadow-xs active:scale-[0.98] transition-all duration-150 flex items-center justify-between"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-medium block truncate">{s.title}</span>
                    <span className="block text-[10px] text-slate-400 truncate">{s.path}</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              ))}
            </div>
          )}
        </div>
      ))}

      {isTyping && (
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl rounded-bl-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
        </div>
      )}

      <div ref={listEndRef} />
    </div>
  );
}
