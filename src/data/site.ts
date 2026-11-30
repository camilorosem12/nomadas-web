// Todo el contenido editable del sitio vive acá.
// Fechas, sets, links y textos: cambiá los valores y el sitio se actualiza solo.

export const site = {
  name: 'Nómadas',
  tagline: 'Melodic techno — Peak time',
  base: 'Buenos Aires, AR',
  coords: '34°36′S 58°22′O',
  email: 'booking@nomadas.dj',
  description:
    'Nómadas es un dúo de DJs de Buenos Aires entre el melodic techno y el peak time. Del atardecer en una terraza a la madrugada en un club.',
};

export const nav = [
  { label: 'Tour', href: '#tour' },
  { label: 'Music', href: '#music' },
  { label: 'Live Sets', href: '#live-sets' },
  { label: 'Bio', href: '#bio' },
  { label: 'Contact', href: '#contact' },
];

// light: 'atardecer' | 'club' | 'madrugada' — define el color de la fila y la foto del hover
export type Light = 'atardecer' | 'club' | 'madrugada';

export const tour: {
  date: string;
  day: string;
  city: string;
  cityFull: string;
  venue: string;
  hours: string;
  light: Light;
  status: 'tickets' | 'sold-out';
  url?: string;
}[] = [
  { date: '06.12', day: 'Sáb', city: 'BA', cityFull: 'Buenos Aires', venue: 'Terraza — Palermo', hours: '18:00 → 00:00', light: 'atardecer', status: 'tickets', url: '#' },
  { date: '13.12', day: 'Sáb', city: 'ROS', cityFull: 'Rosario', venue: 'Club — Pichincha', hours: '02:00 → 06:00', light: 'club', status: 'tickets', url: '#' },
  { date: '20.12', day: 'Sáb', city: 'BA', cityFull: 'Buenos Aires', venue: 'Club — Constitución', hours: '03:00 → 07:00', light: 'madrugada', status: 'sold-out' },
  { date: '27.12', day: 'Sáb', city: 'MDQ', cityFull: 'Mar del Plata', venue: 'Parador — Playa Grande', hours: '19:00 → 01:00', light: 'atardecer', status: 'tickets', url: '#' },
  { date: '31.12', day: 'Mié', city: 'BA', cityFull: 'Buenos Aires', venue: 'Año nuevo — Locación secreta', hours: '01:00 → 08:00', light: 'madrugada', status: 'sold-out' },
  { date: '10.01', day: 'Sáb', city: 'PDE', cityFull: 'Punta del Este', venue: 'Club — La Barra', hours: '02:00 → 06:00', light: 'club', status: 'tickets', url: '#' },
];

export type Photo =
  | 'retrato-bn'
  | 'cabina-bn'
  | 'club'
  | 'madrugada'
  | 'terraza'
  | 'atardecer'
  | 'pantalla-roja'
  | 'pantalla-club'
  | 'club-azul';

export const tourYear = '2026 — 2027';

// Live sets: la vidriera. El primero es el destacado.
export const liveSets: {
  venue: string;
  place: string;
  date: string;
  length: string;
  light: Light;
  image: Photo;
  pos?: string; // encuadre de la foto (object-position)
  url: string;
}[] = [
  { venue: 'Open to close', place: 'Club — Buenos Aires', date: '05.07.2026', length: '6 h 10 min', light: 'madrugada', image: 'pantalla-roja', url: 'https://www.youtube.com/' },
  { venue: 'Sunset session', place: 'Terraza — Palermo', date: '22.03.2026', length: '3 h 05 min', light: 'atardecer', image: 'terraza', url: 'https://www.youtube.com/' },
  { venue: 'Peak time', place: 'Club — Rosario', date: '14.02.2026', length: '2 h 30 min', light: 'club', image: 'club-azul', pos: '66% 50%', url: 'https://www.youtube.com/' },
  { venue: 'B2B hasta el amanecer', place: 'Club — Córdoba', date: '30.11.2025', length: '4 h 40 min', light: 'club', image: 'pantalla-club', url: 'https://www.youtube.com/' },
];

// Music: temas de Nómadas. Suenan con el reproductor de SoundCloud, manejado desde la web.
// url: link del tema en SoundCloud (si es privado, con su código s-…), sin ?in= ni utm.
export const music: {
  n: string;
  title: string;
  credit: string;
  url: string;
}[] = [
  { n: '01', title: 'Time for Magic', credit: 'Nómadas', url: 'https://soundcloud.com/nomadasofc/nomadas-time-for-magic/s-dD42nvNW957' },
  { n: '02', title: 'Let It Roll', credit: 'Nómadas', url: 'https://soundcloud.com/nomadasofc/nomadas-let-it-roll/s-1uJjWdpQm29' },
  { n: '03', title: 'Pump Up the Stereo', credit: 'Nómadas', url: 'https://soundcloud.com/nomadasofc/nomadas-pump-up-the-stereo/s-tJFRwZrlbO3' },
  { n: '04', title: 'Control Your Body', credit: 'Nómadas — Original mix', url: 'https://soundcloud.com/nomadasofc/control-your-body-original-mix/s-8IFoXi1IVkG' },
];

export const platforms = [
  { label: 'SoundCloud', url: 'https://soundcloud.com/' },
  { label: 'Spotify', url: 'https://open.spotify.com/' },
  { label: 'YouTube', url: 'https://www.youtube.com/' },
  { label: 'Beatport', url: 'https://www.beatport.com/' },
];

export const socials = [
  { label: 'Instagram', url: 'https://www.instagram.com/' },
  { label: 'SoundCloud', url: 'https://soundcloud.com/' },
  { label: 'Spotify', url: 'https://open.spotify.com/' },
  { label: 'YouTube', url: 'https://www.youtube.com/' },
  { label: 'Resident Advisor', url: 'https://ra.co/' },
];

// El recorrido de una noche: terraza → club → madrugada
export const recorrido: { time: string; place: string; line: string; light: Light; image: Photo }[] = [
  { time: '19:40', place: 'Terraza', line: 'Luz cálida, 122 BPM. El set arranca cuando el sol todavía está.', light: 'atardecer', image: 'atardecer' },
  { time: '02:10', place: 'Club', line: 'Violeta y magenta. Melodic techno que empuja hacia adentro.', light: 'club', image: 'club' },
  { time: '05:30', place: 'Madrugada', line: 'Rojo de cabina. Peak time hasta que se prendan las luces.', light: 'madrugada', image: 'madrugada' },
];

export const bio = {
  statement: 'Dos DJs. Ningún lugar fijo.',
  paragraphs: [
    'Nómadas es un dúo de Buenos Aires que se mueve entre el melodic techno y el peak time. No tienen una pista propia ni un horario: van del atardecer en una terraza a la madrugada en un club, y el set cambia con la luz del lugar.',
    'Tocan siempre B2B. Un set de Nómadas empieza con melodías largas y termina en el pico de la noche, y quien saca la entrada sabe qué va a escuchar.',
  ],
  facts: [
    { k: 'Base', v: 'Buenos Aires' },
    { k: 'Sonido', v: 'Melodic techno / Peak time' },
    { k: 'Formato', v: 'B2B, de 2 a 6 horas' },
    { k: 'Escenarios', v: 'Terraza, club, festival' },
  ],
};
