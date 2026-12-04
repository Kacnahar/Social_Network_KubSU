ALTER TABLE "accounts" ADD COLUMN "password_hash" text;--> statement-breakpoint
ALTER TABLE "accounts" ADD COLUMN "is_graduate" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "email_login_codes" ADD COLUMN "password_hash" text;--> statement-breakpoint
ALTER TABLE "email_login_codes" ADD COLUMN "is_graduate" boolean DEFAULT false NOT NULL;