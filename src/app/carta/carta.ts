import { NgOptimizedImage } from '@angular/common';
import { Component, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBike,
  lucideCitrus,
  lucideCupSoda,
  lucideGlassWater,
  lucideHamburger,
  lucideIceCreamCone,
  lucidePizza,
  lucidePlus,
  lucideSandwich,
  lucideStore,
  lucideWallet,
} from '@ng-icons/lucide';
import { simpleWhatsapp } from '@ng-icons/simple-icons';
import { CarritoPanel } from './carrito-panel';
import { CATEGORIAS, NEGOCIO, type Producto, soles } from './menu';
import { ProductoDetalle } from './producto-detalle';

@Component({
  selector: 'app-carta',
  imports: [NgOptimizedImage, NgIcon, ProductoDetalle, CarritoPanel],
  providers: [
    provideIcons({
      lucideBike,
      lucideCitrus,
      lucideCupSoda,
      lucideGlassWater,
      lucideHamburger,
      lucideIceCreamCone,
      lucidePizza,
      lucidePlus,
      lucideSandwich,
      lucideStore,
      lucideWallet,
      simpleWhatsapp,
    }),
  ],
  templateUrl: './carta.html',
  host: { '(window:scroll)': 'alScrollear()' },
})
export class Carta {
  protected readonly negocio = NEGOCIO;
  protected readonly categorias = CATEGORIAS;
  protected readonly soles = soles;
  protected readonly activa = signal(CATEGORIAS[0].id);
  protected readonly seleccionado = signal<Producto | null>(null);
  protected readonly whatsappUrl = `https://wa.me/${NEGOCIO.whatsapp}`;

  protected precioDesde(p: Producto) {
    return soles(Math.min(...p.variantes.map((v) => v.precio)));
  }

  /** Mientras dura el scroll suave al tocar un chip, el scroll no cambia la categoría activa. */
  private navegando = false;

  protected irA(id: string) {
    this.navegando = true;
    this.marcar(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    addEventListener('scrollend', () => (this.navegando = false), { once: true });
  }

  /** Activa la última categoría cuyo título ya pasó debajo de la barra fija. */
  protected alScrollear() {
    if (this.navegando) return;
    let actual = CATEGORIAS[0].id;
    for (const c of CATEGORIAS) {
      const top = document.getElementById(c.id)?.getBoundingClientRect().top ?? Infinity;
      if (top <= 140) actual = c.id;
    }
    if (actual !== this.activa()) this.marcar(actual);
  }

  private marcar(id: string) {
    this.activa.set(id);
    document
      .getElementById(`chip-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }
}
