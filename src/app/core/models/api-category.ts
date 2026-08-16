export type ApiCategory =
  | 'Weather'
  | 'Countries'
  | 'Geography'
  | 'Books'
  | 'Games'
  | 'Food'
  | 'Animals'
  | 'Entertainment'
  | 'Testing'
  | 'Education'
  | 'Currency'
  | 'Images'
  | 'Environment'
  | 'Other';

export interface CategoryMeta {
  name: ApiCategory;
  description: string;
  /** Lucide icon name (registered via provideIcons). */
  icon: string;
  gradient: string;
}

export const API_CATEGORIES: readonly CategoryMeta[] = [
  {
    name: 'Weather',
    description: 'Current conditions, forecasts and climate data.',
    icon: 'lucideCloudSun',
    gradient: 'from-sky-500 to-blue-600',
  },
  {
    name: 'Countries',
    description: 'Country data, flags, currencies and regional info.',
    icon: 'lucideGlobe2',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    name: 'Geography',
    description: 'Geocoding, places and spatial data services.',
    icon: 'lucideMap',
    gradient: 'from-green-500 to-emerald-600',
  },
  {
    name: 'Books',
    description: 'Book metadata, catalogs and search services.',
    icon: 'lucideBookOpen',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    name: 'Games',
    description: 'Gaming data, trivia and card services.',
    icon: 'lucideGamepad2',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    name: 'Food',
    description: 'Recipes, meals and cocktail data.',
    icon: 'lucideUtensils',
    gradient: 'from-rose-500 to-pink-600',
  },
  {
    name: 'Animals',
    description: 'Pets, wildlife and animal facts.',
    icon: 'lucidePawPrint',
    gradient: 'from-orange-500 to-amber-600',
  },
  {
    name: 'Entertainment',
    description: 'Jokes, quotes and random entertainment.',
    icon: 'lucidePartyPopper',
    gradient: 'from-fuchsia-500 to-pink-600',
  },
  {
    name: 'Testing',
    description: 'Dummy data generators for development.',
    icon: 'lucideFlaskConical',
    gradient: 'from-indigo-500 to-blue-600',
  },
  {
    name: 'Education',
    description: 'University and academic data.',
    icon: 'lucideGraduationCap',
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    name: 'Currency',
    description: 'Exchange rates and conversion data.',
    icon: 'lucideCoins',
    gradient: 'from-lime-500 to-green-600',
  },
  {
    name: 'Images',
    description: 'Placeholder images and media services.',
    icon: 'lucideImage',
    gradient: 'from-cyan-500 to-sky-600',
  },
  {
    name: 'Environment',
    description: 'Environmental, sensor and climate data.',
    icon: 'lucideLeaf',
    gradient: 'from-teal-500 to-emerald-600',
  },
  {
    name: 'Other',
    description: 'Useful APIs that fit no single category.',
    icon: 'lucideBox',
    gradient: 'from-slate-500 to-gray-600',
  },
];

export const CATEGORY_MAP: Readonly<Record<ApiCategory, CategoryMeta>> = Object.fromEntries(
  API_CATEGORIES.map((c) => [c.name, c]),
) as Record<ApiCategory, CategoryMeta>;
