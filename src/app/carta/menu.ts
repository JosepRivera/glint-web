// shortcut: datos fijos en el front para la demo; pasan a la API (NestJS + Prisma) en la fase 2.
// Precios marcados con `provisional: true` no son reales: ver docs/datos-provisionales.md.

export interface Variante {
  nombre: string;
  precio: number;
  icono?: string;
}

export interface Opcion {
  nombre: string;
  precio: number;
  icono: string;
}

export interface GrupoOpciones {
  id: string;
  nombre: string;
  obligatorio: boolean;
  multiple: boolean;
  opciones: Opcion[];
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion?: string;
  foto: string;
  /** Una sola variante = precio fijo. Varias = el cliente elige tamaño. */
  variantes: Variante[];
  grupos: string[];
  agotado?: boolean;
  provisional?: boolean;
}

export interface Categoria {
  id: string;
  nombre: string;
  icono: string;
  productos: Producto[];
}

export const NEGOCIO = {
  nombre: 'Fast Food Adrian',
  desde: 2018,
  lema: 'Hamburguesas a la parrilla, shawarmas y pizzas',
  whatsapp: '51925105707',
  // provisional: se asume que Yape y Plin usan el mismo número que WhatsApp
  yapePlin: '925 105 707',
  // provisional: falta que el papá confirme el nombre del titular
  titular: 'Alexander',
};

export const GRUPOS: Record<string, GrupoOpciones> = {
  papas: {
    id: 'papas',
    nombre: 'Papas',
    obligatorio: true,
    multiple: false,
    opciones: [
      { nombre: 'Fritas', precio: 0, icono: '🍟' },
      { nombre: 'Al hilo', precio: 0, icono: '🥔' },
    ],
  },
  adicionales: {
    id: 'adicionales',
    nombre: 'Adicionales',
    obligatorio: false,
    multiple: true,
    opciones: [
      { nombre: 'Huevo frito', precio: 2, icono: '🍳' },
      { nombre: 'Plátano frito', precio: 3, icono: '🍌' },
      { nombre: 'Queso', precio: 2, icono: '🧀' },
      { nombre: 'Jamón inglés', precio: 2, icono: '🍖' },
      { nombre: 'Tocino', precio: 4, icono: '🥓' },
    ],
  },
};

/** Cada producto tiene su propia foto: public/img/productos/<id>.webp */
const foto = (id: string) => `img/productos/${id}.webp`;

const unico = (precio: number): Variante[] => [{ nombre: 'Único', precio }];

const burger = (
  id: string,
  nombre: string,
  descripcion: string,
  precio: number,
  provisional = false,
): Producto => ({
  id,
  nombre,
  descripcion,
  foto: foto(id),
  variantes: unico(precio),
  grupos: ['papas', 'adicionales'],
  provisional,
});

const shawarma = (
  id: string,
  nombre: string,
  descripcion: string,
  precio: number,
  provisional = false,
): Producto => ({
  id,
  nombre,
  descripcion,
  foto: foto(id),
  variantes: unico(precio),
  grupos: ['adicionales'],
  provisional,
});

// provisional: precios de pizza iguales para todos los sabores
const tamanosPizza: Variante[] = [
  { nombre: 'Personal', precio: 15, icono: '🍕' },
  { nombre: 'Bipersonal', precio: 25, icono: '🍕' },
  { nombre: 'Familiar', precio: 40, icono: '🍕' },
  { nombre: 'Super gigante', precio: 55, icono: '🍕' },
];

const pizza = (id: string, nombre: string, descripcion: string): Producto => ({
  id,
  nombre,
  descripcion,
  foto: foto(id),
  variantes: tamanosPizza,
  grupos: [],
  provisional: true,
});

const simple = (id: string, nombre: string, precio: number): Producto => ({
  id,
  nombre,
  foto: foto(id),
  variantes: unico(precio),
  grupos: [],
  provisional: true,
});

const jarraVaso = (id: string, nombre: string): Producto => ({
  id,
  nombre,
  foto: foto(id),
  variantes: [
    { nombre: 'Vaso', precio: 4, icono: '🥤' },
    { nombre: 'Jarra', precio: 12, icono: '🥤' },
  ],
  grupos: [],
  provisional: true,
});

export const CATEGORIAS: Categoria[] = [
  {
    id: 'hamburguesas',
    nombre: 'Hamburguesas',
    icono: 'lucideHamburger',
    productos: [
      burger(
        'whopper',
        'Burger Whopper',
        'Carne, queso, jamón, huevo, tocino, ensalada y cremas',
        14,
      ),
      burger(
        'pechuga',
        'Burger con filete de pechuga',
        'Filete de pechuga de pollo, ensalada y cremas',
        10,
      ),
      burger('a-lo-pobre', 'Burger a lo pobre', 'Carne, huevo, plátano, ensalada y cremas', 11),
      burger(
        'pechuga-a-lo-pobre',
        'Pechuga a lo pobre',
        'Pechuga de pollo, huevo, plátano, ensalada y cremas',
        13,
      ),
      burger(
        'americana',
        'Burger Americana',
        'Carne, queso, durazno, tocino, ensalada y cremas',
        13,
      ),
      burger('royal', 'Burger Royal', 'Carne, queso, huevo, jamón, ensalada y cremas', 12),
      burger('hawaiana', 'Burger Hawaiana', 'Carne, jamón, queso, piña, ensalada y cremas', 13),
      burger('con-queso', 'Burger con queso', 'Carne, queso, ensalada y cremas', 10),
      burger(
        'doble-carne-doble-queso',
        'Burger doble carne doble queso',
        'Doble carne, doble queso, ensalada y cremas',
        16,
      ),
      burger('crispi', 'Burger Crispi', 'Pechuga broaster, ensalada y cremas', 14),
      burger(
        'charapa',
        'Burger a la Charapa',
        'Cecina, chorizo regional, ensalada y cremas',
        15,
        true,
      ),
      burger('clasica-carne', 'Burger clásica de carne', 'Carne, ensalada y cremas', 7),
      burger('clasica-pollo', 'Burger clásica de pollo', 'Pollo, ensalada y cremas', 7),
      burger('parrillera', 'Burger Parrillera', 'Carne, chorizo, ensalada y cremas', 12),
      burger(
        'doble-queso',
        'Burger doble queso cheddar',
        'Carne, doble queso cheddar, ensalada y cremas',
        11,
      ),
      burger('doble-carne', 'Burger doble carne', 'Doble carne, ensalada y cremas', 12),
      burger('choripan', 'Choripán', 'Salchicha especial, ensalada y cremas', 7),
    ],
  },
  {
    id: 'shawarma',
    nombre: 'Shawarma',
    icono: 'lucideSandwich',
    productos: [
      shawarma(
        'shawarma-regional',
        'Shawarma regional',
        'Cecina, queso, papas al hilo, ensalada y cremas',
        20,
      ),
      shawarma(
        'shawarma-pollo',
        'Shawarma de pollo',
        'Pollo, queso, papas al hilo, ensalada y cremas',
        15,
        true,
      ),
      shawarma(
        'shawarma-mixto',
        'Shawarma mixto',
        'Pollo y carne, queso, papas al hilo, ensalada y cremas',
        16,
        true,
      ),
      shawarma(
        'shawarma-especial',
        'Shawarma especial',
        'Jamón, tocino, pollo, queso, papas al hilo, ensalada y cremas',
        20,
      ),
      shawarma(
        'shawarma-carne',
        'Shawarma de carne',
        'Carne, queso, papas al hilo, ensalada y cremas',
        18,
        true,
      ),
    ],
  },
  {
    id: 'pizza',
    nombre: 'Pizzas',
    icono: 'lucidePizza',
    productos: [
      pizza('pizza-americana', 'Americana', 'Salsa pomarola, queso, jamón y peperoni'),
      pizza('pizza-hawaiana', 'Hawaiana', 'Salsa pomarola, piña, queso y jamón'),
      pizza('pizza-charapa', 'Charapa', 'Salsa pomarola, queso, cecina y plátano'),
      pizza(
        'pizza-vegetariana',
        'Vegetariana',
        'Salsa pomarola, pimiento, champiñones, brócoli y aceituna negra',
      ),
      pizza('pizza-bolonesa', 'Boloñesa', 'Salsa pomarola, queso, carne y jamón'),
      pizza(
        'pizza-napolitana',
        'La Napolitana',
        'Salsa pomarola, tomate en rodajas, queso y jamón',
      ),
      pizza('pizza-pollo', 'De pollo en salsa blanca', 'Salsa blanca, pollo, queso y jamón'),
      pizza('pizza-tropical', 'Tropical', 'Salsa pomarola, queso, piña, durazno y jamón'),
      pizza(
        'pizza-carbonara',
        'A la Carbonara',
        'Salsa blanca, queso, tocino, champiñones y cebolla',
      ),
      pizza('pizza-carnivora', 'La Carnívora', 'Salsa pomarola, queso, jamón, carne y cebolla'),
    ],
  },
  {
    id: 'cremoladas',
    nombre: 'Cremoladas',
    icono: 'lucideIceCreamCone',
    productos: [
      simple('cremolada-fresa', 'Cremolada de fresa', 5),
      simple('cremolada-maracuya', 'Cremolada de maracuyá', 5),
      simple('cremolada-mango', 'Cremolada de mango', 5),
    ],
  },
  {
    id: 'gaseosas',
    nombre: 'Gaseosas y agua',
    icono: 'lucideCupSoda',
    // Solo descartables (las de vidrio son para el local). Fanta y Sprite se venden en 500 ml.
    productos: [
      simple('coca-cola', 'Coca-Cola 600 ml', 3.5),
      simple('inca-kola', 'Inca Kola 600 ml', 3.5),
      simple('fanta', 'Fanta 500 ml', 3.5),
      simple('sprite', 'Sprite 500 ml', 3.5),
      simple('agua-san-luis', 'Agua San Luis sin gas', 2),
    ],
  },
  {
    id: 'bebidas',
    nombre: 'Bebidas',
    icono: 'lucideGlassWater',
    productos: [
      jarraVaso('chicha-morada', 'Chicha morada'),
      jarraVaso('maracuya', 'Maracuyá'),
      {
        id: 'limonada-frozen',
        nombre: 'Limonada frozen',
        foto: foto('limonada-frozen'),
        variantes: [{ nombre: 'Jarra', precio: 15, icono: '🥤' }],
        grupos: [],
        provisional: true,
      },
      simple('refresco-manzana', 'Refresco de manzana', 3),
    ],
  },
  {
    id: 'jugos',
    nombre: 'Jugos',
    icono: 'lucideCitrus',
    productos: [
      simple('jugo-papaya', 'Jugo de papaya', 7),
      simple('jugo-papaya-pina', 'Jugo de papaya con piña', 7),
      simple('jugo-pina', 'Jugo de piña', 7),
      simple('jugo-fresa', 'Jugo de fresa', 7),
      simple('jugo-fresa-leche', 'Jugo de fresa con leche', 8),
      simple('jugo-mango', 'Jugo de mango', 7),
      simple('jugo-mango-leche', 'Jugo de mango con leche', 8),
      simple('jugo-lucuma', 'Jugo de lúcuma', 7),
      simple('jugo-lucuma-leche', 'Jugo de lúcuma con leche', 8),
      simple('jugo-papaya-leche', 'Jugo de papaya con leche', 8),
      simple('platano-leche', 'Plátano con leche', 7),
    ],
  },
];

export const soles = (n: number) => `S/ ${n.toFixed(2)}`;
