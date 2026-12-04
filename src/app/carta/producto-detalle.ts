import { NgOptimizedImage } from '@angular/common';
import {
  Component,
  computed,
  type ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideMinus, lucidePlus, lucideX } from '@ng-icons/lucide';
import { Carrito } from './carrito';
import { GRUPOS, type GrupoOpciones, type Producto, soles } from './menu';

@Component({
  selector: 'app-producto-detalle',
  imports: [NgOptimizedImage, NgIcon],
  providers: [provideIcons({ lucideCircleCheck, lucideMinus, lucidePlus, lucideX })],
  template: `
    <dialog
      #dialog
      (close)="cerrado.emit()"
      (click)="cerrarSiFondo($event)"
      aria-labelledby="detalle-titulo"
      class="hoja m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-white p-0 text-stone-900 sm:m-auto sm:max-w-lg sm:rounded-3xl"
    >
      @if (producto(); as p) {
        <div class="flex max-h-[92dvh] flex-col">
          <div #scroll class="overflow-y-auto">
            <!-- barra fija: la X se queda visible al bajar -->
            <div class="pointer-events-none sticky top-0 z-10 -mb-[68px] flex justify-end p-3">
              <button
                type="button"
                (click)="dialog.close()"
                class="pointer-events-auto grid size-11 place-items-center rounded-full bg-white/95 text-stone-900 shadow-md backdrop-blur"
                aria-label="Cerrar"
              >
                <ng-icon name="lucideX" size="22" />
              </button>
            </div>

            <div class="relative aspect-[4/3] w-full bg-stone-200">
              <img [ngSrc]="p.foto" fill [alt]="p.nombre" class="object-cover" />
            </div>

            <div class="space-y-6 p-5">
              <div>
                <h2 id="detalle-titulo" class="font-display text-3xl leading-none tracking-wide uppercase">
                  {{ p.nombre }}
                </h2>
                @if (p.descripcion) {
                  <p class="mt-2 text-stone-600">{{ p.descripcion }}</p>
                }
              </div>

              @if (p.variantes.length > 1) {
                <fieldset data-grupo [attr.data-invalido]="intento() && variante() === null ? '' : null" class="grupo">
                  <legend class="float-left mb-3 flex w-full items-center gap-2 font-semibold">
                    Elige el tamaño
                    @if (variante() !== null) {
                      <ng-icon name="lucideCircleCheck" size="18" class="text-green-600 animate-aparecer" />
                    }
                  </legend>
                  <div class="clear-both grid grid-cols-2 gap-2">
                    @for (v of p.variantes; track v.nombre; let i = $index) {
                      <label class="ficha">
                        <input type="radio" name="variante" [checked]="variante() === i" (change)="variante.set(i)" class="sr-only" />
                        <span class="grid h-10 place-items-center" aria-hidden="true">
                          <span [style.font-size.px]="tamanoIcono(i, p.variantes.length)">{{ v.icono ?? '🍽️' }}</span>
                        </span>
                        <span class="font-semibold">{{ v.nombre }}</span>
                        <span class="text-sm text-stone-600 tabular-nums">{{ soles(v.precio) }}</span>
                      </label>
                    }
                  </div>
                  @if (intento() && variante() === null) {
                    <p role="alert" class="mt-2 text-sm font-medium text-brand-red animate-aparecer">Elige un tamaño para continuar</p>
                  }
                </fieldset>
              }

              @for (g of grupos(); track g.id) {
                <fieldset data-grupo [attr.data-invalido]="faltaGrupo(g) ? '' : null" class="grupo">
                  <legend class="float-left mb-3 flex w-full items-center gap-2 font-semibold">
                    {{ g.nombre }}
                    @if (g.obligatorio && (elegidas()[g.id]?.length ?? 0) > 0) {
                      <ng-icon name="lucideCircleCheck" size="18" class="text-green-600 animate-aparecer" />
                    }
                    @if (g.multiple) {
                      <span class="text-sm font-normal text-stone-600">· elige los que quieras</span>
                    } @else if (g.obligatorio) {
                      <span class="text-sm font-normal text-stone-600">· elige uno</span>
                    }
                  </legend>
                  <div class="clear-both grid gap-2" [class]="g.opciones.length > 2 ? 'grid-cols-3' : 'grid-cols-2'">
                    @for (o of g.opciones; track o.nombre) {
                      <label class="ficha">
                        <input
                          [type]="g.multiple ? 'checkbox' : 'radio'"
                          [name]="g.id"
                          [checked]="elegidas()[g.id]?.includes(o.nombre)"
                          (change)="elegir(g.id, o.nombre, g.multiple)"
                          class="sr-only"
                        />
                        <span class="text-3xl leading-10" aria-hidden="true">{{ o.icono }}</span>
                        <span class="text-sm leading-tight font-semibold">{{ o.nombre }}</span>
                        @if (o.precio > 0) {
                          <span class="text-xs text-stone-600 tabular-nums">+ {{ soles(o.precio) }}</span>
                        }
                      </label>
                    }
                  </div>
                  @if (faltaGrupo(g)) {
                    <p role="alert" class="mt-2 text-sm font-medium text-brand-red animate-aparecer">Elige una opción para continuar</p>
                  }
                </fieldset>
              }

              <label class="block">
                <span class="mb-2 block font-semibold">¿Algo que debamos saber?</span>
                <textarea
                  rows="2"
                  maxlength="100"
                  placeholder="Ej: sin cremas, sin cebolla"
                  [value]="nota()"
                  (input)="nota.set($any($event.target).value)"
                  class="w-full rounded-xl border-2 border-stone-200 p-3 placeholder:text-stone-500 focus:border-brand-red focus:outline-none"
                ></textarea>
              </label>
            </div>
          </div>

          <div class="flex items-center gap-3 border-t border-stone-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div class="flex items-center rounded-full border-2 border-stone-200">
              <button type="button" class="grid size-11 place-items-center" (click)="cantidad.set(Math.max(1, cantidad() - 1))" aria-label="Quitar uno">
                <ng-icon name="lucideMinus" size="20" />
              </button>
              <span class="w-8 text-center text-lg font-semibold tabular-nums" aria-live="polite">{{ cantidad() }}</span>
              <button type="button" class="grid size-11 place-items-center" (click)="cantidad.set(cantidad() + 1)" aria-label="Agregar uno">
                <ng-icon name="lucidePlus" size="20" />
              </button>
            </div>
            <button
              type="button"
              (click)="agregar(p)"
              class="flex min-h-12 flex-1 items-center justify-between gap-2 rounded-full bg-brand-red px-5 font-semibold whitespace-nowrap text-white transition active:scale-[0.98]"
            >
              <span>Agregar</span>
              <span class="tabular-nums">{{ soles(total()) }}</span>
            </button>
          </div>
        </div>
      }
    </dialog>
  `,
})
export class ProductoDetalle {
  private readonly carrito = inject(Carrito);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly producto = input<Producto | null>(null);
  readonly cerrado = output();

  protected readonly soles = soles;
  protected readonly Math = Math;

  protected readonly variante = signal<number | null>(null);
  protected readonly elegidas = signal<Record<string, string[]>>({});
  protected readonly nota = signal('');
  protected readonly cantidad = signal(1);
  /** Se intentó agregar sin completar lo obligatorio: se muestran los avisos. */
  protected readonly intento = signal(false);
  private readonly scroll = viewChild<ElementRef<HTMLElement>>('scroll');

  protected readonly grupos = computed(() =>
    (this.producto()?.grupos ?? []).map((id) => GRUPOS[id]),
  );

  protected readonly precioUnitario = computed(() => {
    const p = this.producto();
    if (!p) return 0;
    const base = p.variantes[this.variante() ?? 0].precio;
    const extras = this.grupos()
      .flatMap((g) => g.opciones.filter((o) => this.elegidas()[g.id]?.includes(o.nombre)))
      .reduce((t, o) => t + o.precio, 0);
    return base + extras;
  });

  protected readonly total = computed(() => this.precioUnitario() * this.cantidad());

  protected readonly valido = computed(() => {
    const p = this.producto();
    if (!p) return false;
    const varianteOk = p.variantes.length === 1 || this.variante() !== null;
    const gruposOk = this.grupos().every(
      (g) => !g.obligatorio || (this.elegidas()[g.id]?.length ?? 0) > 0,
    );
    return varianteOk && gruposOk;
  });

  constructor() {
    effect(() => {
      const p = this.producto();
      const d = this.dialog().nativeElement;
      if (p) {
        this.variante.set(p.variantes.length === 1 ? 0 : null);
        this.elegidas.set({});
        this.nota.set('');
        this.cantidad.set(1);
        this.intento.set(false);
        if (!d.open) d.showModal();
      } else if (d.open) {
        d.close();
      }
    });
  }

  protected elegir(grupo: string, opcion: string, multiple: boolean) {
    this.elegidas.update((e) => {
      const actuales = e[grupo] ?? [];
      const nuevas = multiple
        ? actuales.includes(opcion)
          ? actuales.filter((o) => o !== opcion)
          : [...actuales, opcion]
        : [opcion];
      return { ...e, [grupo]: nuevas };
    });
  }

  /** Tamaño más grande = ícono más grande. */
  protected tamanoIcono(i: number, total: number) {
    return 20 + (16 * i) / Math.max(1, total - 1);
  }

  protected faltaGrupo(g: GrupoOpciones) {
    return this.intento() && g.obligatorio && (this.elegidas()[g.id]?.length ?? 0) === 0;
  }

  protected agregar(p: Producto) {
    if (!this.valido()) {
      this.intento.set(true);
      // lleva al primer grupo que falta completar
      setTimeout(() =>
        this.scroll()
          ?.nativeElement.querySelector('[data-invalido]')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      );
      return;
    }
    const v = p.variantes[this.variante() ?? 0];
    this.carrito.agregar({
      productoId: p.id,
      nombre: p.nombre,
      foto: p.foto,
      variante: p.variantes.length > 1 ? v.nombre : null,
      opciones: this.grupos().flatMap((g) => this.elegidas()[g.id] ?? []),
      nota: this.nota().trim(),
      precioUnitario: this.precioUnitario(),
      cantidad: this.cantidad(),
    });
    this.dialog().nativeElement.close();
  }

  protected cerrarSiFondo(e: MouseEvent) {
    // clic en el backdrop: el target es el propio <dialog>
    if (e.target === this.dialog().nativeElement) this.dialog().nativeElement.close();
  }
}
