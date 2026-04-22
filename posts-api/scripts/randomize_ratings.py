"""Assign a random rating (1.0–5.0, one decimal) to every content row."""

import sys
import os
import random

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import app
from database.models import db, Content


def main():
    with app.app_context():
        items = db.session.execute(db.select(Content)).scalars().all()
        for c in items:
            c.rating = round(random.uniform(1.0, 5.0), 1)
        db.session.commit()
        print(f"Updated {len(items)} content rows with random ratings.")


if __name__ == "__main__":
    main()
