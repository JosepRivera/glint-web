import { computed, effect, Service, signal } from '@angular/core';

export interface LineaCarrito {
  /** Mismo producto con distintas opciones = líneas distintas. */
  clave: string;
  productoId: string;
  nombre: string;
  foto: string;
  variante: string | null;
  opciones: string[];
  nota: string;
  precioUnitario: number;
  cantidad: number;
}

const STORAGE_KEY = 'adrian.carrito';

@Service()
export class Carrito {
  readonly lineas = signal<LineaCarrito[]>(leer());
  readonly cantidad = computed(() => this.lineas().reduce((n, l) => n + l.cantidad, 0));
  readonly total = computed(() =>
    this.lineas().reduce((t, l) => t + l.precioUnitario * l.cantidad, 0),
  );

  constructor() {
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this.lineas())));
  }

  agregar(linea: Omit<LineaCarrito, 'clave'>) {
    const clave = [linea.productoId, linea.variante, ...linea.opciones, linea.nota].join('|');
    this.lineas.update((ls) => {
      const existe = ls.find((l) => l.clave === clave);
      return existe
        ? ls.map((l) => (l.clave === clave ? { ...l, cantidad: l.cantidad + linea.cantidad } : l))
        : [...ls, { ...linea, clave }];
    });
  }

  cambiarCantidad(clave: string, delta: number) {
    this.lineas.update((ls) =>
      ls
        .map((l) => (l.clave === clave ? { ...l, cantidad: l.cantidad + delta } : l))
        .filter((l) => l.cantidad > 0),
    );
  }

  eliminar(clave: string) {
    this.lineas.update((ls) => ls.filter((l) => l.clave !== clave));
  }

  vaciar() {
    this.lineas.set([]);
  }
}

function leer(): LineaCarrito[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(datos)) return [];
    // los pedidos guardados antes del cambio a WebP apuntan a fotos .jpg que ya no existen
    return (datos as LineaCarrito[]).map((l) => ({
      ...l,
      foto: l.foto.replace(/\.jpg$/, '.webp'),
    }));
  } catch {
    return [];
  }
}
