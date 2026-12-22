"use client";

import { useEffect } from "react";

// « Citer dans ma réflexion » : le passage sélectionné (ou, sans sélection, la première phrase) est gardé un instant,
// avec sa référence, puis ajouté à la zone de réflexion de « Je suis ».
export const CITATION_KEY = "citation";

export function Citer({ reference, firstSentence, target }: { reference: string; firstSentence: string; target: string }) {
  return (
    <button
      type="button"
      className="btn small"
      onClick={() => {
        const selected = window.getSelection()?.toString().replace(/\s+/g, " ").trim();
        const passage = selected && selected.length > 3 ? selected : firstSentence;
        try {
          sessionStorage.setItem(CITATION_KEY, `« ${passage} » (${reference})`);
        } catch {}
        window.location.href = target;
      }}
    >
      Citer dans ma réflexion
    </button>
  );
}

// Sur « Je suis » : ajoute la citation en attente à la zone de réflexion, une seule fois.
export function CitationEnAttente({ field = "texte" }: { field?: string }) {
  useEffect(() => {
    let c: string | null = null;
    try {
      c = sessionStorage.getItem(CITATION_KEY);
      sessionStorage.removeItem(CITATION_KEY);
    } catch {}
    const el = document.getElementById(field) as HTMLTextAreaElement | null;
    if (!c || !el) return;
    el.value = `${el.value ? `${el.value}\n\n` : ""}${c}\n\n`;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
    el.scrollIntoView({ block: "center" });
  }, [field]);
  return null;
}
