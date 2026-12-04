import type { LineaCarrito } from './carrito';
import { type DatosPedido, enlaceWhatsApp, mensajePedido } from './whatsapp';

const datos: DatosPedido = {
  nombre: ' Carlos ',
  celular: '963555285',
  entrega: 'delivery',
  direccion: 'Av. Izaguirre 289',
  tieneMzLote: true,
  mz: 'B',
  lote: '4',
  referencia: 'frente al parque',
  pago: 'yape',
  pagaCon: '',
};

const linea: LineaCarrito = {
  clave: 'x',
  productoId: 'royal',
  nombre: 'Burger Royal',
  foto: '',
  variante: null,
  opciones: ['Al hilo', 'Tocino'],
  nota: 'sin cremas',
  precioUnitario: 16,
  cantidad: 2,
};

describe('mensajePedido', () => {
  it('arma el pedido de delivery con dirección, pago y detalle', () => {
    const m = mensajePedido('Fast Food Adrian', 'ADR-1234', datos, [linea], 32);
    expect(m).toContain('N°: ADR-1234');
    expect(m).toContain('👤 Cliente: Carlos');
    expect(m).toContain('📍 Dirección: Av. Izaguirre 289 — Mz B Lt 4 — Ref: frente al parque');
    expect(m).toContain('💳 Pago: Yape (adjunto la captura)');
    expect(m).toContain('• 2 × Burger Royal (Al hilo, Tocino) — S/ 32.00\n   Nota: sin cremas');
    expect(m).toContain('Delivery: por coordinar');
  });

  it('en recojo con efectivo no pide dirección y muestra el vuelto', () => {
    const m = mensajePedido(
      'X',
      'ADR-1',
      { ...datos, entrega: 'recojo', pago: 'efectivo', pagaCon: '50' },
      [linea],
      32,
    );
    expect(m).not.toContain('Dirección');
    expect(m).not.toContain('Delivery: por coordinar');
    expect(m).toContain('Efectivo contra entrega (paga con S/ 50)');
  });

  it('codifica el texto y los emojis en el enlace de WhatsApp', () => {
    expect(enlaceWhatsApp('51925105707', '🍔 a&b')).toBe(
      'https://api.whatsapp.com/send?phone=51925105707&text=%F0%9F%8D%94%20a%26b',
    );
  });
});
