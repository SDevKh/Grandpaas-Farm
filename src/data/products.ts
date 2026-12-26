export interface Product {
  id: number;
  name: string;
  subtitle: string;
  price: number;
  originalPrice: number;
  weight: string;
  image: string;
  rating: number;
  reviews: number;
  type: 'powder' | 'blocks' | 'snacks' | 'spiced';
  badge: string;
  description: string;
  origin: string;
  ingredients: string;
  cardBg: string;
  features: string[];
}

export const products: Product[] = [
  {
    id: 1,
    name: 'Organic Sugarcane Jaggery Powder',
    subtitle: 'Fine, free-flowing daily natural sweetener',
    price: 249,
    originalPrice: 320,
    weight: '500 g',
    image: '/images/jaggery-powder.jpg',
    rating: 4.9,
    reviews: 412,
    type: 'powder',
    badge: 'Best Seller',
    description:
      'Sun-dried and stone-ground from single-origin organic sugarcane juice simmered slowly in cast-iron kadais. Dissolves effortlessly in chai, coffee, smoothies, and everyday baking.',
    origin: 'Kolhapur, Maharashtra',
    ingredients: '100% Certified Organic Sugarcane Juice (Unrefined, Zero Sulphur)',
    cardBg: '#FDF3DF',
    features: [
      'Zero chemicals, zero bleach, zero preservatives',
      'Rich in natural iron, magnesium, and potassium',
      'Fine-sieved for instant dissolution in hot or cold drinks',
      'Packed in food-grade moisture-lock glass jar',
    ],
  },
  {
    id: 2,
    name: 'Heritage Golden Jaggery Blocks (Gud)',
    subtitle: 'Slow-boiled traditional farm cubes',
    price: 299,
    originalPrice: 380,
    weight: '1 kg',
    image: '/images/jaggery-blocks.jpg',
    rating: 4.8,
    reviews: 286,
    type: 'blocks',
    badge: 'Farm Classic',
    description:
      'Hand-poured into wooden moulds using Grandpa’s 40-year-old farm recipe. Deep caramel aroma with a soft, fudgy bite—ideal for winter warmth, traditional sweets, and post-meal digestion.',
    origin: 'Mandya, Karnataka',
    ingredients: '100% Pure Unrefined Sugarcane Juice, Clarified with Wild Okra Mucilage',
    cardBg: '#FBEAE2',
    features: [
      'Clarified naturally using wild bhindi (okra) sap',
      'No artificial colour or lime-bleaching agents',
      'Soft, sliceable texture with rich molasses notes',
      'Small-batch winter harvest',
    ],
  },
  {
    id: 3,
    name: 'Spiced Ginger & Tulsi Jaggery Bites',
    subtitle: 'Immunity-boosting infused jaggery cubes',
    price: 349,
    originalPrice: 440,
    weight: '400 g',
    image: '/images/spiced-jaggery.jpg',
    rating: 4.9,
    reviews: 194,
    type: 'spiced',
    badge: 'Seasonal Pick',
    description:
      'Bite-sized golden jaggery cubes infused with sun-dried heirloom ginger, crushed holy basil (tulsi), and a hint of Tellicherry black pepper. Crafted for soothing throats and after-meal warmth.',
    origin: 'Kolhapur & Wayanad Spice Farms',
    ingredients: 'Organic Sugarcane Jaggery, Dried Ginger (Saunth), Krishna Tulsi, Black Pepper',
    cardBg: '#E9F2E8',
    features: [
      'Ready-to-eat bite-sized cubes',
      'Made with real sun-dried ginger & whole tulsi leaves',
      'Supports digestion and seasonal throat comfort',
      'No refined sugar or synthetic flavouring',
    ],
  },
  {
    id: 4,
    name: 'Roasted Peanut & Jaggery Chikki',
    subtitle: 'Crispy artisan farm-style brittle',
    price: 279,
    originalPrice: 350,
    weight: '450 g',
    image: '/images/jaggery-chikki.jpg',
    rating: 4.7,
    reviews: 329,
    type: 'snacks',
    badge: 'Family Favorite',
    description:
      'Crunchy Girnar-grown peanuts folded into molten organic jaggery and hand-rolled on marble slabs. A wholesome, protein-rich snack without corn syrup or refined glucose.',
    origin: 'Rajkot, Gujarat',
    ingredients: '60% Roasted Bold Peanuts, 40% Organic Sugarcane Jaggery, Pure A2 Ghee',
    cardBg: '#FCEFE0',
    features: [
      '60% roasted bold peanuts for real crunch',
      'Zero liquid glucose, zero maida, zero palm oil',
      'High plant protein & natural iron',
      'Individually sealed squares for crispness',
    ],
  },
  {
    id: 5,
    name: 'Dark Palm Jaggery Powder (Karupatti)',
    subtitle: 'Low-GI wild toddy palm nectar powder',
    price: 429,
    originalPrice: 520,
    weight: '500 g',
    image: '/images/palm-jaggery.jpg',
    rating: 4.8,
    reviews: 158,
    type: 'powder',
    badge: 'Low GI',
    description:
      'Harvested from wild palmyra palm blossoms in southern Tamil Nadu and gently reduced to a deep, smoky-caramel powder. Prized for its minerals and gentler glycemic profile.',
    origin: 'Tirunelveli, Tamil Nadu',
    ingredients: '100% Pure Palmyra Palm Nectar (Unrefined)',
    cardBg: '#E5F2F3',
    features: [
      'Naturally lower glycemic index than cane sugar',
      'Deep, roasted-caramel flavour for filter coffee & payasam',
      'Harvested sustainably by traditional tree climbers',
      'Lab-tested for zero adulteration',
    ],
  },
  {
    id: 6,
    name: 'Sesame & Jaggery Tilgul Laddoo',
    subtitle: 'Hand-rolled winter sesame energy bites',
    price: 369,
    originalPrice: 460,
    weight: '400 g',
    image: '/images/palm-jaggery.jpg',
    rating: 4.8,
    reviews: 215,
    type: 'snacks',
    badge: 'Artisan Batch',
    description:
      'Unpolished white and black sesame seeds slow-toasted in A2 cow ghee and bound with warm organic jaggery and green cardamom. Calcium-rich, festive, and deeply nourishing.',
    origin: 'Satara, Maharashtra',
    ingredients: 'Unpolished Sesame Seeds, Organic Jaggery, A2 Cow Ghee, Green Cardamom',
    cardBg: '#F3ECE6',
    features: [
      'Rich source of natural calcium & healthy fats',
      'Hand-rolled in small batches using A2 ghee',
      'Fragrant green cardamom finish',
      'Zero refined sugar or artificial binders',
    ],
  },
];

export const testimonials = [
  {
    name: 'Ananya Deshmukh',
    location: 'Pune, Maharashtra',
    rating: 5,
    text: 'Finally found jaggery powder that actually smells like fresh sugarcane juice and not burnt molasses. My morning chai tastes just like my grandmother’s kitchen.',
    avatar: 'AD',
  },
  {
    name: 'Karthik Subramanian',
    location: 'Bengaluru, Karnataka',
    rating: 5,
    text: 'The Palm Jaggery Powder is incredible in filter coffee. No grit, no chemical aftertaste, and the glass jar packaging keeps it dry even in monsoon.',
    avatar: 'KS',
  },
  {
    name: 'Meera Nair',
    location: 'Kochi, Kerala',
    rating: 5,
    text: 'We switched our entire household from white sugar to Grandpaas Farm jaggery powder six months ago. The Ginger & Tulsi cubes are a staple after dinner.',
    avatar: 'MN',
  },
  {
    name: 'Harshvardhan Patel',
    location: 'Ahmedabad, Gujarat',
    rating: 5,
    text: 'The Peanut Chikki is crisp without sticking to your teeth, and you can tell it’s made with real roasted peanuts and pure gud—not glucose syrup.',
    avatar: 'HP',
  },
];
