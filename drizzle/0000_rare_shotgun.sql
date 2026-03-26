CREATE TABLE "chargers" (
	"id" varchar PRIMARY KEY NOT NULL,
	"maxPower" integer NOT NULL,
	"numConnectors" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "references" (
	"int" integer,
	"int1" integer DEFAULT 10,
	"int2" integer NOT NULL,
	"boolean" boolean,
	"text" text,
	"varchar1" varchar,
	"varchar2" varchar(256),
	"char1" char,
	"char2" char(256),
	"numeric1" numeric,
	"numeric2" numeric(100),
	"numeric3" numeric(100, 20),
	"json1" json,
	"json2" json DEFAULT '{"foo":"bar"}'::json,
	"jsonb1" jsonb,
	"jsonb2" jsonb DEFAULT '{"foo":"bar"}'::jsonb,
	"uuid1" uuid,
	"uuid2" uuid DEFAULT gen_random_uuid(),
	"time" time,
	"date" date,
	"timestamp" timestamp
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" varchar PRIMARY KEY NOT NULL,
	"chargerId" varchar NOT NULL,
	"connectorId" varchar NOT NULL,
	"vehicleMaxPower" integer NOT NULL,
	"allocatedPower" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stations" (
	"id" varchar PRIMARY KEY NOT NULL,
	"gridCapacity" integer NOT NULL
);
