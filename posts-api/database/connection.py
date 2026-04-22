import os

DB_URL = os.getenv("DATABASE_URL", "postgresql://postgres@localhost/posts_crud")
