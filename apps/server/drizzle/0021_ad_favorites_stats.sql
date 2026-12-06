CREATE TABLE "ad_contacts" (
	"ad_id" uuid NOT NULL,
	"profile_id" uuid NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "ad_contacts_ad_id_profile_id_pk" PRIMARY KEY("ad_id","profile_id")
);
--> statement-breakpoint
CREATE TABLE "ad_favorites" (
	"ad_id" uuid NOT NULL,
	"profile_id" uuid NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "ad_favorites_ad_id_profile_id_pk" PRIMARY KEY("ad_id","profile_id")
);
--> statement-breakpoint
CREATE TABLE "ad_views" (
	"ad_id" uuid NOT NULL,
	"profile_id" uuid NOT NULL,
	"day" date NOT NULL,
	CONSTRAINT "ad_views_ad_id_profile_id_day_pk" PRIMARY KEY("ad_id","profile_id","day")
);
--> statement-breakpoint
ALTER TABLE "ad_contacts" ADD CONSTRAINT "ad_contacts_ad_id_ads_id_fk" FOREIGN KEY ("ad_id") REFERENCES "public"."ads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ad_contacts" ADD CONSTRAINT "ad_contacts_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ad_favorites" ADD CONSTRAINT "ad_favorites_ad_id_ads_id_fk" FOREIGN KEY ("ad_id") REFERENCES "public"."ads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ad_favorites" ADD CONSTRAINT "ad_favorites_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ad_views" ADD CONSTRAINT "ad_views_ad_id_ads_id_fk" FOREIGN KEY ("ad_id") REFERENCES "public"."ads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ad_views" ADD CONSTRAINT "ad_views_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ad_favorites_profile_created_idx" ON "ad_favorites" USING btree ("profile_id","created_at");