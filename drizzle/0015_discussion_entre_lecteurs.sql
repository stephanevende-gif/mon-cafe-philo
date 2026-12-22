-- Discussion entre lecteurs : inscription sous pseudonyme, réflexions partagées et réponses, signalements.
DO $$ BEGIN
  CREATE TYPE "discussion_post_status" AS ENUM ('publie', 'en_attente', 'refuse', 'retire');
EXCEPTION WHEN duplicate_object THEN null; END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "discussion_members" (
	"user_id" uuid PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"pseudonym" text NOT NULL,
	"charter_accepted_at" timestamp with time zone NOT NULL,
	"banned_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "discussion_members_pseudonym_idx" ON "discussion_members" (lower("pseudonym"));
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "discussion_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid REFERENCES "users"("id") ON DELETE set null,
	"sheet_id" uuid NOT NULL REFERENCES "sheets"("id") ON DELETE cascade,
	"parent_id" uuid REFERENCES "discussion_posts"("id") ON DELETE cascade,
	"notebook_entry_id" uuid REFERENCES "notebook_entries"("id") ON DELETE set null,
	"body" text NOT NULL,
	"status" "discussion_post_status" NOT NULL,
	"moderation_reason" text,
	"moderated_by" text,
	"moderated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "discussion_posts_sheet_idx" ON "discussion_posts" ("sheet_id", "created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "discussion_posts_user_idx" ON "discussion_posts" ("user_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "discussion_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"post_id" uuid NOT NULL REFERENCES "discussion_posts"("id") ON DELETE cascade,
	"reporter_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
	"reason" text NOT NULL,
	"resolved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "discussion_reports_once_idx" ON "discussion_reports" ("post_id", "reporter_id");
