"""Create table and insert test data."""

import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app import app
from database.models import db, Post

POSTS = [
    (1, "Rutinas matutinas efectivas", "Empezar el día con una rutina clara mejora la concentración y reduce la fatiga de decisiones durante la jornada."),
    (1, "Cómo leer más libros al año", "Reservar 20 minutos diarios de lectura y llevar varios libros en paralelo ayuda a mantener el hábito sin aburrirse."),
    (1, "Viajes en tren por Europa", "Interrail sigue siendo una de las formas más cómodas y baratas de recorrer varios países sin depender de vuelos."),
    (1, "Recetas de cocina mediterránea", "El aceite de oliva, las legumbres y el pescado azul son la base de una dieta equilibrada y sabrosa."),
    (1, "Fotografía con móvil", "Con buena luz natural y una composición cuidada se pueden conseguir fotos casi profesionales sin equipo caro."),
    (2, "Entrenamiento de fuerza en casa", "Con unas mancuernas ajustables y una barra se puede entrenar el cuerpo entero sin necesidad de gimnasio."),
    (2, "Meditación para principiantes", "Diez minutos diarios de atención a la respiración bastan para notar menos estrés y mejor descanso en pocas semanas."),
    (2, "Jardinería urbana en balcón", "Hierbas aromáticas, tomates cherry y fresas se dan bien en macetas incluso con pocas horas de sol directo."),
    (2, "Aprender un idioma con series", "Ver capítulos con subtítulos en la lengua objetivo acelera mucho la comprensión oral y el vocabulario cotidiano."),
    (2, "Ahorro y finanzas personales", "Automatizar un 20% del sueldo a un fondo indexado es una de las decisiones financieras más rentables a largo plazo."),
]


def main():
    with app.app_context():
        db.create_all()

        count = db.session.query(Post).count()
        if count == 0:
            for user_id, title, body in POSTS:
                db.session.add(Post(user_id=user_id, title=title, body=body))
            db.session.commit()
            print(f"Inserted {len(POSTS)} posts.")
        else:
            print(f"Table already has {count} rows, skipping seed.")


if __name__ == "__main__":
    main()
