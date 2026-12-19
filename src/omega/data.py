"""Deterministic, synthetic Omega Outfitters fixtures."""
import argparse
import sqlite3
from contextlib import closing, contextmanager
from pathlib import Path

DB = Path("data/omega.sqlite")
NAMES = (
    "Ada Vale", "Ben Grove", "Cora Finch", "Dev Pine", "Eli Brook",
    "Fay Marsh", "Gia Oak", "Hal Ash", "Ivy Stone", "Jay Rowan",
    "Kai Frost", "Liv Cedar", "Max River", "Nia Lake", "Oli Birch",
    "Pia Reed", "Quin Elm", "Rae Moss", "Sam Snow", "Tia Heath",
)


@contextmanager
def connect():
    with closing(sqlite3.connect(DB)) as db, db:
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        yield db


def seed(names=NAMES):
    DB.parent.mkdir(parents=True, exist_ok=True)
    with connect() as db:
        db.executescript("""
            BEGIN;
            DROP TABLE IF EXISTS orders;
            DROP TABLE IF EXISTS customers;
            CREATE TABLE customers (
                customer_id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, address TEXT
            );
            CREATE TABLE orders (
                order_id TEXT PRIMARY KEY, customer_id TEXT REFERENCES customers,
                status TEXT, total_cents INTEGER UNIQUE, carrier TEXT, tracking TEXT,
                return_reason TEXT
            );
        """)
        number = 1000
        for i, name in enumerate(names, 1):
            customer = f"C-{i:03}"
            db.execute("INSERT INTO customers VALUES (?, ?, ?, ?)", (
                customer, name, f"shopper{i:02}@example.com", f"{i} Orbit Lane, Fiction Bay",
            ))
            for j in range((2, 3, 1, 2, 3)[(i - 1) % 5]):
                number += 1
                db.execute("INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, NULL)", (
                    f"ORD-{number}", customer, ("delivered", "shipped", "processing")[j],
                    2300 + (number - 1000) * 137, "Comet Parcel", f"CP{number:08}",
                ))


def customer_exists(customer_id):
    with connect() as db:
        return db.execute("SELECT 1 FROM customers WHERE customer_id=?", (customer_id,)).fetchone() is not None


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--reset", required=True, action="store_true")
    parser.parse_args()
    seed()
