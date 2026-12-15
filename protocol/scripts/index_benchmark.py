"""Synthetic read-only dashboard cost comparison. No blockchain access or persistent database."""
import sqlite3
from statistics import median
from time import perf_counter_ns

# START synthetic index and pagination
db = sqlite3.connect(':memory:')
db.execute('PRAGMA temp_store = MEMORY')
db.execute('CREATE TABLE holdings (id INTEGER PRIMARY KEY, owner INTEGER NOT NULL)')
db.execute('CREATE INDEX by_owner ON holdings(owner, id)')
seek = 'SELECT id FROM holdings WHERE owner=0 AND id>? ORDER BY id LIMIT 25'
offset = 'SELECT id FROM holdings WHERE owner=0 ORDER BY id LIMIT 25 OFFSET ?'


def read(query, parameter):
    return db.execute(query, (parameter,)).fetchall()


def median_us(query, parameter):
    timings = []
    for _ in range(101):
        start = perf_counter_ns()
        read(query, parameter)
        timings.append(perf_counter_ns() - start)
    return round(median(timings) / 1000, 2)


print('SQLite', sqlite3.sqlite_version, 'rows / matching / pages in bytes / seek us / offset us')
print(db.execute('EXPLAIN QUERY PLAN ' + seek, (0,)).fetchall())
prior = 0
for size in (1000, 10000, 100000, 1000000):
    # A heavy synthetic account holds 10% of rows. No actual names or addresses.
    db.executemany('INSERT INTO holdings VALUES (?,?)',
                   ((i, i % 10) for i in range(prior + 1, size + 1)))
    prior = size
    db.commit()
    last_id = size - 250
    skip = size // 10 - 25
    page = read(seek, last_id)
    assert page == read(offset, skip) and len(page) == 25
    sql_bytes = db.execute('PRAGMA page_count').fetchone()[0] * db.execute('PRAGMA page_size').fetchone()[0]
    print(size, size // 10, sql_bytes, median_us(seek, last_id), median_us(offset, skip))
    db.execute('UPDATE holdings SET owner=1 WHERE id=?', (size,))
    assert len(read(seek, last_id)) == 24
    db.rollback()
    assert read(seek, last_id) == page
db.close()
# END synthetic index and pagination
