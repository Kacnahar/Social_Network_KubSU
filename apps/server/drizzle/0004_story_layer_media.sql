CREATE TABLE "story_layer_media" (
	"story_id" uuid NOT NULL,
	"media_id" uuid NOT NULL,
	CONSTRAINT "story_layer_media_story_id_media_id_pk" PRIMARY KEY("story_id","media_id"),
	CONSTRAINT "story_layer_media_media_id_unique" UNIQUE("media_id")
);
--> statement-breakpoint
ALTER TABLE "story_layer_media" ADD CONSTRAINT "story_layer_media_story_id_stories_id_fk" FOREIGN KEY ("story_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "story_layer_media" ADD CONSTRAINT "story_layer_media_media_id_media_files_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media_files"("id") ON DELETE cascade ON UPDATE no action;