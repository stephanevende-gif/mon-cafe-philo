const MESSAGES: Record<string, { text: string; kind: "ok" | "error" }> = {
  probleme: { text: "Votre problème est enregistré. Comparez-le maintenant à celui de la fiche.", kind: "ok" },
  ouverte: { text: "Votre réponse est notée. Voici maintenant la question tout entière, sous forme d'alternative.", kind: "ok" },
  enregistre: { text: "Votre réflexion est enregistrée dans votre carnet.", kind: "ok" },
  vide: { text: "Écrivez quelques mots avant d'enregistrer.", kind: "error" },
  trop: { text: "Vous avez enregistré beaucoup de versions en peu de temps. Réessayez dans une heure.", kind: "error" },
  acces: { text: "Votre accès a pris fin. Vous pouvez le prolonger depuis votre compte.", kind: "error" },
  identifiants: { text: "Adresse e-mail ou mot de passe incorrect.", kind: "error" },
  limite: { text: "Trop de tentatives. Patientez quelques minutes avant de réessayer.", kind: "error" },
  email_pris: { text: "Un compte existe déjà avec cette adresse. Connectez-vous ou réinitialisez votre mot de passe.", kind: "error" },
  champs: { text: "Certains champs sont incomplets ou incorrects.", kind: "error" },
  consentement: { text: "Vous devez accepter les conditions d'utilisation pour créer un compte.", kind: "error" },
  code_acces: { text: "Le code d'accès testeur n'est pas le bon. Vérifiez-le auprès des Éditions M-Éditer.", kind: "error" },
  mot_de_passe: { text: "Le mot de passe doit contenir au moins 10 caractères.", kind: "error" },
  jeton: { text: "Ce lien n'est plus valable. Demandez-en un nouveau.", kind: "error" },
  verifie: { text: "Votre adresse e-mail est confirmée. Merci.", kind: "ok" },
  envoye: { text: "Si un compte existe pour cette adresse, un e-mail vient d'être envoyé.", kind: "ok" },
  reinitialise: { text: "Votre mot de passe est modifié. Vous pouvez vous connecter.", kind: "ok" },
  bienvenue: { text: "Bienvenue. Vos 10 jours gratuits commencent aujourd'hui. Un e-mail de confirmation vous a été envoyé.", kind: "ok" },
  confirmation: { text: "Pour supprimer votre compte, tapez SUPPRIMER et indiquez votre mot de passe.", kind: "error" },
  sauve: { text: "Modifications enregistrées.", kind: "ok" },
  validee: { text: "Fiche validée. Les deux articles et la bibliographie de l'auteur sont cherchés en arrière-plan : rechargez la page dans deux ou trois minutes pour les voir.", kind: "ok" },
  suspendu: { text: "Ce compte est suspendu. Écrivez aux Éditions M-Éditer pour contester cette décision.", kind: "error" },
  // Discussion entre lecteurs.
  charte: { text: "Pour entrer dans la discussion, cochez la case qui dit que vous acceptez la charte.", kind: "error" },
  age: { text: "Avant 15 ans, il faut l'accord d'un parent pour participer à la discussion. Cochez la case correspondante.", kind: "error" },
  pseudo_invalide: { text: "Le pseudonyme doit faire de 3 à 30 caractères : lettres, chiffres, espaces, points, tirets ou apostrophes.", kind: "error" },
  pseudo_pris: { text: "Ce pseudonyme est déjà pris par un autre lecteur. Choisissez-en un autre.", kind: "error" },
  pseudo_refuse: { text: "Ce pseudonyme ne peut pas être accepté. Choisissez-en un autre.", kind: "error" },
  exclu: { text: "Vous avez été exclu de la discussion. Vous pouvez demander un réexamen aux Éditions M-Éditer.", kind: "error" },
  inscrit_discussion: { text: "C'est fait : vous pouvez partager vos réflexions et répondre aux autres lecteurs, sous votre pseudonyme.", kind: "ok" },
  confirmation_retrait: { text: "Pour quitter la discussion, cochez la case de confirmation.", kind: "error" },
  desinscrit_discussion: { text: "Vous avez quitté la discussion : toutes vos contributions ont été retirées. Votre carnet est intact.", kind: "ok" },
  non_inscrit: { text: "Pour partager ou répondre, entrez d'abord dans la discussion en choisissant un pseudonyme.", kind: "error" },
  introuvable: { text: "Ce message ou cette version n'existe plus.", kind: "error" },
  deja_partage: { text: "Cette version est déjà partagée dans la discussion.", kind: "error" },
  trop_messages: { text: "Vous avez publié beaucoup de messages en peu de temps. Réessayez dans une heure.", kind: "error" },
  publie: { text: "Votre message est publié.", kind: "ok" },
  en_attente: { text: "Votre message sera relu par l'équipe avant d'être publié. Il n'est visible que de vous en attendant.", kind: "ok" },
  refuse: { text: "Votre message n'a pas été publié : il ne respecte pas la charte. L'explication figure sous le message ; vous pouvez le reformuler.", kind: "error" },
  retire: { text: "Votre message est retiré de la discussion.", kind: "ok" },
  signale: { text: "Merci : votre signalement sera examiné par l'équipe.", kind: "ok" },
  deja_signale: { text: "Vous avez déjà signalé ce message.", kind: "ok" },
};

export function Notice({ code }: { code?: string | string[] }) {
  const key = Array.isArray(code) ? code[0] : code;
  if (!key) return null;
  const m = MESSAGES[key] ?? { text: decodeURIComponent(key), kind: "error" as const };
  return (
    <p className={`notice ${m.kind}`} role={m.kind === "error" ? "alert" : "status"}>
      {m.text}
    </p>
  );
}
