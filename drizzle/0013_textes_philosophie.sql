-- Base de textes de philosophie, avec recherche par mot (sans tenir compte des accents ni des marques du pluriel).
CREATE TABLE IF NOT EXISTS "philo_texts" (
	"id" integer PRIMARY KEY NOT NULL,
	"author" text NOT NULL,
	"work" text NOT NULL,
	"part" text,
	"reference_given" boolean DEFAULT false NOT NULL,
	"notions" jsonb NOT NULL,
	"exams" jsonb NOT NULL,
	"body" text NOT NULL,
	"search" text NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "philo_texts_search_idx" ON "philo_texts" USING gin (to_tsvector('simple', "search"));
