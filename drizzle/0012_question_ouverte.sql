-- « Je pense » s'ouvre sur une question ouverte et un court texte de philosophie ; l'alternative vient ensuite.
ALTER TABLE "sheets" ADD COLUMN "open_question" text;
--> statement-breakpoint
ALTER TABLE "sheets" ADD COLUMN "opening_text" jsonb;
