# ruff: noqa: E501 -- una linea por producto se lee mejor como tabla
"""Carta de Memo's Coffee para poblar un local nuevo (o la demo).

La usa el comando `python manage.py poblar_carta`. Cada producto apunta a
su foto en productos/carta_imagenes/ (fotos con licencia abierta; los
creditos de cada una estan en productos/carta_imagenes/CREDITOS.md).
"""

from decimal import Decimal

# (categoria, nombre, descripcion, precio, archivo de la foto)
CARTA: list[tuple[str, str, str, Decimal, str]] = [
    # Cafés
    (
        "Cafés",
        "Espresso",
        "Un shot corto e intenso de nuestro blend de Villa Rica, con crema dorada.",
        Decimal("6.00"),
        "espresso.jpg",
    ),
    (
        "Cafés",
        "Americano",
        "Espresso alargado con agua caliente. Suave, limpio y con cuerpo.",
        Decimal("7.00"),
        "americano.jpg",
    ),
    (
        "Cafés",
        "Capuchino",
        "Espresso con leche vaporizada y una capa generosa de espuma sedosa.",
        Decimal("9.00"),
        "capuchino.jpg",
    ),
    (
        "Cafés",
        "Latte",
        "Mucha leche cremosa, un toque de espresso y arte latte hecho a mano.",
        Decimal("10.00"),
        "latte.jpg",
    ),
    (
        "Cafés",
        "Flat white",
        "Doble ristretto con microespuma fina: más café, menos leche.",
        Decimal("11.00"),
        "flat_white.jpg",
    ),
    (
        "Cafés",
        "Mocaccino",
        "Espresso, chocolate bitter y leche vaporizada, con cacao espolvoreado.",
        Decimal("12.00"),
        "mocaccino.jpg",
    ),
    (
        "Cafés",
        "Café de olla",
        "Café pasado con canela, clavo y chancaca, como en casa de la abuela.",
        Decimal("8.00"),
        "cafe_de_olla.jpg",
    ),
    # Bebidas frías
    (
        "Bebidas frías",
        "Frappé de caramelo",
        "Café helado batido con caramelo, coronado con crema y salsa de caramelo.",
        Decimal("14.00"),
        "frappe_caramelo.jpg",
    ),
    (
        "Bebidas frías",
        "Cold brew",
        "Café macerado en frío por 18 horas. Servido con hielo, sin amargor.",
        Decimal("12.00"),
        "cold_brew.jpg",
    ),
    (
        "Bebidas frías",
        "Iced latte",
        "Espresso doble sobre leche fría y hielo.",
        Decimal("12.00"),
        "iced_latte.jpg",
    ),
    (
        "Bebidas frías",
        "Limonada de hierbabuena",
        "Limón recién exprimido, hierbabuena fresca y un toque de jarabe de goma.",
        Decimal("10.00"),
        "limonada.jpg",
    ),
    (
        "Bebidas frías",
        "Jugo de naranja",
        "Naranjas de Huando exprimidas al momento.",
        Decimal("9.00"),
        "jugo_naranja.jpg",
    ),
    # Tés y chocolates
    (
        "Tés y chocolates",
        "Chocolate caliente",
        "Chocolate peruano al 70 % con leche entera, espeso y reconfortante.",
        Decimal("11.00"),
        "chocolate_caliente.jpg",
    ),
    (
        "Tés y chocolates",
        "Chai latte",
        "Té negro con especias (canela, cardamomo, jengibre) y leche espumada.",
        Decimal("11.00"),
        "chai_latte.jpg",
    ),
    (
        "Tés y chocolates",
        "Matcha latte",
        "Matcha ceremonial batido a mano con leche vaporizada.",
        Decimal("13.00"),
        "matcha_latte.jpg",
    ),
    (
        "Tés y chocolates",
        "Infusión de la casa",
        "Manzanilla, cedrón o hierba luisa, en tetera para disfrutar sin prisa.",
        Decimal("6.00"),
        "infusion.jpg",
    ),
    # Postres
    (
        "Postres",
        "Cheesecake de maracuyá",
        "Base de galleta, crema de queso horneada y coulis de maracuyá.",
        Decimal("12.00"),
        "cheesecake.jpg",
    ),
    (
        "Postres",
        "Torta de chocolate",
        "Bizcocho húmedo de chocolate con fudge y ganache.",
        Decimal("13.00"),
        "torta_chocolate.jpg",
    ),
    (
        "Postres",
        "Tiramisú",
        "Bizcochos bañados en espresso, crema de mascarpone y cacao.",
        Decimal("14.00"),
        "tiramisu.jpg",
    ),
    (
        "Postres",
        "Pie de limón",
        "Masa sablée, crema de limón y merengue italiano dorado.",
        Decimal("11.00"),
        "pie_limon.jpg",
    ),
    (
        "Postres",
        "Alfajores de maicena",
        "Tres alfajores rellenos de manjar blanco y espolvoreados con azúcar.",
        Decimal("8.00"),
        "alfajores.jpg",
    ),
    (
        "Postres",
        "Croissant de mantequilla",
        "Hojaldrado, crocante por fuera y suave por dentro.",
        Decimal("7.00"),
        "croissant.jpg",
    ),
    # Sándwiches y salados
    (
        "Sándwiches",
        "Sándwich de pollo",
        "Pollo deshilachado, palta, lechuga y mayonesa de la casa en pan ciabatta.",
        Decimal("16.00"),
        "sandwich_pollo.jpg",
    ),
    (
        "Sándwiches",
        "Butifarra",
        "Jamón del país, sarza criolla y lechuga en pan francés.",
        Decimal("15.00"),
        "butifarra.jpg",
    ),
    (
        "Sándwiches",
        "Triple clásico",
        "Pan de molde con palta, tomate y huevo. Un clásico limeño.",
        Decimal("12.00"),
        "triple.jpg",
    ),
    (
        "Sándwiches",
        "Empanada de carne",
        "Masa horneada rellena de carne, cebolla, aceituna y huevo.",
        Decimal("8.00"),
        "empanada.jpg",
    ),
    (
        "Sándwiches",
        "Tostadas con palta",
        "Pan de masa madre, palta, huevo pochado y semillas.",
        Decimal("15.00"),
        "tostada_palta.jpg",
    ),
    # Champagne
    (
        "Champagne",
        "Copa de champagne",
        "Copa de espumante brut bien fría, para celebrar lo que sea.",
        Decimal("25.00"),
        "champagne.jpg",
    ),
    (
        "Champagne",
        "Mimosa",
        "Espumante con jugo de naranja recién exprimido.",
        Decimal("22.00"),
        "mimosa.jpg",
    ),
    (
        "Champagne",
        "Botella de espumante",
        "Botella de espumante brut para compartir en la mesa.",
        Decimal("120.00"),
        "botella_espumante.jpg",
    ),
]
