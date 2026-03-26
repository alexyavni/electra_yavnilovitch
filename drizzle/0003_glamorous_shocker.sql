ALTER TABLE "chargers" ALTER COLUMN "numConnectors" SET DATA TYPE numeric;--> statement-breakpoint
ALTER TABLE "stations" ADD COLUMN "chargerMaxSum" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "chargers" DROP COLUMN "multiplier";