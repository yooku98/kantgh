CREATE TYPE "public"."payment_method" AS ENUM('cod_cash', 'cod_momo', 'paystack');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'confirmed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."settlement_status" AS ENUM('pending', 'processing', 'paid');--> statement-breakpoint
CREATE TABLE "delivery_confirmation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"rider_name" text,
	"rider_phone" text,
	"amount_collected" numeric(10, 2),
	"confirmed_by" text,
	"confirmed_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "delivery_confirmation_order_id_unique" UNIQUE("order_id")
);
--> statement-breakpoint
CREATE TABLE "vendor_settlements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vendor_id" uuid NOT NULL,
	"period_start" timestamp with time zone NOT NULL,
	"period_end" timestamp with time zone NOT NULL,
	"order_count" integer DEFAULT 0 NOT NULL,
	"amount_collected" numeric(10, 2) DEFAULT '0' NOT NULL,
	"amount_paid_out" numeric(10, 2) DEFAULT '0' NOT NULL,
	"status" "settlement_status" DEFAULT 'pending' NOT NULL,
	"paid_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "payment_method" "payment_method" DEFAULT 'cod_cash' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "payment_status" "payment_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "delivery_confirmation" ADD CONSTRAINT "delivery_confirmation_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vendor_settlements" ADD CONSTRAINT "vendor_settlements_vendor_id_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."vendors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "vendor_settlements_period_key" ON "vendor_settlements" USING btree ("vendor_id","period_start","period_end");--> statement-breakpoint
CREATE INDEX "vendor_settlements_vendor_idx" ON "vendor_settlements" USING btree ("vendor_id");--> statement-breakpoint
CREATE INDEX "vendor_settlements_status_idx" ON "vendor_settlements" USING btree ("status");--> statement-breakpoint
CREATE INDEX "orders_payment_status_idx" ON "orders" USING btree ("payment_status");