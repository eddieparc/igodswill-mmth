-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"person_name" text NOT NULL,
	"menu_item_id" text NOT NULL,
	"menu_name" text NOT NULL,
	"temperature" text,
	"size" text,
	"options" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"unit_price" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"cafe_id" text DEFAULT 'mammoth-hyoryeong' NOT NULL,
	"title" text NOT NULL,
	"creator_name" text NOT NULL,
	"subsidy" integer DEFAULT 0 NOT NULL,
	"split_mode" text DEFAULT 'equal' NOT NULL,
	"subsidy_mode" text DEFAULT 'total' NOT NULL,
	"is_closed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"creator_token" text
);
--> statement-breakpoint
CREATE TABLE "participants" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" text NOT NULL,
	"name" text NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_token" text,
	"is_pass" boolean DEFAULT false NOT NULL,
	CONSTRAINT "participants_session_id_name_unique" UNIQUE("session_id","name")
);
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participants" ADD CONSTRAINT "participants_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;
*/