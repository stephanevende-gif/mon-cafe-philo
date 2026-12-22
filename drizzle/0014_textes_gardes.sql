-- Textes de la base gardés par le lecteur dans son carnet.
CREATE TABLE IF NOT EXISTS "saved_texts" (
	"user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"text_id" integer NOT NULL REFERENCES "philo_texts"("id") ON DELETE cascade,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "saved_texts_idx" ON "saved_texts" USING btree ("user_id","text_id");
