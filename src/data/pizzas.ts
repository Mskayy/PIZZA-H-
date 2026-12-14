export interface FloatingParticle {
  id: string;
  src: string;
  alt: string;
  x: number; // percentage offset from center (-46 to +46)
  y: number; // percentage offset from center (-42 to +42)
  z: number; // px translateZ depth
  size: number; // px base width
  rotate: number; // initial deg
  depthMultiplier: number; // cursor parallax intensity
  variant: "a" | "b";
}

export interface PizzaFlavor {
  id: string;
  index: string;
  slug: string;
  displayName: string;
  fullName: string;
  description: string;
  price: number;
  weight: string;
  bgHex: string;
  radialGlow: string;
  isLightTheme: boolean;
  inkHex: string;
  mutedInkHex: string;
  accentHex: string;
  image: string;
  ingredients: string[];
  floatingParticles: FloatingParticle[];
}

export const HERO_FLAVORS: PizzaFlavor[] = [
  {
    id: "margherita",
    index: "01",
    slug: "margherita",
    displayName: "MARGHERITA",
    fullName: "Classic Margherita",
    description:
      "Hand-crushed San Marzano DOP tomatoes, torn fior di latte, and sweet Genovese basil over a blistered 48-hour crust.",
    price: 18,
    weight: "340g",
    bgHex: "#C8102E",
    radialGlow: "rgba(255, 92, 92, 0.45)",
    isLightTheme: false,
    inkHex: "#FBF9F5",
    mutedInkHex: "rgba(251, 249, 245, 0.82)",
    accentHex: "#FBF9F5",
    image: "/images/pizza-margherita.png",
    ingredients: [
      "San Marzano DOP",
      "Fior di Latte",
      "Sweet Basil",
      "Cold-Pressed Olive Oil",
    ],
    floatingParticles: [
      {
        id: "m-1",
        src: "/images/ing-basil.png",
        alt: "Fresh basil leaves",
        x: -36,
        y: -24,
        z: 90,
        size: 108,
        rotate: -18,
        depthMultiplier: 1.4,
        variant: "a",
      },
      {
        id: "m-2",
        src: "/images/ing-tomato.png",
        alt: "Cherry tomato halves",
        x: 34,
        y: -26,
        z: 110,
        size: 96,
        rotate: 22,
        depthMultiplier: 1.7,
        variant: "b",
      },
      {
        id: "m-3",
        src: "/images/ing-cheese.png",
        alt: "Aged parmigiano and mozzarella",
        x: -38,
        y: 18,
        z: 75,
        size: 94,
        rotate: 12,
        depthMultiplier: 1.2,
        variant: "b",
      },
      {
        id: "m-4",
        src: "/images/ing-basil.png",
        alt: "Sweet basil leaf",
        x: 36,
        y: 16,
        z: 120,
        size: 88,
        rotate: 42,
        depthMultiplier: 1.8,
        variant: "a",
      },
      {
        id: "m-5",
        src: "/images/ing-tomato.png",
        alt: "Ripe tomato slice",
        x: -16,
        y: -38,
        z: 65,
        size: 76,
        rotate: -30,
        depthMultiplier: 1.1,
        variant: "a",
      },
      {
        id: "m-6",
        src: "/images/ing-basil.png",
        alt: "Basil garnish",
        x: 20,
        y: 34,
        z: 85,
        size: 82,
        rotate: -55,
        depthMultiplier: 1.5,
        variant: "b",
      },
    ],
  },
  {
    id: "inferno",
    index: "02",
    slug: "inferno",
    displayName: "INFERNO",
    fullName: "Spicy Diavola",
    description:
      "Crispy cupped artisan pepperoni, fiery Calabrian red chilies, and wildflower chili honey on smoky charred dough.",
    price: 21,
    weight: "375g",
    bgHex: "#1A0A0D",
    radialGlow: "rgba(185, 28, 28, 0.62)",
    isLightTheme: false,
    inkHex: "#FBF9F5",
    mutedInkHex: "rgba(251, 249, 245, 0.78)",
    accentHex: "#EF4444",
    image: "/images/pizza-inferno.png",
    ingredients: [
      "Cupped Pepperoni",
      "Calabrian Chilies",
      "Chili Honey",
      "Smoked Mozzarella",
    ],
    floatingParticles: [
      {
        id: "i-1",
        src: "/images/ing-chili.png",
        alt: "Calabrian red chili rings",
        x: -36,
        y: -25,
        z: 110,
        size: 102,
        rotate: -24,
        depthMultiplier: 1.6,
        variant: "a",
      },
      {
        id: "i-2",
        src: "/images/ing-pepperoni.png",
        alt: "Crispy cupped pepperoni",
        x: 34,
        y: -22,
        z: 95,
        size: 98,
        rotate: 18,
        depthMultiplier: 1.4,
        variant: "b",
      },
      {
        id: "i-3",
        src: "/images/ing-pepperoni.png",
        alt: "Charred pepperoni slice",
        x: -34,
        y: 20,
        z: 80,
        size: 86,
        rotate: -40,
        depthMultiplier: 1.3,
        variant: "b",
      },
      {
        id: "i-4",
        src: "/images/ing-chili.png",
        alt: "Sliced red chili",
        x: 37,
        y: 18,
        z: 125,
        size: 92,
        rotate: 35,
        depthMultiplier: 1.8,
        variant: "a",
      },
      {
        id: "i-5",
        src: "/images/ing-tomato.png",
        alt: "Roasted cherry tomato",
        x: 16,
        y: -36,
        z: 70,
        size: 74,
        rotate: 15,
        depthMultiplier: 1.1,
        variant: "a",
      },
      {
        id: "i-6",
        src: "/images/ing-basil.png",
        alt: "Fresh basil leaf",
        x: -18,
        y: 35,
        z: 85,
        size: 76,
        rotate: 28,
        depthMultiplier: 1.4,
        variant: "b",
      },
    ],
  },
  {
    id: "cheesy",
    index: "03",
    slug: "cheesy",
    displayName: "CHEESY",
    fullName: "Four Cheese Melt",
    description:
      "Velvety fior di latte, aged 24-month Parmigiano curls, creamy gorgonzola dolce, and cracked Tellicherry black pepper.",
    price: 20,
    weight: "365g",
    bgHex: "#E6C79C",
    radialGlow: "rgba(255, 245, 224, 0.72)",
    isLightTheme: true,
    inkHex: "#141210",
    mutedInkHex: "rgba(20, 18, 16, 0.76)",
    accentHex: "#141210",
    image: "/images/pizza-cheesy.png",
    ingredients: [
      "Fior di Latte",
      "24m Parmigiano",
      "Gorgonzola Dolce",
      "Fontina Val d'Aosta",
    ],
    floatingParticles: [
      {
        id: "c-1",
        src: "/images/ing-cheese.png",
        alt: "Aged parmigiano chunk",
        x: -35,
        y: -24,
        z: 105,
        size: 112,
        rotate: -14,
        depthMultiplier: 1.5,
        variant: "a",
      },
      {
        id: "c-2",
        src: "/images/ing-cheese.png",
        alt: "Mozzarella curd chunk",
        x: 35,
        y: -20,
        z: 115,
        size: 104,
        rotate: 28,
        depthMultiplier: 1.7,
        variant: "b",
      },
      {
        id: "c-3",
        src: "/images/ing-basil.png",
        alt: "Sweet basil leaf",
        x: -36,
        y: 19,
        z: 80,
        size: 84,
        rotate: 20,
        depthMultiplier: 1.2,
        variant: "b",
      },
      {
        id: "c-4",
        src: "/images/ing-onion.png",
        alt: "Golden onion ribbon",
        x: 34,
        y: 22,
        z: 95,
        size: 88,
        rotate: -26,
        depthMultiplier: 1.5,
        variant: "a",
      },
      {
        id: "c-5",
        src: "/images/ing-cheese.png",
        alt: "Parmesan shard",
        x: -14,
        y: -36,
        z: 75,
        size: 82,
        rotate: 44,
        depthMultiplier: 1.2,
        variant: "a",
      },
      {
        id: "c-6",
        src: "/images/ing-truffle.png",
        alt: "Black truffle shaving",
        x: 18,
        y: 34,
        z: 85,
        size: 76,
        rotate: -15,
        depthMultiplier: 1.4,
        variant: "b",
      },
    ],
  },
  {
    id: "fresh",
    index: "04",
    slug: "fresh",
    displayName: "FRESH",
    fullName: "Garden Pesto",
    description:
      "Stone-ground Genovese pesto, shaved courgette ribbons, briny Kalamata olives, creamy stracciatella, and toasted pine nuts.",
    price: 19,
    weight: "350g",
    bgHex: "#114232",
    radialGlow: "rgba(52, 168, 118, 0.42)",
    isLightTheme: false,
    inkHex: "#FBF9F5",
    mutedInkHex: "rgba(251, 249, 245, 0.80)",
    accentHex: "#A7F3D0",
    image: "/images/pizza-fresh.png",
    ingredients: [
      "Genovese Pesto",
      "Shaved Zucchini",
      "Kalamata Olives",
      "Creamy Stracciatella",
    ],
    floatingParticles: [
      {
        id: "f-1",
        src: "/images/ing-basil.png",
        alt: "Genovese basil leaves",
        x: -36,
        y: -25,
        z: 110,
        size: 110,
        rotate: -16,
        depthMultiplier: 1.6,
        variant: "a",
      },
      {
        id: "f-2",
        src: "/images/ing-olive.png",
        alt: "Kalamata olive slices",
        x: 35,
        y: -22,
        z: 100,
        size: 94,
        rotate: 24,
        depthMultiplier: 1.5,
        variant: "b",
      },
      {
        id: "f-3",
        src: "/images/ing-olive.png",
        alt: "Black olive rings",
        x: -34,
        y: 21,
        z: 85,
        size: 82,
        rotate: -35,
        depthMultiplier: 1.2,
        variant: "b",
      },
      {
        id: "f-4",
        src: "/images/ing-cheese.png",
        alt: "Fresh stracciatella curd",
        x: 34,
        y: 19,
        z: 95,
        size: 90,
        rotate: 18,
        depthMultiplier: 1.6,
        variant: "a",
      },
      {
        id: "f-5",
        src: "/images/ing-tomato.png",
        alt: "Sweet cherry tomato",
        x: 15,
        y: -37,
        z: 70,
        size: 76,
        rotate: -12,
        depthMultiplier: 1.1,
        variant: "a",
      },
      {
        id: "f-6",
        src: "/images/ing-basil.png",
        alt: "Sweet basil sprig",
        x: -17,
        y: 35,
        z: 90,
        size: 86,
        rotate: 46,
        depthMultiplier: 1.5,
        variant: "b",
      },
    ],
  },
  {
    id: "smoky",
    index: "05",
    slug: "smoky",
    displayName: "SMOKY",
    fullName: "BBQ & Truffle",
    description:
      "Slow-caramelized amber onions, wood-roasted cremini mushrooms, smoked provolone, and black winter truffle shavings.",
    price: 23,
    weight: "380g",
    bgHex: "#2A1810",
    radialGlow: "rgba(180, 90, 32, 0.48)",
    isLightTheme: false,
    inkHex: "#FBF9F5",
    mutedInkHex: "rgba(251, 249, 245, 0.80)",
    accentHex: "#FBBF24",
    image: "/images/pizza-smoky.png",
    ingredients: [
      "Smoked Provolone",
      "Caramelized Onions",
      "Roasted Mushrooms",
      "Black Truffle",
    ],
    floatingParticles: [
      {
        id: "s-1",
        src: "/images/ing-onion.png",
        alt: "Caramelized onion curls",
        x: -36,
        y: -22,
        z: 105,
        size: 104,
        rotate: -18,
        depthMultiplier: 1.5,
        variant: "a",
      },
      {
        id: "s-2",
        src: "/images/ing-truffle.png",
        alt: "Black winter truffle shavings",
        x: 34,
        y: -25,
        z: 115,
        size: 98,
        rotate: 22,
        depthMultiplier: 1.7,
        variant: "b",
      },
      {
        id: "s-3",
        src: "/images/ing-truffle.png",
        alt: "Marbled truffle slices",
        x: -35,
        y: 19,
        z: 85,
        size: 86,
        rotate: -38,
        depthMultiplier: 1.3,
        variant: "b",
      },
      {
        id: "s-4",
        src: "/images/ing-onion.png",
        alt: "Amber onion strands",
        x: 36,
        y: 20,
        z: 95,
        size: 90,
        rotate: 32,
        depthMultiplier: 1.5,
        variant: "a",
      },
      {
        id: "s-5",
        src: "/images/ing-cheese.png",
        alt: "Smoked cheese chunks",
        x: -15,
        y: -36,
        z: 75,
        size: 82,
        rotate: 12,
        depthMultiplier: 1.1,
        variant: "a",
      },
      {
        id: "s-6",
        src: "/images/ing-chili.png",
        alt: "Roasted chili ring",
        x: 18,
        y: 35,
        z: 85,
        size: 74,
        rotate: -24,
        depthMultiplier: 1.4,
        variant: "b",
      },
    ],
  },
];

export const LUXURIOUS_PIZZA: PizzaFlavor = {
  id: "luxurious",
  index: "06",
  slug: "luxurious",
  displayName: "LUXURIOUS",
  fullName: "Truffle Burrata",
  description:
    "Whole chilled Pugliese burrata set over melted fior di latte, shaved Norcia black truffle, and ribboned prosciutto di Parma.",
  price: 26,
  weight: "390g",
  bgHex: "#1E1412",
  radialGlow: "rgba(212, 175, 55, 0.35)",
  isLightTheme: false,
  inkHex: "#FBF9F5",
  mutedInkHex: "rgba(251, 249, 245, 0.80)",
  accentHex: "#FDE68A",
  image: "/images/pizza-luxurious.png",
  ingredients: [
    "Whole Pugliese Burrata",
    "Norcia Black Truffle",
    "Prosciutto di Parma",
    "Olive Oil Sheen",
  ],
  floatingParticles: [
    {
      id: "l-1",
      src: "/images/ing-truffle.png",
      alt: "Black truffle shavings",
      x: -36,
      y: -24,
      z: 110,
      size: 106,
      rotate: -14,
      depthMultiplier: 1.6,
      variant: "a",
    },
    {
      id: "l-2",
      src: "/images/ing-cheese.png",
      alt: "Creamy burrata curd",
      x: 35,
      y: -20,
      z: 100,
      size: 98,
      rotate: 22,
      depthMultiplier: 1.5,
      variant: "b",
    },
    {
      id: "l-3",
      src: "/images/ing-basil.png",
      alt: "Sweet basil leaf",
      x: -34,
      y: 20,
      z: 85,
      size: 84,
      rotate: 30,
      depthMultiplier: 1.3,
      variant: "b",
    },
    {
      id: "l-4",
      src: "/images/ing-truffle.png",
      alt: "Truffle slice",
      x: 34,
      y: 22,
      z: 95,
      size: 86,
      rotate: -28,
      depthMultiplier: 1.5,
      variant: "a",
    },
  ],
};

export const ALL_PIZZAS: PizzaFlavor[] = [...HERO_FLAVORS, LUXURIOUS_PIZZA];

export interface SignaturePair {
  id: string;
  label: string;
  left: PizzaFlavor;
  right: PizzaFlavor;
  leftBg: string;
  leftText: string;
  rightBg: string;
  rightText: string;
}

export const SIGNATURE_PAIRS: SignaturePair[] = [
  {
    id: "classic-vs-heat",
    label: "Classic vs Heat",
    left: HERO_FLAVORS[0], // Margherita
    right: HERO_FLAVORS[1], // Inferno
    leftBg: "#F7F4EF",
    leftText: "#141210",
    rightBg: "#121212",
    rightText: "#FBF9F5",
  },
  {
    id: "garden-vs-smoke",
    label: "Garden vs Smoke",
    left: HERO_FLAVORS[3], // Fresh
    right: HERO_FLAVORS[4], // Smoky
    leftBg: "#F7F4EF",
    leftText: "#141210",
    rightBg: "#114232",
    rightText: "#FBF9F5",
  },
  {
    id: "cheese-vs-truffle",
    label: "Cheese vs Truffle",
    left: HERO_FLAVORS[2], // Cheesy
    right: LUXURIOUS_PIZZA, // Luxurious
    leftBg: "#F7F4EF",
    leftText: "#141210",
    rightBg: "#1A0A0D",
    rightText: "#FBF9F5",
  },
];

export interface CraftStep {
  number: string;
  title: string;
  subtitle: string;
  detail: string;
  origin: string;
  image: string;
  imageAlt: string;
}

export const CRAFT_STEPS: CraftStep[] = [
  {
    number: "01",
    title: "FLOUR & DOUGH",
    subtitle: "Stone-milled Tipo 00",
    detail:
      "We blend high-protein Italian Tipo 00 flour with stone-ground heritage wheat at 68% hydration for a crust that crackles outside and stays cloud-soft within.",
    origin: "Mulino Marino, Piedmont",
    image: "/images/craft-dough.png",
    imageAlt: "Flour-dusted proofed artisan pizza dough ball",
  },
  {
    number: "02",
    title: "SAN MARZANO TOMATOES",
    subtitle: "Volcanic soil, crushed by hand",
    detail:
      "Picked at peak August sweetness in the shadow of Mount Vesuvius, our whole plum tomatoes are gently crushed with sea salt and zero cooked concentrates.",
    origin: "Agro Sarnese-Nocerino DOP",
    image: "/images/craft-tomatoes.png",
    imageAlt: "Vine-ripened red San Marzano plum tomatoes",
  },
  {
    number: "03",
    title: "FIOR DI LATTE",
    subtitle: "Pulled fresh every dawn",
    detail:
      "Pasture-raised cow's milk curd is hand-torn into airy pearls and drained on cedar racks so it melts in creamy lakes without ever weeping on the bake.",
    origin: "Campania Dairy Collective",
    image: "/images/craft-mozzarella.png",
    imageAlt: "Torn fresh Fior di Latte mozzarella with olive oil",
  },
  {
    number: "04",
    title: "48-HOUR FERMENT",
    subtitle: "Cold-rested, 900°F wood fire",
    detail:
      "Two full days of slow cold fermentation build complex lactic aroma and an airy honeycomb cornicione that blisters in 90 seconds inside our oak-fired dome.",
    origin: "90-Second Wood-Fired Bake",
    image: "/images/craft-ferment.png",
    imageAlt: "Blistered 48-hour fermented Neapolitan pizza crust ring",
  },
];

export interface CravingOption {
  id: string;
  label: string;
  tagline: string;
  pizza: PizzaFlavor;
}

export const CRAVING_ITEMS: CravingOption[] = [
  {
    id: "classic",
    label: "CLASSIC",
    tagline: "Bright tomato, sweet basil, pure nostalgia.",
    pizza: HERO_FLAVORS[0],
  },
  {
    id: "spicy",
    label: "SPICY",
    tagline: "Charred pepperoni cups and Calabrian heat.",
    pizza: HERO_FLAVORS[1],
  },
  {
    id: "extra-cheesy",
    label: "EXTRA CHEESY",
    tagline: "Four melted alpine and aged Italian cheeses.",
    pizza: HERO_FLAVORS[2],
  },
  {
    id: "fresh",
    label: "FRESH",
    tagline: "Vibrant basil pesto, zucchini, and cool stracciatella.",
    pizza: HERO_FLAVORS[3],
  },
  {
    id: "smoky",
    label: "SMOKY",
    tagline: "Wood-roasted mushrooms, amber onion, and smoke.",
    pizza: HERO_FLAVORS[4],
  },
  {
    id: "luxurious",
    label: "LUXURIOUS",
    tagline: "Whole chilled burrata and shaved black winter truffle.",
    pizza: LUXURIOUS_PIZZA,
  },
];
