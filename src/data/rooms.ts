export interface RoomOption {
  id: string;
  name: string;
  tag: string;
  accentColor: string;
  pricePerNight: number;
  size: string;
  maxGuests: number;
  view: string;
  bed: string;
  description: string;
  amenities: string[];
  highlight: string;
}

export const ROOM_OPTIONS: RoomOption[] = [
  {
    id: 'cordillera',
    name: 'Habitación Cordillera',
    tag: 'Estándar',
    accentColor: '#38bdf8',
    pricePerNight: 145,
    size: '34 m²',
    maxGuests: 2,
    view: 'Vista a las montañas',
    bed: '1 Cama Queen',
    description:
      'Diseño cálido en madera patagónica y piedra natural con ventanal hacia los picos cordilleranos y desayuno artesanal incluido.',
    amenities: ['Desayuno incluido', 'Wi-Fi fibra', 'Calefacción losa radiante', 'Cafetera espresso'],
    highlight: 'Ideal para escapada de fin de semana',
  },
  {
    id: 'suite-lago',
    name: 'Suite Vista al Lago',
    tag: 'Más elegida',
    accentColor: '#f97316',
    pricePerNight: 230,
    size: '52 m²',
    maxGuests: 3,
    view: 'Balcón panorámico al lago',
    bed: '1 Cama King + Living',
    description:
      'Balcón privado sobre Lago Escondido, bañera con vista panorámica, acceso libre al spa y paseo en bote desde el muelle.',
    amenities: ['Balcón sobre el lago', 'Acceso al Spa', 'Desayuno gourmet', 'Paseo en bote'],
    highlight: 'La favorita por sus atardeceres',
  },
  {
    id: 'cabana-premium',
    name: 'Cabaña Mirador Premium',
    tag: 'Exclusiva',
    accentColor: '#22c55e',
    pricePerNight: 360,
    size: '84 m²',
    maxGuests: 4,
    view: 'Vista 360° Lago & Cordillera',
    bed: '2 Habitaciones King',
    description:
      'Experiencia boutique privada con hogar a leña, jacuzzi exterior climatizado, deck propio y cena de bienvenida con vinos regionales.',
    amenities: ['Jacuzzi exterior', 'Hogar a leña', 'Cena de bienvenida', 'Late check-out'],
    highlight: 'Máxima privacidad frente al agua',
  },
];

export const RECEPTIONIST_DIALOGUE = {
  greeting:
    '¡Hola! Bienvenido a Hotel Lago Mirador. Qué lindo viaje por la ruta costera, ¿verdad? ¿En qué te puedo ayudar hoy?',
  aboutHotel:
    'Nuestro hotel está ubicado sobre la terraza norte de Lago Escondido. Todas las estadías incluyen desayuno patagónico, estacionamiento frente al lobby y acceso al muelle privado.',
  showRooms:
    '¡Con gusto! Hoy tenemos disponibilidad en nuestras tres categorías principales. Elegí la que más te guste y ajustá noches y huéspedes:',
  farewell:
    '¡Excelente elección! Ya estamos preparando tu llave. Acompañame hacia la puerta principal para completar el registro y finalizar tu reserva.',
};
