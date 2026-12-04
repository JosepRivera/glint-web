import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Carrito } from './carta/carrito';

describe('App', () => {
  it('muestra el nombre del negocio', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const h1 = (fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(h1?.textContent).toContain('Fast Food Adrian');
  });
});

describe('Carrito', () => {
  const base = {
    productoId: 'royal',
    nombre: 'Burger Royal',
    foto: '',
    variante: null,
    nota: '',
    precioUnitario: 14,
  };

  beforeEach(() => localStorage.clear());

  it('junta el mismo producto con las mismas opciones y separa si cambian', () => {
    const carrito = TestBed.inject(Carrito);
    carrito.agregar({ ...base, opciones: ['Al hilo'], cantidad: 1 });
    carrito.agregar({ ...base, opciones: ['Al hilo'], cantidad: 2 });
    carrito.agregar({ ...base, opciones: ['Fritas'], cantidad: 1 });

    expect(carrito.lineas().length).toBe(2);
    expect(carrito.cantidad()).toBe(4);
    expect(carrito.total()).toBe(56);
  });

  it('elimina la línea cuando la cantidad llega a cero', () => {
    const carrito = TestBed.inject(Carrito);
    carrito.agregar({ ...base, opciones: [], cantidad: 1 });
    carrito.cambiarCantidad(carrito.lineas()[0].clave, -1);
    expect(carrito.lineas()).toEqual([]);
  });

  it('cambia a .webp las fotos de pedidos guardados antes del cambio', () => {
    localStorage.setItem(
      'adrian.carrito',
      JSON.stringify([
        { ...base, clave: 'royal', opciones: [], cantidad: 1, foto: 'img/productos/royal.jpg' },
      ]),
    );
    expect(TestBed.inject(Carrito).lineas()[0].foto).toBe('img/productos/royal.webp');
  });
});
