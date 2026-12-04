import { NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  Component,
  type ElementRef,
  Injector,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideMinus,
  lucidePlus,
  lucideShoppingBag,
  lucideTrash2,
  lucideUndo2,
  lucideX,
} from '@ng-icons/lucide';
import { Carrito, type LineaCarrito } from './carrito';
import { Checkout } from './checkout';
import { soles } from './menu';
import { extrasDe } from './whatsapp';

@Component({
  selector: 'app-carrito-panel',
  imports: [NgOptimizedImage, NgIcon, Checkout],
  providers: [
    provideIcons({
      lucideMinus,
      lucidePlus,
      lucideShoppingBag,
      lucideTrash2,
      lucideUndo2,
      lucideX,
    }),
  ],
  template: `
    @if (carrito.cantidad() > 0) {
      <div
        class="barra-carrito pointer-events-none fixed inset-x-0 bottom-0 z-30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <button
          type="button"
          (click)="abrir()"
          class="pointer-events-auto mx-auto flex min-h-14 w-full max-w-lg items-center gap-3 rounded-full bg-brand-red px-3 pr-5 font-semibold text-white shadow-xl shadow-red-900/30 transition active:scale-[0.98]"
        >
          <!-- el @for recrea el número en cada cambio para que se vuelva a animar -->
          @for (n of [carrito.cantidad()]; track n) {
            <span class="grid size-9 place-items-center rounded-full bg-brand-yellow text-stone-900 animate-rebote">{{ n }}</span>
          }
          <span class="flex-1 text-left">Ver mi pedido</span>
          <span class="tabular-nums">{{ soles(carrito.total()) }}</span>
        </button>
      </div>
    }

    <dialog
      #dialog
      (click)="cerrarSiFondo($event)"
      (close)="vista.set('pedido'); respaldo.set(null)"
      aria-labelledby="carrito-titulo"
      class="hoja m-0 mt-auto max-h-[92dvh] w-full max-w-none rounded-t-3xl bg-white p-0 text-stone-900 sm:m-auto sm:max-w-lg sm:rounded-3xl"
    >
      <div class="flex h-[92dvh] max-h-[92dvh] flex-col sm:h-auto">
        <header class="flex items-center justify-between border-b border-stone-200 py-2 pr-2 pl-5">
          <h2 id="carrito-titulo" class="font-display text-2xl tracking-wide uppercase">
            {{ vista() === 'pedido' ? 'Mi pedido' : 'Finalizar pedido' }}
          </h2>
          <button
            type="button"
            (click)="dialog.close()"
            class="grid size-11 place-items-center rounded-full hover:bg-stone-100"
            aria-label="Cerrar"
          >
            <ng-icon name="lucideX" size="22" />
          </button>
        </header>

        @if (vista() === 'checkout') {
          <app-checkout (volver)="vista.set('pedido')" />
        } @else {
          <ul class="flex-1 divide-y divide-stone-100 overflow-y-auto px-5">
            @for (l of carrito.lineas(); track l.clave) {
              <li class="grid grid-cols-[4rem_1fr_auto] gap-x-3 gap-y-3 py-4">
                <img [ngSrc]="l.foto" width="64" height="64" alt="" class="row-span-2 size-16 rounded-xl object-cover" />

                <div class="min-w-0">
                  <p class="font-semibold leading-tight">{{ l.nombre }}</p>
                  @if (extras(l); as e) {
                    <p class="mt-0.5 text-sm text-stone-600">{{ e }}</p>
                  }
                  @if (l.nota) {
                    <p class="mt-0.5 text-sm text-stone-500 italic">“{{ l.nota }}”</p>
                  }
                  <p class="mt-0.5 text-xs text-stone-500 tabular-nums">{{ soles(l.precioUnitario) }} c/u</p>
                </div>

                <span class="font-semibold tabular-nums">{{ soles(l.precioUnitario * l.cantidad) }}</span>

                <div class="col-span-2 flex items-center justify-between">
                  <div class="flex items-center rounded-full border border-stone-200">
                    <button
                      type="button"
                      class="grid size-11 place-items-center"
                      (click)="carrito.cambiarCantidad(l.clave, -1)"
                      [attr.aria-label]="'Quitar uno de ' + l.nombre"
                    >
                      <ng-icon name="lucideMinus" size="18" />
                    </button>
                    <span class="w-7 text-center font-semibold tabular-nums">{{ l.cantidad }}</span>
                    <button
                      type="button"
                      class="grid size-11 place-items-center"
                      (click)="carrito.cambiarCantidad(l.clave, 1)"
                      [attr.aria-label]="'Agregar uno de ' + l.nombre"
                    >
                      <ng-icon name="lucidePlus" size="18" />
                    </button>
                  </div>
                  <button
                    type="button"
                    (click)="carrito.eliminar(l.clave)"
                    class="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-stone-600 hover:bg-red-50 hover:text-brand-red"
                  >
                    <ng-icon name="lucideTrash2" size="16" /> Eliminar
                  </button>
                </div>
              </li>
            } @empty {
              <li class="flex flex-col items-center gap-3 py-16 text-stone-500">
                <ng-icon name="lucideShoppingBag" size="44" />
                <p role="status">{{ respaldo() ? 'Vaciaste tu pedido' : 'Tu pedido está vacío' }}</p>
                @if (respaldo()) {
                  <button
                    #deshacer
                    type="button"
                    (click)="restaurar()"
                    class="flex min-h-12 items-center gap-2 rounded-full bg-stone-900 px-5 font-semibold text-white animate-aparecer"
                  >
                    <ng-icon name="lucideUndo2" size="18" /> Deshacer
                  </button>
                }
                <button type="button" (click)="dialog.close()" class="min-h-11 rounded-full px-4 font-semibold text-brand-red hover:bg-red-50">
                  Ver la carta
                </button>
              </li>
            }
          </ul>

          @if (carrito.cantidad() > 0) {
            <footer class="space-y-3 border-t border-stone-200 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div class="flex items-baseline justify-between">
                <span class="text-lg font-semibold">Subtotal</span>
                <span class="text-xl font-bold tabular-nums">{{ soles(carrito.total()) }}</span>
              </div>
              <p class="text-sm text-stone-500">El costo de delivery se coordina por WhatsApp.</p>
              <button
                type="button"
                (click)="vista.set('checkout')"
                class="min-h-12 w-full rounded-full bg-brand-red font-semibold text-white transition active:scale-[0.98]"
              >
                Continuar
              </button>
              <button
                type="button"
                (click)="vaciar()"
                class="min-h-11 w-full rounded-full text-sm font-medium text-stone-500 hover:bg-stone-100"
              >
                Vaciar pedido
              </button>
            </footer>
          }
        }
      </div>
    </dialog>
  `,
})
export class CarritoPanel {
  protected readonly carrito = inject(Carrito);
  protected readonly soles = soles;
  protected readonly extras = extrasDe;
  protected readonly vista = signal<'pedido' | 'checkout'>('pedido');
  /** Lo vaciado se puede recuperar mientras el panel siga abierto. */
  protected readonly respaldo = signal<LineaCarrito[] | null>(null);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly botonDeshacer = viewChild<ElementRef<HTMLButtonElement>>('deshacer');
  private readonly injector = inject(Injector);

  protected abrir() {
    this.dialog().nativeElement.showModal();
  }

  /** Un toque por error no debe borrar todo el pedido: en vez de preguntar, se puede deshacer. */
  protected vaciar() {
    this.respaldo.set(this.carrito.lineas());
    this.carrito.vaciar();
    // el botón "Vaciar" desaparece; el foco pasa a "Deshacer" para no perderse
    afterNextRender(() => this.botonDeshacer()?.nativeElement.focus(), { injector: this.injector });
  }

  protected restaurar() {
    this.carrito.lineas.set(this.respaldo() ?? []);
    this.respaldo.set(null);
  }

  protected cerrarSiFondo(e: MouseEvent) {
    if (e.target === this.dialog().nativeElement) this.dialog().nativeElement.close();
  }
}
