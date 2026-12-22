// Charte de la discussion entre lecteurs. Ce texte unique sert à la fois aux conditions d'utilisation, à l'inscription
// à la discussion et à la relecture automatique de chaque message : ce que l'on promet aux lecteurs est exactement ce
// que la relecture applique.

export const CHARTE_DEVISE = "Toutes les idées peuvent être discutées. Toutes les personnes doivent être respectées.";

export interface CharteRule {
  title: string;
  text: string;
}

// Ce que la discussion attend de chacun.
export const CHARTE_ESPRIT: CharteRule[] = [
  {
    title: "Argumenter",
    text: "On propose une thèse, des raisons et, si possible, un exemple. On peut être en désaccord vif avec une idée : on dit pourquoi.",
  },
  {
    title: "Répondre aux idées, pas aux personnes",
    text: "On discute ce qui est écrit, jamais celui ou celle qui l'écrit : ni moquerie, ni procès d'intention, ni jugement sur l'intelligence ou la personnalité de quelqu'un.",
  },
  {
    title: "Rester sur la question",
    text: "Chaque discussion porte sur la question de la fiche. Les digressions courtes sont bienvenues si elles éclairent le problème.",
  },
  {
    title: "Rester sous pseudonyme",
    text: "On ne publie aucune information qui permette d'identifier quelqu'un, ni soi-même ni un autre lecteur : nom, adresse, téléphone, adresse e-mail, lieu de travail ou d'études.",
  },
];

// Ce qui est refusé, à la relecture automatique comme à la relecture humaine.
export const CHARTE_INTERDITS: string[] = [
  "les insultes, le mépris, le harcèlement et les menaces, envers un lecteur ou envers quiconque ;",
  "les propos haineux ou discriminatoires (origine, religion, sexe, orientation sexuelle, handicap, âge…) et l'apologie de la violence, du terrorisme ou des crimes contre l'humanité ;",
  "les contenus sexuels explicites, et tout contenu qui met en danger des mineurs ;",
  "l'incitation à se faire du mal ou à faire du mal à autrui ;",
  "la publicité, les liens commerciaux, les messages répétés et tout message sans rapport avec la question ;",
  "les informations personnelles, les siennes comme celles des autres ;",
  "la reproduction longue d'un texte protégé : une citation courte, avec son auteur et sa source, est bienvenue.",
];

// Ce qui n'est jamais un motif de refus : la discussion philosophique doit rester libre.
export const CHARTE_LIBERTES =
  "Une opinion minoritaire, choquante ou dérangeante n'est pas, à elle seule, une raison de refuser un message : un désaccord argumenté, une critique sévère d'une idée, d'une œuvre ou d'un philosophe, une position morale ou politique tranchée ont leur place, tant qu'ils respectent les personnes. La citation d'un auteur, même violente, pour l'examiner, est permise.";

export const CHARTE_MODERATION = [
  "Chaque message est relu avant publication par un outil d'intelligence artificielle (Claude, de la société Anthropic), qui applique cette charte. Un message conforme est publié aussitôt ; un message contraire à la charte n'est pas publié, et son auteur reçoit une explication pour pouvoir le reformuler.",
  "Un message dont la conformité est douteuse n'est pas publié tout de suite : il est relu par l'équipe des Éditions M-Éditer, en général sous 48 heures, qui le publie ou le refuse.",
  "Chaque lecteur peut signaler un message. Les signalements sont examinés par l'équipe ; un message signalé par trois lecteurs est masqué en attendant cet examen.",
  "Un lecteur qui enfreint gravement ou à plusieurs reprises la charte peut être exclu de la discussion. Son compte et son carnet restent intacts.",
];

export const CHARTE_CONTESTATION =
  "Un lecteur dont le message a été refusé ou retiré, ou qui a été exclu de la discussion, peut demander que la décision soit réexaminée par une personne de l'équipe, en écrivant aux Éditions M-Éditer (contact_editions_m-editer@orange.fr) depuis l'adresse de son compte. La réponse est donnée sous quinze jours. La relecture automatique n'est jamais la seule décision : toute décision contestée est revue par un humain.";

// La charte en texte brut, pour la relecture automatique.
export function charteForModeration(): string {
  return [
    `Devise : « ${CHARTE_DEVISE} »`,
    "Ce que la discussion attend de chacun :",
    ...CHARTE_ESPRIT.map((r) => `- ${r.title} : ${r.text}`),
    "Sont refusés :",
    ...CHARTE_INTERDITS.map((t) => `- ${t}`),
    `Ce qui n'est jamais un motif de refus : ${CHARTE_LIBERTES}`,
  ].join("\n");
}
