# Data Quality Test Suite — Global Superstore

**Table:** `global_superstore`
**Rows profiled:** 51,290
**Grain:** one row per order line item (`Order ID` × `Product ID`)

## Schema (DDL)

```sql
CREATE TABLE global_superstore (
    row_id          INTEGER         NOT NULL,   -- surrogate key, 1 per line item
    order_id        VARCHAR(20)     NOT NULL,    -- e.g. CA-2012-124891
    order_date      DATE            NOT NULL,
    ship_date       DATE            NOT NULL,
    ship_mode       VARCHAR(20)     NOT NULL,    -- Same Day, First/Second Class, Standard Class
    customer_id     VARCHAR(10)     NOT NULL,    -- e.g. RH-19495
    customer_name   VARCHAR(100)    NOT NULL,
    segment         VARCHAR(20)     NOT NULL,    -- Consumer, Corporate, Home Office
    city            VARCHAR(100)    NOT NULL,
    state           VARCHAR(100)    NOT NULL,
    country         VARCHAR(100)    NOT NULL,
    postal_code     VARCHAR(10),                 -- populated for US rows only
    market          VARCHAR(10)     NOT NULL,    -- US, APAC, EU, Africa, EMEA, LATAM, Canada
    region          VARCHAR(20)     NOT NULL,
    product_id      VARCHAR(20)     NOT NULL,    -- e.g. TEC-AC-10003033
    category        VARCHAR(20)     NOT NULL,    -- Technology, Furniture, Office Supplies
    sub_category    VARCHAR(20)     NOT NULL,
    product_name    VARCHAR(250)    NOT NULL,
    sales            NUMERIC(12,4)   NOT NULL,
    quantity         INTEGER         NOT NULL,
    discount         NUMERIC(5,2)    NOT NULL,
    profit           NUMERIC(12,4)   NOT NULL,
    shipping_cost    NUMERIC(10,2)   NOT NULL,
    order_priority   VARCHAR(20)     NOT NULL    -- Low, Medium, High, Critical
);
```

## Known business rules (derived from profiling, confirm with source team)

- `row_id` is a surrogate key unique to every line item — should be the primary key.
- A real order (`order_id`) can contain multiple line items (one per `product_id`); the natural key for a *line item* is `(order_id, product_id)`. The data shows **38 violations** of this today, so treat that test as a known issue, not a hard fail.
- `postal_code` is only collected for the `US` market — 100% null for every other market is *expected*, not a defect.
- `ship_date >= order_date` always.
- `discount` is a fraction, observed range 0.00–0.85.
- `quantity` is a small positive integer, observed range 1–14.
- `sales`, `profit`, `shipping_cost` can be negative only for `profit` (loss-making lines are normal); `sales` and `shipping_cost` must be ≥ 0.
- Enumerated columns: `ship_mode`, `segment`, `market`, `category`, `order_priority` each have a small fixed value set (see validity section).
- `order_id` format: `[A-Z]{2}-\d{4}-\d{4,7}` (country-code prefix, year, sequence).
- One `customer_id` always maps to exactly one `customer_name` (and should map to one `segment`).
- Observed `order_date` range in the source extract: 2011-01-01 to 2014-12-31. Treat this as a **static historical dataset** — "freshness" tests are reframed as load/recency checks against the pipeline's expected refresh cadence rather than against today's date.

---

## 1. Completeness — null rate per column

**Pass threshold:** 0% null for all NOT NULL business columns; `postal_code` is allowed up to 100% null *for non-US markets* (expected), but must be 0% null for `market = 'US'`.

```sql
-- 1.1 Null rate per column (run once, scan all results)
SELECT
    COUNT(*)                                                  AS total_rows,
    ROUND(100.0 * SUM(CASE WHEN row_id        IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_row_id,
    ROUND(100.0 * SUM(CASE WHEN order_id      IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_order_id,
    ROUND(100.0 * SUM(CASE WHEN order_date    IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_order_date,
    ROUND(100.0 * SUM(CASE WHEN ship_date     IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_ship_date,
    ROUND(100.0 * SUM(CASE WHEN ship_mode     IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_ship_mode,
    ROUND(100.0 * SUM(CASE WHEN customer_id   IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_customer_id,
    ROUND(100.0 * SUM(CASE WHEN customer_name IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_customer_name,
    ROUND(100.0 * SUM(CASE WHEN segment       IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_segment,
    ROUND(100.0 * SUM(CASE WHEN city          IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_city,
    ROUND(100.0 * SUM(CASE WHEN state         IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_state,
    ROUND(100.0 * SUM(CASE WHEN country       IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_country,
    ROUND(100.0 * SUM(CASE WHEN market        IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_market,
    ROUND(100.0 * SUM(CASE WHEN region        IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_region,
    ROUND(100.0 * SUM(CASE WHEN product_id    IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_product_id,
    ROUND(100.0 * SUM(CASE WHEN category      IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_category,
    ROUND(100.0 * SUM(CASE WHEN sub_category  IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_sub_category,
    ROUND(100.0 * SUM(CASE WHEN product_name  IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_product_name,
    ROUND(100.0 * SUM(CASE WHEN sales         IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_sales,
    ROUND(100.0 * SUM(CASE WHEN quantity      IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_quantity,
    ROUND(100.0 * SUM(CASE WHEN discount      IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_discount,
    ROUND(100.0 * SUM(CASE WHEN profit        IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_profit,
    ROUND(100.0 * SUM(CASE WHEN shipping_cost IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_shipping_cost,
    ROUND(100.0 * SUM(CASE WHEN order_priority IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null_order_priority
FROM global_superstore;
-- EXPECTED: every pct_null_* = 0, except postal_code is handled separately below.

-- 1.2 Postal code completeness, scoped to where it's actually required (US market)
SELECT
    market,
    COUNT(*)                                                      AS row_count,
    SUM(CASE WHEN postal_code IS NULL THEN 1 ELSE 0 END)          AS null_postal_codes,
    ROUND(100.0 * SUM(CASE WHEN postal_code IS NULL THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_null
FROM global_superstore
GROUP BY market
ORDER BY market;
-- EXPECTED: pct_null = 0 for market = 'US'; pct_null = 100 for all other markets (known/expected gap).
-- FAIL if any non-zero null rate appears for market = 'US'.
```

---

## 2. Uniqueness

```sql
-- 2.1 Primary key uniqueness: row_id
SELECT row_id, COUNT(*) AS occurrences
FROM global_superstore
GROUP BY row_id
HAVING COUNT(*) > 1;
-- EXPECTED: 0 rows returned (row_id must be 100% unique).

-- 2.2 Full-row duplication (exact duplicate records, ignoring surrogate key)
SELECT
    order_id, order_date, ship_date, ship_mode, customer_id, product_id,
    sales, quantity, discount, profit, shipping_cost,
    COUNT(*) AS occurrences
FROM global_superstore
GROUP BY order_id, order_date, ship_date, ship_mode, customer_id, product_id,
         sales, quantity, discount, profit, shipping_cost
HAVING COUNT(*) > 1;
-- EXPECTED: 0 rows returned. Any result = true duplicate ingestion, hard fail.

-- 2.3 Natural key uniqueness: (order_id, product_id) — one line per product per order
SELECT order_id, product_id, COUNT(*) AS occurrences
FROM global_superstore
GROUP BY order_id, product_id
HAVING COUNT(*) > 1;
-- THRESHOLD: <= 38 violating combinations (current known baseline) AND no growth vs. prior run.
-- WARN if count > 38; FAIL if count grows release-over-release.

-- 2.4 Duplicate rate as % of table (general dedup KPI)
SELECT
    COUNT(*) AS total_rows,
    COUNT(DISTINCT row_id) AS distinct_row_ids,
    ROUND(100.0 * (COUNT(*) - COUNT(DISTINCT row_id)) / COUNT(*), 4) AS pct_duplicate_row_id
FROM global_superstore;
-- EXPECTED: pct_duplicate_row_id = 0.
```

---

## 3. Validity — ranges, formats, referential integrity

```sql
-- 3.1 Numeric ranges
SELECT 'sales_negative_or_zero' AS check_name, COUNT(*) AS violations
FROM global_superstore WHERE sales <= 0
UNION ALL
SELECT 'quantity_out_of_range', COUNT(*)
FROM global_superstore WHERE quantity < 1 OR quantity > 20
UNION ALL
SELECT 'discount_out_of_range', COUNT(*)
FROM global_superstore WHERE discount < 0 OR discount > 1
UNION ALL
SELECT 'shipping_cost_negative', COUNT(*)
FROM global_superstore WHERE shipping_cost < 0
UNION ALL
SELECT 'profit_extreme_outlier', COUNT(*)
FROM global_superstore WHERE ABS(profit) > 20000;
-- EXPECTED: all violation counts = 0.
-- (quantity upper bound of 20 and profit outlier bound of 20000 are generous guardrails
--  set above the observed max of 14 and 8,400 respectively — tune once true business max is confirmed.)

-- 3.2 Date validity
SELECT 'order_date_out_of_bounds' AS check_name, COUNT(*) AS violations
FROM global_superstore
WHERE order_date < DATE '2010-01-01' OR order_date > CURRENT_DATE
UNION ALL
SELECT 'ship_date_out_of_bounds', COUNT(*)
FROM global_superstore
WHERE ship_date < DATE '2010-01-01' OR ship_date > CURRENT_DATE;
-- EXPECTED: 0 violations. Adjust the 2010-01-01 floor if the source system predates this dataset.

-- 3.3 Categorical / enum validity
SELECT ship_mode, COUNT(*) FROM global_superstore
WHERE ship_mode NOT IN ('Same Day','First Class','Second Class','Standard Class')
GROUP BY ship_mode;

SELECT segment, COUNT(*) FROM global_superstore
WHERE segment NOT IN ('Consumer','Corporate','Home Office')
GROUP BY segment;

SELECT market, COUNT(*) FROM global_superstore
WHERE market NOT IN ('US','APAC','EU','Africa','EMEA','LATAM','Canada')
GROUP BY market;

SELECT category, COUNT(*) FROM global_superstore
WHERE category NOT IN ('Technology','Furniture','Office Supplies')
GROUP BY category;

SELECT order_priority, COUNT(*) FROM global_superstore
WHERE order_priority NOT IN ('Low','Medium','High','Critical')
GROUP BY order_priority;
-- EXPECTED for all five: 0 rows returned. Any row = an unrecognized category value (new value
-- introduced upstream, or a data-corruption/encoding issue) — investigate before failing the build.

-- 3.4 Format validity — ID patterns
-- order_id: 2 letters, dash, 4-digit year, dash, 4-7 digit sequence
SELECT COUNT(*) AS invalid_order_id_format
FROM global_superstore
WHERE order_id !~ '^[A-Z]{2}-[0-9]{4}-[0-9]{4,7}$';   -- Postgres regex syntax; use REGEXP_LIKE for Oracle/Snowflake

-- product_id: category code, dash, sub-category code, dash, 8-digit number
SELECT COUNT(*) AS invalid_product_id_format
FROM global_superstore
WHERE product_id !~ '^[A-Z]{3}-[A-Z]{2,4}-[0-9]{8}$';

-- customer_id: 2 letters, dash, 4-5 digit number
SELECT COUNT(*) AS invalid_customer_id_format
FROM global_superstore
WHERE customer_id !~ '^[A-Z]{2}-[0-9]{3,5}$';
-- EXPECTED: 0 for order_id and product_id formats.
-- THRESHOLD for customer_id: <= ~1,150 violations is the known current baseline (some legitimate
-- 3-digit sequence numbers exist, e.g. "AR-345") — flag growth beyond baseline, don't hard-fail on it.

-- 3.5 Referential integrity — region must belong to a valid market
SELECT DISTINCT market, region
FROM global_superstore gs
WHERE NOT EXISTS (
    SELECT 1 FROM (
        SELECT 'US' AS market, 'East' AS region UNION ALL SELECT 'US','West' UNION ALL
        SELECT 'US','Central' UNION ALL SELECT 'US','South' UNION ALL
        SELECT 'APAC','Oceania' UNION ALL SELECT 'APAC','Southeast Asia' UNION ALL
        SELECT 'APAC','North Asia' UNION ALL SELECT 'APAC','Central Asia' UNION ALL
        SELECT 'EU','Central' UNION ALL SELECT 'EU','North' UNION ALL SELECT 'EU','South' UNION ALL
        SELECT 'EMEA','EMEA' UNION ALL SELECT 'Africa','Africa' UNION ALL
        SELECT 'LATAM','Caribbean' UNION ALL SELECT 'LATAM','South' UNION ALL SELECT 'LATAM','Central' UNION ALL
        SELECT 'Canada','Canada'
    ) AS valid_combos
    WHERE valid_combos.market = gs.market AND valid_combos.region = gs.region
);
-- EXPECTED: 0 rows. Maintain the reference list above as a proper dimension table in production
-- rather than hardcoding it; this inline version is for a quick standalone test.

-- 3.6 Referential integrity — every product_id maps to exactly one (category, sub_category)
SELECT product_id, COUNT(DISTINCT category) AS distinct_categories, COUNT(DISTINCT sub_category) AS distinct_subcats
FROM global_superstore
GROUP BY product_id
HAVING COUNT(DISTINCT category) > 1 OR COUNT(DISTINCT sub_category) > 1;
-- EXPECTED: 0 rows (a product code shouldn't drift between categories across orders).
```

---

## 4. Consistency — cross-column logic

```sql
-- 4.1 Ship date must not precede order date
SELECT row_id, order_id, order_date, ship_date
FROM global_superstore
WHERE ship_date < order_date;
-- EXPECTED: 0 rows.

-- 4.2 Ship lead time sanity (catch absurd lead times, e.g. >60 days, or "Same Day" shipping >1 day)
SELECT row_id, order_id, ship_mode, order_date, ship_date,
       (ship_date - order_date) AS lead_time_days
FROM global_superstore
WHERE (ship_date - order_date) > 60
   OR (ship_mode = 'Same Day' AND (ship_date - order_date) > 1);
-- EXPECTED: 0 rows. Investigate any "Same Day" order with lead time > 1 day as a likely data entry error.

-- 4.3 customer_id must map to exactly one customer_name (and ideally one segment)
SELECT customer_id, COUNT(DISTINCT customer_name) AS distinct_names
FROM global_superstore
GROUP BY customer_id
HAVING COUNT(DISTINCT customer_name) > 1;

SELECT customer_id, COUNT(DISTINCT segment) AS distinct_segments
FROM global_superstore
GROUP BY customer_id
HAVING COUNT(DISTINCT segment) > 1;
-- EXPECTED: 0 rows for both. A customer_id with multiple names/segments indicates an upstream
-- master-data conflict (e.g. ID reused for two people, or segment changed mid-history without a new ID).

-- 4.4 Profit cannot exceed sales (you can't profit more than you sold, even at 0% discount/cost)
SELECT row_id, order_id, sales, profit
FROM global_superstore
WHERE profit > sales;
-- EXPECTED: 0 rows.

-- 4.5 Discount of 0 should not coincide with sales price deviating implausibly from list-price economics
-- (sanity check: shipping_cost should not dwarf sales — catches unit mismatches, e.g. cents vs dollars)
SELECT row_id, order_id, sales, shipping_cost
FROM global_superstore
WHERE shipping_cost > sales * 2;
-- EXPECTED: very few/no rows. Flag for manual review rather than hard-fail, since high-value-low-cost
-- promotional items can legitimately have shipping_cost > sales for low-priced items.

-- 4.6 Country/State/City hierarchy should be internally consistent (one country per state)
SELECT state, COUNT(DISTINCT country) AS distinct_countries
FROM global_superstore
GROUP BY state
HAVING COUNT(DISTINCT country) > 1;
-- EXPECTED: 0 rows. (Note: the same City name CAN legitimately appear in multiple countries,
-- e.g. "London, England" vs "London, Ontario" — that is NOT a defect and should not be tested.)
```

---

## 5. Timeliness / freshness

This is a static historical extract (2011–2014), so "freshness" is reframed as **load recency and pipeline cadence checks** rather than checks against `CURRENT_DATE`. Adjust the reference table/column names to match your actual ingestion metadata.

```sql
-- 5.1 Most recent business date present in the data vs. expected coverage window
SELECT
    MAX(order_date) AS latest_order_date,
    MIN(order_date) AS earliest_order_date,
    CURRENT_DATE - MAX(order_date) AS days_since_latest_order
FROM global_superstore;
-- EXPECTED (for an actively-refreshed feed): days_since_latest_order <= 2x the expected refresh
-- interval (e.g. <= 2 days for daily loads, <= 8 days for weekly loads).
-- For this static historical extract specifically: latest_order_date should equal the documented
-- extract cutoff (2014-12-31) — any later/earlier value signals the wrong file version was loaded.

-- 5.2 Load/ingestion timestamp freshness (requires an etl_loaded_at or _ingested_at column —
-- add one during ingestion if not already present)
-- SELECT
--     MAX(etl_loaded_at) AS last_load_time,
--     EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - MAX(etl_loaded_at))) / 3600 AS hours_since_last_load
-- FROM global_superstore;
-- EXPECTED: hours_since_last_load <= the SLA for this pipeline (e.g. 24h for a daily batch job).

-- 5.3 Row count trend check — flag a load that's suspiciously smaller than recent history
-- (requires a row-count history table populated after each load; pseudocode pattern shown)
-- SELECT
--     CURRENT_LOAD.row_count AS current_count,
--     PRIOR_LOAD.row_count AS prior_count,
--     ROUND(100.0 * (CURRENT_LOAD.row_count - PRIOR_LOAD.row_count) / PRIOR_LOAD.row_count, 2) AS pct_change
-- FROM load_history CURRENT_LOAD
-- JOIN load_history PRIOR_LOAD ON PRIOR_LOAD.load_id = CURRENT_LOAD.load_id - 1
-- WHERE CURRENT_LOAD.table_name = 'global_superstore';
-- EXPECTED: pct_change within ±10% of the prior load; outside that range warrants investigation
-- (could indicate a partial/failed load or an unexpected upstream schema change).
```

---

## Summary scorecard

| # | Category | Check | Threshold | Severity |
|---|----------|-------|-----------|----------|
| 1.1 | Completeness | Null rate, core columns | 0% | FAIL |
| 1.2 | Completeness | `postal_code` null, US only | 0% (non-US expected 100%) | FAIL |
| 2.1 | Uniqueness | `row_id` PK | 0 duplicates | FAIL |
| 2.2 | Uniqueness | Full-row duplicates | 0 | FAIL |
| 2.3 | Uniqueness | `(order_id, product_id)` | ≤ 38 (baseline), no growth | WARN |
| 3.1 | Validity | Numeric ranges | 0 violations | FAIL |
| 3.2 | Validity | Date bounds | 0 violations | FAIL |
| 3.3 | Validity | Enum membership | 0 violations | FAIL |
| 3.4 | Validity | ID format (order/product) | 0 violations | FAIL |
| 3.4 | Validity | ID format (customer) | ≤ ~1,150 (baseline), no growth | WARN |
| 3.5 | Validity | Market↔Region referential integrity | 0 violations | FAIL |
| 3.6 | Validity | Product↔Category referential integrity | 0 violations | FAIL |
| 4.1 | Consistency | ship_date ≥ order_date | 0 violations | FAIL |
| 4.2 | Consistency | Lead-time sanity | 0 violations | WARN |
| 4.3 | Consistency | customer_id → 1 name/segment | 0 violations | FAIL |
| 4.4 | Consistency | profit ≤ sales | 0 violations | FAIL |
| 4.5 | Consistency | shipping_cost vs sales sanity | near 0 | WARN |
| 4.6 | Consistency | state → 1 country | 0 violations | FAIL |
| 5.1 | Timeliness | Latest order_date vs. expected cutoff | matches extract date | FAIL |
| 5.2 | Timeliness | ETL load recency | within pipeline SLA | FAIL |
| 5.3 | Timeliness | Row count trend | within ±10% of prior load | WARN |

**Note on dialect:** queries use Postgres-style `~` regex and `DATE - DATE` interval arithmetic. For Snowflake/BigQuery/MySQL, swap `~` for `REGEXP_LIKE`/`REGEXP_CONTAINS` and adjust date subtraction to `DATEDIFF`.
