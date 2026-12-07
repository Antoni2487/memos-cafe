"""Ayudas para las pruebas del pedido por QR (no es un archivo de pruebas)."""

from decimal import Decimal

from memos_cafe.mesas.models import Mesa
from memos_cafe.mesas.models import PedidoPorConfirmar
from memos_cafe.mesas.services import SesionMesaService
from memos_cafe.mesas.services import _item_a_json
from memos_cafe.ordenes.models import Orden
from memos_cafe.productos.tests.factories import ProductoFactory


def atender_mesa_por_qr(mesa: Mesa, mesero, items: list[dict] | None = None) -> Orden:
    """Deja la mesa atendida por un mesero concreto: un primer pedido por QR
    (como los de antes, que esperaban confirmacion) que ese mesero confirma.
    Asi la orden queda a su nombre. Devuelve la orden abierta."""
    items = items or [
        {"producto": ProductoFactory(precio=Decimal("10.00")), "cantidad": 1},
    ]
    pedido = PedidoPorConfirmar.objects.create(
        mesa=mesa,
        items=[_item_a_json(item) for item in items],
    )
    return SesionMesaService.confirmar_pedido(pedido, mesero=mesero)
