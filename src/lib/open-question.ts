// Premier temps de « Je pense » : la question ouverte est construite à partir de la question alternative, dont elle
// garde la première branche. « Confier nos jugements aux machines, est-ce corriger nos erreurs ou renoncer à notre
// sagesse ? » devient « Confier nos jugements aux machines, est-ce corriger nos erreurs ? ».
// La coupure se fait au dernier « ou » : la première branche peut en contenir un (« immature ou insoumis »).
export function openFromAlternative(question: string): string | null {
  const q = question.trim();
  const at = q.toLowerCase().lastIndexOf(" ou ");
  if (at <= 0) return null;
  const first = q.slice(0, at).replace(/[\s,;:]+$/, "");
  return first ? `${first}\u00a0?` : null;
}

// La question ouverte d'une fiche : celle que l'éditeur a saisie, sinon la première branche de l'alternative.
export const openQuestionOf = (s: { question: string; openQuestion?: string | null }) =>
  s.openQuestion?.trim() || openFromAlternative(s.question);
