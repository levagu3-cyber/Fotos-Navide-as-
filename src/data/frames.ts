import { CardBackgroundOption, ChristmasFrame, FilterPresetId, FrameCategory } from '../types';

export const FRAME_CATEGORIES: { id: FrameCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'classic', label: 'Clásicos' },
  { id: 'watercolor', label: 'Acuarela' },
  { id: 'golden', label: 'Dorados' },
  { id: 'playful', label: 'Divertidos' },
];

export const BUILT_IN_FRAMES: ChristmasFrame[] = [
  {
    id: 'lazo-rojo-pinas',
    name: 'Lazo rojo y piñas',
    category: 'classic',
    src: '/assets/aistudio/72801dbb-9138-427a-9f2c-9551839f0735-gigapixel-standard_v2-4x_4bdfdf5c.gif',
    alt: 'Corona navideña clásica con lazo rojo, campanas doradas y piñas',
  },
  {
    id: 'lazo-crema-luces',
    name: 'Lazo crema y luces',
    category: 'watercolor',
    src: '/assets/aistudio/e582ebf1-763e-4065-97fb-984581aa18d3-gigapixel-standard_v2-4x_6d20de06.gif',
    alt: 'Corona de acuarela con lazo crema, campanas doradas y luces cálidas',
  },
  {
    id: 'lazo-verde-estrellas',
    name: 'Lazo verde y estrellas',
    category: 'golden',
    src: '/assets/aistudio/c730edf4-17fa-430f-805e-f78599dc9161-gigapixel-standard_v2-4x_117a1c8d.gif',
    alt: 'Corona con lazo verde esmeralda, ribete dorado y estrellas',
  },
  {
    id: 'acuarela-campanas',
    name: 'Acuarela y campanas',
    category: 'watercolor',
    src: '/assets/aistudio/fcab1421-2cb4-4a24-af13-af026f339059-gigapixel-standard_v2-4x_446afb42.gif',
    alt: 'Corona navideña en acuarela con lazo rojo inferior y cascabeles',
  },
  {
    id: 'medallon-dorado',
    name: 'Medallón dorado',
    category: 'golden',
    src: '/assets/aistudio/_Pngtree_golden_christmas_wreath_frame_clipart_17071841_0a0df204.gif',
    alt: 'Marco circular dorado con esferas y flores de Nochebuena doradas',
  },
  {
    id: 'eucalipto-pinas',
    name: 'Eucalipto y piñas',
    category: 'watercolor',
    src: '/assets/aistudio/81e8d9c9-2b46-4e96-8f27-f3f3deb18551-gigapixel-standard_v2-4x_59ed1e17.gif',
    alt: 'Corona botánica de eucalipto, piñas y lazo rojo en la base',
  },
  {
    id: 'acebo-lazo-rojo',
    name: 'Acebo y lazo rojo',
    category: 'classic',
    src: '/assets/aistudio/528bdb54c73f81d5336b419a3b6c0fc7-gigapixel-standard_v2-4x_22a44898.gif',
    alt: 'Corona delicada de acebo con bayas rojas, corazón y lazo superior',
  },
  {
    id: 'pino-natural',
    name: 'Pino natural',
    category: 'classic',
    src: '/assets/aistudio/_Pngtree_christmas_wreath_round_frame_16679153_189df104.gif',
    alt: 'Corona redonda de ramas verdes de pino natural',
  },
  {
    id: 'corona-campanas',
    name: 'Corona con campanas',
    category: 'playful',
    src: '/assets/aistudio/_Pngtree_cartoon_christmas_wreath_with_bell_5554778_b416a979.gif',
    alt: 'Corona ilustrada con campanas doradas, moño rojo y bastones de caramelo',
  },
  {
    id: 'guirnalda-regalos',
    name: 'Guirnalda con regalos',
    category: 'playful',
    src: '/assets/aistudio/_Pngtree_christmas_wreath_frame_with_gift_8817048_2fdb1d8c.gif',
    alt: 'Corona festiva ilustrada con regalos, galletas de estrella y bastones',
  },
];

export const CARD_BACKGROUNDS: CardBackgroundOption[] = [
  { id: 'white', label: 'Blanco', color: '#FFFFFF', isLight: true },
  { id: 'ivory', label: 'Marfil', color: '#F6F1E7', isLight: true },
  { id: 'pine', label: 'Pino', color: '#164234', isLight: false },
  { id: 'crimson', label: 'Cereza', color: '#7D1922', isLight: false },
  { id: 'transparent', label: 'Transparente', color: 'transparent', isLight: true },
];

export const FILTER_PRESETS: {
  id: FilterPresetId;
  label: string;
  cssFilter: string;
}[] = [
  { id: 'original', label: 'Original', cssFilter: 'none' },
  { id: 'warm', label: 'Cálida', cssFilter: 'sepia(0.18) saturate(1.14) brightness(1.03)' },
  { id: 'winter', label: 'Invernal', cssFilter: 'hue-rotate(-8deg) saturate(0.88) contrast(1.06) brightness(1.04)' },
  { id: 'soft', label: 'Suave', cssFilter: 'brightness(1.07) contrast(0.93) saturate(0.95)' },
  { id: 'bw', label: 'Clásica B&N', cssFilter: 'grayscale(1) contrast(1.08)' },
];

export const CAPTION_SUGGESTIONS: string[] = [
  '¡Feliz Navidad!',
  'Felices Fiestas 2026',
  'Con mucho cariño',
  'Noche de paz y amor',
  'Recuerdos en familia',
];

export const CAPTION_COLORS: { id: string; color: string; label: string }[] = [
  { id: 'pine', color: '#164234', label: 'Verde pino' },
  { id: 'crimson', color: '#9E1F28', label: 'Rojo acebo' },
  { id: 'gold', color: '#996E24', label: 'Dorado' },
  { id: 'ink', color: '#1F2421', label: 'Carbón' },
  { id: 'white', color: '#FFFFFF', label: 'Blanco' },
];
