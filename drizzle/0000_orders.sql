CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  delivery_date TEXT,
  grade TEXT CHECK (grade IN ('M300', 'M350')),
  volume_m3 REAL,
  unit_price_uzs INTEGER,
  estimate_uzs INTEGER,
  language TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX orders_phone_time ON orders(phone, created_at);