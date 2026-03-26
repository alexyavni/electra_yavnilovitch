CREATE TABLE "electric_chargers" (
	"id" varchar PRIMARY KEY NOT NULL,
	"maxPower" integer NOT NULL,
	"numConnectors" integer NOT NULL
);
--> statement-breakpoint
DROP TABLE "chargers" CASCADE;