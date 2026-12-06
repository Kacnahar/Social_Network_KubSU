CREATE TABLE "forum_message_attachments" (
	"message_id" uuid NOT NULL,
	"media_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"file_name" text,
	"position" integer NOT NULL,
	CONSTRAINT "forum_message_attachments_message_id_position_pk" PRIMARY KEY("message_id","position"),
	CONSTRAINT "forum_message_attachments_media_id_unique" UNIQUE("media_id")
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "is_verified" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "forum_topics" ADD COLUMN "closes_at" timestamp with time zone DEFAULT now() + interval '7 days' NOT NULL;--> statement-breakpoint
ALTER TABLE "forum_topics" ADD COLUMN "deletes_at" timestamp with time zone DEFAULT now() + interval '10 days' NOT NULL;--> statement-breakpoint
ALTER TABLE "forum_message_attachments" ADD CONSTRAINT "forum_message_attachments_message_id_forum_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."forum_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "forum_message_attachments" ADD CONSTRAINT "forum_message_attachments_media_id_media_files_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media_files"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "forum_topics_deletes_idx" ON "forum_topics" USING btree ("deletes_at");