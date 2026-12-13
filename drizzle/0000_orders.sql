CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 customer TEXT NOT NULL,
 phone TEXT NOT NULL,
 grade TEXT NOT NULL,
 cubic_meters REAL NOT NULL,
 cash_uzs INTEGER NOT NULL,
 address TEXT,
 requested_date TEXT,
 language TEXT NOT NULL
);