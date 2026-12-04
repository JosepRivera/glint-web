import type { LineaCarrito } from './carrito';
import { soles } from './menu';

export type MetodoPago = 'yape' | 'plin' | 'efectivo';

export interface DatosPedido {
  nombre: string;
  celular: string;
  entrega: 'delivery' | 'recojo';
  direccion: string;
  tieneMzLote: boolean;
  mz: string;
  lote: string;
  referencia: string;
  pago: MetodoPago | '';
  pagaCon: string;
}

export const NOMBRE_PAGO: Record<MetodoPago, string> = {
  yape: 'Yape',
  plin: 'Plin',
  efectivo: 'Efectivo contra entrega',
};

// shortcut: número aleatorio en el navegador; el backend lo generará correlativo en la fase 2.
export const nuevoNumeroPedido = () => `ADR-${Math.floor(1000 + Math.random() * 9000)}`;

export function mensajePedido(
  negocio: string,
  numero: string,
  d: DatosPedido,
  lineas: LineaCarrito[],
  total: number,
): string {
  const direccion = [
    d.direccion.trim(),
    d.tieneMzLote ? `Mz ${d.mz.trim()} Lt ${d.lote.trim()}` : '',
    d.referencia.trim() ? `Ref: ${d.referencia.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' — ');

  const pago =
    d.pago === 'efectivo'
      ? `${NOMBRE_PAGO.efectivo}${d.pagaCon.trim() ? ` (paga con S/ ${d.pagaCon.trim()})` : ''}`
      : `${NOMBRE_PAGO[d.pago as MetodoPago]} (adjunto la captura)`;

  const detalle = lineas.map((l) => {
    const extras = extrasDe(l);
    const linea = `• ${l.cantidad} × ${l.nombre}${extras ? ` (${extras})` : ''} — ${soles(l.precioUnitario * l.cantidad)}`;
    return l.nota ? `${linea}\n   Nota: ${l.nota}` : linea;
  });

  return [
    `🍔 *Nuevo pedido — ${negocio}*`,
    `N°: ${numero}`,
    '',
    `👤 Cliente: ${d.nombre.trim()}`,
    `📱 Celular: ${d.celular}`,
    d.entrega === 'delivery' ? '🛵 Entrega: Delivery' : '🏪 Entrega: Recojo en el local',
    ...(d.entrega === 'delivery' ? [`📍 Dirección: ${direccion}`] : []),
    `💳 Pago: ${pago}`,
    '',
    '🧾 *Detalle:*',
    ...detalle,
    '',
    `*Subtotal: ${soles(total)}*`,
    ...(d.entrega === 'delivery' ? ['Delivery: por coordinar'] : []),
  ].join('\n');
}

/** "Familiar, Al hilo, Tocino": tamaño y opciones elegidas en una línea. */
export const extrasDe = (l: LineaCarrito) => [l.variante, ...l.opciones].filter(Boolean).join(', ');

// No wa.me: su redirección cambia los emojis por "�" (probado con curl, 2026-12-04).
export const enlaceWhatsApp = (numero: string, texto: string) =>
  `https://api.whatsapp.com/send?phone=${numero}&text=${encodeURIComponent(texto)}`;
