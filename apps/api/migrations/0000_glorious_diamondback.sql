CREATE TABLE `continuousKlines` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`pair` text NOT NULL,
	`contract_type` text NOT NULL,
	`interval` text NOT NULL,
	`start_time` integer,
	`end_time` integer,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `currencies` (
	`symbol` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unique_currency_name` ON `currencies` (`name`);--> statement-breakpoint
CREATE TABLE `klineRows` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`symbol` text NOT NULL,
	`interval` text NOT NULL,
	`start_time` integer,
	`end_time` integer,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`symbol` text NOT NULL,
	`quantity` numeric,
	`type` text NOT NULL,
	`orig_type` text NOT NULL,
	`price` numeric,
	`stop_price` numeric,
	`positionSide` text NOT NULL,
	`close_position` text,
	`side` text NOT NULL,
	`status` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `premiumIndexes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`symbol` text,
	`markPrice` text,
	`indexPrice` text,
	`interestRate` text,
	`lastFundingRate` text,
	`estimatedSettlePrice` text,
	`nextFundingTime` integer NOT NULL,
	`time` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `premiumIndexes_symbol_unique` ON `premiumIndexes` (`symbol`);--> statement-breakpoint
CREATE TABLE `trades` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`symbol` text NOT NULL,
	`price` numeric,
	`qty` numeric,
	`quoteQty` numeric,
	`isBuyerMaker` integer,
	`isRPITrade` integer,
	`time` integer
);
--> statement-breakpoint
CREATE TABLE `trickers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`symbol` text,
	`priceChange` text,
	`priceChangePercent` text,
	`weightedAvgPrice` text,
	`lastPrice` text,
	`lastQty` text,
	`openPrice` text,
	`highPrice` text,
	`lowPrice` text,
	`volume` text,
	`quoteVolume` text,
	`openTime` integer NOT NULL,
	`closeTime` integer NOT NULL,
	`firstId` integer NOT NULL,
	`lastId` integer NOT NULL,
	`count` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trickers_symbol_unique` ON `trickers` (`symbol`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
