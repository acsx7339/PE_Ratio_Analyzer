CREATE TYPE "public"."role" AS ENUM('user', 'admin');--> statement-breakpoint
CREATE TYPE "public"."sentiment" AS ENUM('positive', 'negative', 'neutral');--> statement-breakpoint
CREATE TABLE "api_call_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"api_name" varchar(50) NOT NULL,
	"call_count" integer DEFAULT 0,
	"hour_start" timestamp NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "market_index" (
	"id" serial PRIMARY KEY NOT NULL,
	"symbol" varchar(10) NOT NULL,
	"date" date NOT NULL,
	"close_price" numeric(10, 2),
	"ma60" numeric(10, 2),
	"ma240" numeric(10, 2),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"content" text,
	"source" varchar(100),
	"url" text,
	"sentiment" "sentiment",
	"themes" text,
	"published_at" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stock_daily_data" (
	"id" serial PRIMARY KEY NOT NULL,
	"stock_id" integer NOT NULL,
	"date" date NOT NULL,
	"close_price" numeric(10, 2),
	"pbr" numeric(8, 4),
	"roe" numeric(8, 4),
	"dividend_yield" numeric(8, 4),
	"consecutive_dividend_years" integer,
	"retail_ownership_ratio" numeric(8, 4),
	"ma60" numeric(10, 2),
	"ma240" numeric(10, 2),
	"trading_volume" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stocks" (
	"id" serial PRIMARY KEY NOT NULL,
	"symbol" varchar(10) NOT NULL,
	"name" text,
	"market" varchar(10),
	"category" varchar(20),
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "stocks_symbol_unique" UNIQUE("symbol")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"loginMethod" varchar(64),
	"role" "role" DEFAULT 'user' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_openId_unique" UNIQUE("openId")
);
--> statement-breakpoint
CREATE INDEX "idx_api_hour" ON "api_call_log" USING btree ("api_name","hour_start");--> statement-breakpoint
CREATE INDEX "idx_index_symbol_date" ON "market_index" USING btree ("symbol","date");--> statement-breakpoint
CREATE INDEX "idx_published_at" ON "news" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "idx_stock_date" ON "stock_daily_data" USING btree ("stock_id","date");--> statement-breakpoint
CREATE INDEX "idx_symbol" ON "stocks" USING btree ("symbol");