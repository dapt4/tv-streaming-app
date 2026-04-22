"""Seed ShowMe content: 6 movies and 6 series with seasons."""

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import app
from database.models import db, Content, Season

MOVIES = [
    {
        "title": "The Last Frontier",
        "synopsis": "A lone astronaut must survive on a dying space station while Earth goes silent. Cut off from mission control, she must decide whether to risk everything to get home or stay and uncover why the planet stopped responding.",
        "release_year": 2023,
        "slug": "the-last-frontier",
        "rating": 4.3,
    },
    {
        "title": "Neon Shadows",
        "synopsis": "In a rain-soaked cyberpunk city, a detective hunts a killer who leaves holographic clues only visible to people with neural implants. The deeper he digs, the more he questions his own memories.",
        "release_year": 2021,
        "slug": "neon-shadows",
        "rating": 3.8,
    },
    {
        "title": "The Clockmaker's Daughter",
        "synopsis": "A young woman inherits a mysterious clock shop and discovers each clock holds a trapped memory from the past. Winding them back unlocks secrets — including the truth about her mother's disappearance.",
        "release_year": 2022,
        "slug": "the-clockmakers-daughter",
        "rating": 4.1,
    },
    {
        "title": "Iron Harvest",
        "synopsis": "After a global blackout wipes out all technology, a farming community must defend its land and resources against roving scavengers. One family's courage sparks a resistance that changes everything.",
        "release_year": 2020,
        "slug": "iron-harvest",
        "rating": 3.5,
    },
    {
        "title": "Echoes of Tomorrow",
        "synopsis": "A physicist accidentally opens a portal to a parallel timeline and meets her other self — a version who made every decision she was afraid to make. When the timelines start collapsing, only one can survive.",
        "release_year": 2024,
        "slug": "echoes-of-tomorrow",
        "rating": 4.6,
    },
    {
        "title": "The Silent Chef",
        "synopsis": "Born mute, a culinary prodigy competes in the world's most prestigious cooking tournament where chefs are judged not only on flavor but on the stories their dishes tell. His silence speaks louder than words.",
        "release_year": 2023,
        "slug": "the-silent-chef",
        "rating": 4.0,
    },
]

SERIES = [
    {
        "title": "Dark Tides",
        "synopsis": "A coastal town's dark secrets surface when a lighthouse keeper vanishes overnight. The investigation pulls a journalist into a web of local legends, buried crimes, and a curse that goes back generations.",
        "release_year": 2022,
        "slug": "dark-tides",
        "rating": 4.5,
        "seasons": [
            {"season_number": 1, "title": "The Disappearance", "episode_count": 8},
            {"season_number": 2, "title": "The Curse", "episode_count": 10},
            {"season_number": 3, "title": "The Reckoning", "episode_count": 9},
        ],
    },
    {
        "title": "Code Red",
        "synopsis": "A team of ethical hackers uncovers a government mass surveillance program and goes rogue to expose it. Hunted by both the state and corporate mercenaries, they must decide how far they are willing to go for the truth.",
        "release_year": 2021,
        "slug": "code-red",
        "rating": 4.2,
        "seasons": [
            {"season_number": 1, "title": "Zero Day", "episode_count": 8},
            {"season_number": 2, "title": "Ghost Protocol", "episode_count": 10},
        ],
    },
    {
        "title": "The Hollow Crown",
        "synopsis": "Political intrigue and betrayal in a fictional European kingdom spanning four decades. Three dynasties vie for power while a forgotten bloodline quietly maneuvers from the shadows to reclaim what was taken.",
        "release_year": 2020,
        "slug": "the-hollow-crown",
        "rating": 4.7,
        "seasons": [
            {"season_number": 1, "title": "The Rise", "episode_count": 10},
            {"season_number": 2, "title": "The Fracture", "episode_count": 10},
            {"season_number": 3, "title": "The Exile", "episode_count": 8},
            {"season_number": 4, "title": "The Return", "episode_count": 12},
        ],
    },
    {
        "title": "Starbound Academy",
        "synopsis": "Teenagers from rival nations are selected to train at an orbital academy to become humanity's first interstellar pilots. As they face the limits of their bodies and loyalties, they discover the mission may not be what it seems.",
        "release_year": 2023,
        "slug": "starbound-academy",
        "rating": 3.9,
        "seasons": [
            {"season_number": 1, "title": "Launch", "episode_count": 9},
            {"season_number": 2, "title": "Deep Space", "episode_count": 11},
        ],
    },
    {
        "title": "Midnight Diner",
        "synopsis": "A mysterious diner that only opens at midnight. Each episode follows a different customer who arrives with a burden they cannot share anywhere else — and leaves with something they didn't know they needed.",
        "release_year": 2019,
        "slug": "midnight-diner",
        "rating": 4.8,
        "seasons": [
            {"season_number": 1, "title": "First Seating", "episode_count": 6},
            {"season_number": 2, "title": "Regulars", "episode_count": 8},
            {"season_number": 3, "title": "New Faces", "episode_count": 8},
            {"season_number": 4, "title": "Last Orders", "episode_count": 7},
            {"season_number": 5, "title": "Closing Time", "episode_count": 6},
        ],
    },
    {
        "title": "The Watcher",
        "synopsis": "A true-crime podcaster investigates a string of cold cases that seem unrelated — until she realizes a single killer has been watching her career from the start. Now the hunter becomes the hunted.",
        "release_year": 2024,
        "slug": "the-watcher",
        "rating": 4.4,
        "seasons": [
            {"season_number": 1, "title": "On Air", "episode_count": 7},
        ],
    },
]

IMAGE_BASE = "https://picsum.photos/seed/{slug}/300/450"


def main():
    with app.app_context():
        db.create_all()

        count = db.session.query(Content).count()
        if count > 0:
            print(f"Content table already has {count} rows, skipping seed.")
            return

        # Find moderator user to set as created_by
        from database.models import User
        mod = db.session.execute(
            db.select(User).where(User.role == "moderator")
        ).scalar_one_or_none()
        created_by = mod.id if mod else 1

        for m in MOVIES:
            db.session.add(Content(
                title=m["title"],
                synopsis=m["synopsis"],
                type="movie",
                image_url=IMAGE_BASE.format(slug=m["slug"]),
                release_year=m["release_year"],
                created_by=created_by,
            ))

        db.session.flush()

        for s in SERIES:
            content = Content(
                title=s["title"],
                synopsis=s["synopsis"],
                type="series",
                image_url=IMAGE_BASE.format(slug=s["slug"]),
                release_year=s["release_year"],
                created_by=created_by,
            )
            db.session.add(content)
            db.session.flush()

            for season in s["seasons"]:
                db.session.add(Season(
                    content_id=content.id,
                    season_number=season["season_number"],
                    title=season["title"],
                    episode_count=season["episode_count"],
                ))

        db.session.commit()
        print(f"Inserted {len(MOVIES)} movies and {len(SERIES)} series.")


if __name__ == "__main__":
    main()
