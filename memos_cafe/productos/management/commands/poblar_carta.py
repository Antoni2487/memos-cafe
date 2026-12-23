from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from memos_cafe.productos.carta_inicial import CARTA
from memos_cafe.productos.models import Categoria
from memos_cafe.productos.models import Producto
from memos_cafe.productos.models import ProductoImagen

CARPETA_FOTOS = Path(__file__).resolve().parents[2] / "carta_imagenes"


class Command(BaseCommand):
    """Llena la carta con los productos de productos/carta_inicial.py y
    sus fotos (productos/carta_imagenes/). Se puede correr varias veces:
    no duplica productos (los busca por nombre) ni pisa una foto que el
    local ya haya subido, salvo con --reemplazar-fotos."""

    help = "Crea las categorias y productos de la carta de Memo's con sus fotos."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reemplazar-fotos",
            action="store_true",
            help="Vuelve a poner la foto de la carta aunque el producto ya tenga una.",
        )

    @transaction.atomic
    def handle(self, *args, **opciones):
        reemplazar = opciones["reemplazar_fotos"]
        creados = actualizados = fotos = 0

        for nombre_cat, nombre, descripcion, precio, archivo in CARTA:
            categoria, _ = Categoria.objects.get_or_create(
                nombre=nombre_cat,
                defaults={"activo": True},
            )
            producto, nuevo = Producto.objects.get_or_create(
                nombre=nombre,
                defaults={
                    "descripcion": descripcion,
                    "precio": precio,
                    "categoria": categoria,
                    "disponible": True,
                },
            )
            creados += nuevo
            actualizados += not nuevo

            portada = CARPETA_FOTOS / archivo
            if portada.exists() and (reemplazar or not producto.imagen):
                with portada.open("rb") as f:
                    producto.imagen.save(archivo, File(f), save=True)
                fotos += 1

            # Fotos extra de la galeria: espresso_2.jpg, espresso_3.jpg...
            if reemplazar or not producto.fotos.exists():
                if reemplazar:
                    producto.fotos.all().delete()
                for orden, extra in enumerate(
                    sorted(CARPETA_FOTOS.glob(f"{portada.stem}_[0-9].jpg")),
                    start=1,
                ):
                    foto = ProductoImagen(producto=producto, orden=orden)
                    with extra.open("rb") as f:
                        foto.imagen.save(extra.name, File(f), save=True)
                    fotos += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Carta lista: {creados} productos nuevos, "
                f"{actualizados} ya existian, {fotos} fotos cargadas.",
            ),
        )
