import { NgOptimizedImage } from '@angular/common';
import { Component, computed, effect, inject, output, signal } from '@angular/core';
import { FormField, form, pattern, required } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideBike,
  lucideCheck,
  lucideCopy,
  lucideHandCoins,
  lucideStore,
} from '@ng-icons/lucide';
import { simpleWhatsapp } from '@ng-icons/simple-icons';
import { Carrito } from './carrito';
import { NEGOCIO, soles } from './menu';
import {
  type DatosPedido,
  enlaceWhatsApp,
  extrasDe,
  type MetodoPago,
  mensajePedido,
  NOMBRE_PAGO,
  nuevoNumeroPedido,
} from './whatsapp';

const CLIENTE_KEY = 'adrian.cliente';
const PASOS = ['Datos', 'Entrega', 'Pago', 'Resumen'] as const;

const vacio: DatosPedido = {
  nombre: '',
  celular: '',
  entrega: 'delivery',
  direccion: '',
  tieneMzLote: false,
  mz: '',
  lote: '',
  referencia: '',
  pago: '',
  pagaCon: '',
};

@Component({
  selector: 'app-checkout',
  imports: [FormField, NgIcon, NgOptimizedImage],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideBike,
      lucideCheck,
      lucideCopy,
      lucideHandCoins,
      lucideStore,
      simpleWhatsapp,
    }),
  ],
  templateUrl: './checkout.html',
  host: { class: 'flex min-h-0 flex-1 flex-col' },
})
export class Checkout {
  protected readonly carrito = inject(Carrito);
  readonly volver = output();

  protected readonly soles = soles;
  protected readonly extrasDe = extrasDe;
  protected readonly negocio = NEGOCIO;
  protected readonly pasos = PASOS;
  protected readonly nombrePago = NOMBRE_PAGO;
  protected readonly paso = signal(0);
  protected readonly intentoAvanzar = signal(false);
  protected readonly copiado = signal(false);
  protected readonly enviado = signal<{ numero: string; url: string } | null>(null);

  protected readonly metodos: { id: MetodoPago; detalle: string }[] = [
    { id: 'yape', detalle: 'Paga y envía la captura' },
    { id: 'plin', detalle: 'Paga y envía la captura' },
    { id: 'efectivo', detalle: 'Pagas al recibir' },
  ];

  private readonly modelo = signal<DatosPedido>({ ...vacio, ...clienteGuardado() });

  protected readonly f = form(this.modelo, (p) => {
    required(p.nombre, { message: 'Escribe tu nombre' });
    required(p.celular, { message: 'Escribe tu celular' });
    pattern(p.celular, /^9\d{8}$/, { message: 'Debe tener 9 dígitos y empezar con 9' });
    required(p.direccion, {
      message: 'Escribe tu dirección',
      when: (ctx) => ctx.valueOf(p.entrega) === 'delivery',
    });
    required(p.mz, {
      message: 'Falta la manzana',
      when: (ctx) => ctx.valueOf(p.entrega) === 'delivery' && ctx.valueOf(p.tieneMzLote),
    });
    required(p.lote, {
      message: 'Falta el lote',
      when: (ctx) => ctx.valueOf(p.entrega) === 'delivery' && ctx.valueOf(p.tieneMzLote),
    });
    required(p.pago, { message: 'Elige cómo vas a pagar' });
  });

  /** Campos que se validan en cada paso. */
  private readonly camposPorPaso = computed(() => [
    [this.f.nombre, this.f.celular],
    [this.f.direccion, this.f.mz, this.f.lote],
    [this.f.pago],
    [],
  ]);

  protected readonly pasoValido = computed(() =>
    this.camposPorPaso()[this.paso()].every((c) => c().valid()),
  );

  protected readonly datos = this.modelo.asReadonly();

  constructor() {
    // Recuerda los datos del cliente para su próximo pedido (solo en su celular).
    effect(() => {
      const { pago, pagaCon, ...cliente } = this.modelo();
      localStorage.setItem(CLIENTE_KEY, JSON.stringify(cliente));
    });
  }

  protected mostrarError(campo: () => { invalid(): boolean; touched(): boolean }) {
    return campo().invalid() && (campo().touched() || this.intentoAvanzar());
  }

  protected anterior() {
    this.intentoAvanzar.set(false);
    if (this.paso() === 0) this.volver.emit();
    else this.paso.update((p) => p - 1);
  }

  protected siguiente() {
    if (!this.pasoValido()) {
      this.intentoAvanzar.set(true);
      return;
    }
    this.intentoAvanzar.set(false);
    this.paso.update((p) => p + 1);
  }

  protected async copiarNumero() {
    await navigator.clipboard.writeText(NEGOCIO.yapePlin.replaceAll(' ', ''));
    this.copiado.set(true);
    setTimeout(() => this.copiado.set(false), 2000);
  }

  protected enviar() {
    const numero = nuevoNumeroPedido();
    const texto = mensajePedido(
      NEGOCIO.nombre,
      numero,
      this.modelo(),
      this.carrito.lineas(),
      this.carrito.total(),
    );
    const url = enlaceWhatsApp(NEGOCIO.whatsapp, texto);
    window.open(url, '_blank', 'noopener');
    this.enviado.set({ numero, url });
    this.carrito.vaciar();
  }
}

function clienteGuardado(): Partial<DatosPedido> {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLIENTE_KEY) ?? '{}');
    return datos && typeof datos === 'object' ? (datos as Partial<DatosPedido>) : {};
  } catch {
    return {};
  }
}
