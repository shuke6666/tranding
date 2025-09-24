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
CREATE UNIQUE INDEX `trickers_symbol_unique` ON `trickers` (`symbol`);