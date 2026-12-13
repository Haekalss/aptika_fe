"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { getShortFormErrorMessage, SHORT_FORM_HANDLERS } from "@/lib/nav-bot/forms/form-handlers";
import { ChatMessage, getCurrentTime, nextMessageId } from "../utils/nav-bot-utils";

interface UseNavBotMiniFormOptions {
  pathname: string;
  appendHistory: (role: "user" | "assistant", content: string) => void;
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  setIsTyping: Dispatch<SetStateAction<boolean>>;
}

/** State & handler mini form inline NavBot (buka form, submit, batal). */
export function useNavBotMiniForm({
  pathname,
  appendHistory,
  setMessages,
  setIsTyping,
}: UseNavBotMiniFormOptions) {
  const router = useRouter();
  const [activeFormMsgId, setActiveFormMsgId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [dynamicFormOptions, setDynamicFormOptions] = useState<Record<string, string[]>>({});
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const handleMiniFormSubmit = async (formKey: string) => {
    const formCfg = SHORT_FORM_HANDLERS[formKey];
    if (!formCfg || isSubmittingForm) return;
    setIsSubmittingForm(true);
    try {
      await formCfg.submit(formValues);
      setActiveFormMsgId(null);
      setFormValues({});
      appendHistory("assistant", `Data ${formCfg.title} berhasil disimpan dari chat NavBot.`);
      setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: `Data ${formCfg.title} berhasil disimpan! Mengarahkan ke halaman daftar...`, time: getCurrentTime() }]);
      window.dispatchEvent(new CustomEvent("navbot:data-created", { detail: { path: formCfg.redirectPath } }));
      if (pathname === formCfg.redirectPath) router.refresh();
      else { router.prefetch(formCfg.redirectPath); router.push(formCfg.redirectPath); }
    } catch (err) {
      const msg = getShortFormErrorMessage(err);
      appendHistory("assistant", msg);
      setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: msg, time: getCurrentTime() }]);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  /** Bersihkan seluruh state form (dipakai saat sesi reset / ganti user). */
  const resetFormState = () => {
    setActiveFormMsgId(null);
    setFormValues({});
    setDynamicFormOptions({});
    setIsSubmittingForm(false);
  };

  const handleMiniFormCancel = () => {
    setActiveFormMsgId(null);
    setFormValues({});
    appendHistory("assistant", "Pengisian form dibatalkan.");
    setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: "Pengisian form dibatalkan. Silakan ketik tujuan lain.", time: getCurrentTime() }]);
  };

  const handleShortFormIntent = (shortFormKey: string) => {
    setTimeout(() => {
      setIsTyping(false);
      const formCfg = SHORT_FORM_HANDLERS[shortFormKey];
      if (!formCfg) return;
      const initialValues: Record<string, string> = {};
      for (const f of formCfg.fields) initialValues[f.name] = f.type === "select" && f.options?.[0] ? f.options[0] : "";
      const formMsgId = nextMessageId("b");
      setDynamicFormOptions({});
      setFormValues(initialValues);
      setActiveFormMsgId(formMsgId);
      formCfg.loadOptions?.().then((opts) => {
        setDynamicFormOptions(opts);
        setFormValues((prev) => {
          const next = { ...prev };
          for (const [k, list] of Object.entries(opts)) if (!next[k] && list[0]) next[k] = list[0];
          return next;
        });
      }).catch(() => {});
      appendHistory("assistant", `Menampilkan form ${formCfg.title} di chat untuk diisi pengguna.`);
      setMessages((prev) => [...prev, { id: formMsgId, sender: "bot", text: `Silakan isi form ${formCfg.title} di bawah ini:`, time: getCurrentTime(), formKey: formCfg.key }]);
    }, 80);
  };

  return {
    activeFormMsgId,
    formValues,
    setFormValues,
    dynamicFormOptions,
    isSubmittingForm,
    handleMiniFormSubmit,
    handleMiniFormCancel,
    handleShortFormIntent,
    resetFormState,
  };
}
