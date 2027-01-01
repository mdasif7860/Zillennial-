export interface MenuItem {
  name: string;
  sub?: string;
  price?: number;
  hot?: number | null;
  iced?: number | null;
  without?: number;
  withc?: number;
  star?: boolean;
}

export interface MenuGroup {
  title: string;
  note?: string;
  type: 'hoticed' | 'withwithout' | 'single';
  items: MenuItem[];
}

export interface MenuCategory {
  tab: string;
  groups: MenuGroup[];
}

export interface BestSellerItem {
  rank: string;
  title: string;
  description: string;
  badge: string;
}

export interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  aspectClass: string;
  column: 0 | 1 | 2;
}

export interface ReviewItem {
  stars: number;
  quote: string;
  name: string;
  source: string;
  initial: string;
}

export const ASSETS = {
  logo: '/src/assets/orig/embedded_0.png',
  hero: '/src/assets/site/IMG_0887.PNG',
  arabianNight: '/src/assets/site/IMG_6516.webp',
  qrSheet: '/src/assets/orig/embedded_2.png',
};

export const CONTACT = {
  phoneDisplay: '+91 90275 24874',
  phoneHref: 'tel:+919027524874',
  email: 'zillennialcoffeecafe@gmail.com',
  emailHref: 'mailto:zillennialcoffeecafe@gmail.com',
  whatsappBase: 'https://wa.me/919027524874',
  whatsappDefault:
    'https://wa.me/919027524874?text=Hi%20Zillennial%20Coffee%20Cafe%2C%20I%27d%20like%20to%20know%20more!',
  instagramUrl:
    'https://www.instagram.com/zillennial_cafe_?igsh=MTBwOWtyYmk4ZDVuMA%3D%3D&utm_source=qr',
  facebookUrl: 'https://www.facebook.com/share/18zdTiUypJ/?mibextid=wwXIfr',
  zomatoUrl: 'https://link.zomato.com/xqzv/rshare?id=84545404305633aa',
  web3FormsEndpoint: 'https://api.web3forms.com/submit',
  web3FormsKey: '68d6cf02-8211-483c-8a45-4a7af3233573',
};

export const BRANCHES = [
  {
    id: 'bbd',
    label: 'Branch 1 — Opp. BBD University',
    optionValue: 'Opp. BBD University, Atif Vihar',
    address: 'Atif Vihar Colony, Uttardhona, Faizabad Road, Lucknow',
    directionsUrl:
      'https://www.google.com/maps/dir//Zillennial+Coffee+Cafe,+Zillennial+coffee+caf%C3%A9,+Atif+Vihar,+Uattardhona,+Uttar+Pradesh+226028/@26.859428,80.9395166,2904m/data=!3m1!1e3!4m8!4m7!1m0!1m5!1m1!1s0x3999590005d41cd3:0xccca1c3483e3f35f!2m2!1d81.0584071!2d26.8905587?entry=ttu',
    embedUrl: 'https://www.google.com/maps?q=26.8905587,81.0584071&z=15&output=embed',
    mapTitle: 'Zillennial Coffee Cafe location map — Opp. BBD University',
  },
  {
    id: 'jankipuram',
    label: 'Branch 2 — Jankipuram Extension',
    optionValue: 'Jankipuram Extension, Janki Vihar',
    address: 'Janki Vihar Colony, Front of V2 Kart, 60 Feet Road, Lucknow',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Zillennial+Coffee+Cafe+Jankipuram+Extension+Lucknow',
    embedUrl: 'https://www.google.com/maps?q=26.9320855,80.945985&z=16&output=embed',
    mapTitle: 'Zillennial Coffee Cafe location map — Jankipuram Extension',
  },
];

export const BEST_SELLERS: BestSellerItem[] = [
  {
    rank: '01',
    title: 'Arabian Night',
    description: 'Our signature Americano — golden crema over a dark, mysterious body.',
    badge: 'Signature',
  },
  {
    rank: '02',
    title: 'Lotus Biscoff Frappe',
    description: 'Blended cold coffee swirled with biscoff and finished with cream.',
    badge: 'Cold Coffee',
  },
  {
    rank: '03',
    title: 'Celestial Americano',
    description: 'Blue Moon, Crimson Dusk or Solar Eclipse — espresso with a fruity twist.',
    badge: 'Fan Favourite',
  },
  {
    rank: '04',
    title: 'Froth Coffee',
    description: 'Classic, hazelnut or chocolate — cold coffee whipped with ice cream.',
    badge: 'Everyday Pick',
  },
  {
    rank: '05',
    title: 'Pasta',
    description: 'Penne or spaghetti in pink, red or white sauce, made fresh to order.',
    badge: 'Best Seller',
  },
  {
    rank: '06',
    title: 'Subway',
    description: 'Loaded veg, potato-chilli or paneer — stacked in a fresh baked sub.',
    badge: 'Best Seller',
  },
  {
    rank: '07',
    title: 'Sandwich',
    description: 'Veg, cheese-corn or paneer, grilled golden and served hot.',
    badge: 'Best Seller',
  },
];

export const MENU_DATA: MenuCategory[] = [
  {
    tab: 'Coffee & Tea',
    groups: [
      {
        title: 'Coffee',
        type: 'hoticed',
        items: [
          { name: 'Piccolo', hot: 49, iced: null },
          { name: 'Espresso', hot: 49, iced: 59 },
          { name: 'Americano', hot: 69, iced: 99 },
          { name: 'Cappuccino', hot: 79, iced: 129 },
          { name: 'Café Au Latte', hot: 89, iced: 139 },
          { name: 'Hazelnut / Vanilla Latte', hot: 99, iced: 139 },
          { name: 'Café Mocha', hot: 129, iced: 149 },
        ],
      },
      {
        title: 'Tea',
        type: 'hoticed',
        items: [
          { name: 'Classic Tea', hot: 29, iced: null },
          { name: 'Black Tea', hot: 39, iced: null },
          { name: 'Green Tea', hot: 49, iced: 69 },
          { name: 'Lemon Tea', hot: 49, iced: 69 },
        ],
      },
    ],
  },
  {
    tab: 'Cold Coffee & Frappe',
    groups: [
      {
        title: 'Cold Coffee',
        note: 'Served with ice cream',
        type: 'single',
        items: [
          { name: 'Classic Froth', price: 129, star: true },
          { name: 'Hazelnut / Vanilla Froth', price: 139 },
          { name: 'Chocolate Froth', price: 149 },
        ],
      },
      {
        title: 'Frappe',
        type: 'single',
        items: [
          { name: 'Classic Frappe', price: 149 },
          { name: 'Lotus Biscoff Frappe', price: 199, star: true },
          { name: 'Hazelnut / Vanilla Frappe', price: 169 },
          { name: 'KitKat / Oreo Frappe', price: 179 },
          { name: 'Chocolate Frappe', price: 189 },
          { name: 'Brownie Frappe', price: 199 },
        ],
      },
    ],
  },
  {
    tab: 'Signature & Mocktails',
    groups: [
      {
        title: 'Celestial Americano',
        type: 'single',
        items: [
          { name: 'Blue Moon', sub: 'Blueberry Americano', price: 149, star: true },
          { name: 'Crimson Dusk', sub: 'Cranberry Americano', price: 149, star: true },
          { name: 'Solar Eclipse', sub: 'Orange Americano', price: 149, star: true },
          { name: 'Arabian Night', sub: 'Our signature Americano', price: 199, star: true },
        ],
      },
      {
        title: 'Mocktail Bliss',
        type: 'single',
        items: [
          { name: 'Virgin Mojito', price: 89 },
          { name: 'Blue Lagoon', price: 89 },
          { name: 'Kiwi Mint', price: 99 },
          { name: 'Green Apple', price: 99 },
          { name: 'Water Melon', price: 99 },
        ],
      },
    ],
  },
  {
    tab: 'Pasta & Pizza',
    groups: [
      {
        title: 'Pasta',
        note: 'Penne or spaghetti',
        type: 'single',
        items: [
          { name: 'Sugorosa', sub: 'Pink sauce', price: 149, star: true },
          { name: 'Arrabiata', sub: 'Red sauce', price: 159, star: true },
          { name: 'Barbaresca', sub: 'White sauce', price: 179, star: true },
        ],
      },
      {
        title: 'Thin Crust Pizza',
        type: 'single',
        items: [
          { name: 'Margherita', price: 129 },
          { name: 'Cheese Onion', price: 149 },
          { name: 'Cheese Tomato', price: 149 },
          { name: 'Cheese Capsicum', price: 179 },
          { name: 'Cheese Corn', price: 179 },
          { name: 'Veg. Loaded', price: 199 },
          { name: 'Paneer Delight', price: 199 },
        ],
      },
    ],
  },
  {
    tab: 'Bites & Snacks',
    groups: [
      {
        title: 'Sandwiches',
        type: 'single',
        items: [
          { name: 'Veg. Sandwich', price: 79, star: true },
          { name: 'Cheese Corn Sandwich', price: 99, star: true },
          { name: 'Paneer Sandwich', price: 129, star: true },
        ],
      },
      {
        title: 'Subway',
        type: 'single',
        items: [
          { name: 'Veg. Subway', price: 99, star: true },
          { name: 'Potato Chilli Subway', price: 129, star: true },
          { name: 'Paneer Subway', price: 149, star: true },
        ],
      },
      {
        title: 'Burger',
        type: 'withwithout',
        items: [
          { name: 'Veg. Burger', without: 79, withc: 99 },
          { name: 'Veg. Grill Burger', without: 99, withc: 129 },
        ],
      },
      {
        title: 'Garlic Bread',
        type: 'single',
        items: [
          { name: 'Cheese Garlic Bread', price: 79 },
          { name: 'Exotic Garlic Bread', price: 99 },
          { name: 'Olive Garlic Bread', price: 99 },
          { name: 'Peri Peri Paneer Garlic Bread', price: 129 },
        ],
      },
      {
        title: 'Fries',
        type: 'single',
        items: [
          { name: 'Classic Fries', price: 89 },
          { name: 'Peri Peri Fries', price: 99 },
          { name: 'Cheese Fries', price: 129 },
        ],
      },
      {
        title: 'Nachos',
        type: 'single',
        items: [
          { name: 'Veg. Mexican Nachos', price: 99 },
          { name: 'Cheese Mexican Nachos', price: 129 },
        ],
      },
      {
        title: 'Maggi',
        type: 'single',
        items: [
          { name: 'Masala Maggi', price: 59 },
          { name: 'Schezawan Maggi', price: 69 },
          { name: 'Veg. Loaded Maggi', price: 79 },
          { name: 'Paneer Maggi', price: 89 },
          { name: 'Cheese Maggi', price: 99 },
        ],
      },
    ],
  },
  {
    tab: 'Chocolate Heaven',
    groups: [
      {
        title: 'Bakery',
        type: 'single',
        items: [
          { name: 'Choco Chips Cookies', price: 29 },
          { name: 'Choco Lava Cake', price: 99 },
          { name: 'Hot Chocolate Brownie', price: 99 },
          { name: 'Hot Chocolate Brownie with Ice Cream', price: 129 },
        ],
      },
      {
        title: 'Waffle',
        type: 'single',
        items: [
          { name: 'French Vanilla Waffle', price: 129 },
          { name: 'Belgian Chocolate Waffle', price: 149 },
        ],
      },
      {
        title: 'Hot Chocolate',
        type: 'single',
        items: [
          { name: 'Classic Hot Chocolate', price: 99 },
          { name: 'Hot Chocolate with Marshmallow', price: 129 },
          { name: 'Hot Chocolate with Choco Stick', price: 129 },
          { name: 'Nutella Hot Chocolate', price: 149 },
        ],
      },
    ],
  },
  {
    tab: 'Combo Deals',
    groups: [
      {
        title: 'Sweet Tooth',
        type: 'single',
        items: [
          { name: 'Americano + Hot Chocolate Brownie', price: 149 },
          { name: 'Cappuccino + Choco Lava Cake', price: 169 },
          { name: 'Hot Chocolate + French Vanilla Waffle', price: 199 },
        ],
      },
      {
        title: 'Meal Combos',
        type: 'single',
        items: [
          { name: 'Cappuccino + Cheese Garlic Bread', price: 149 },
          { name: 'Classic Froth Coffee + Burger + Fries', price: 249 },
          { name: 'Mocktail + Margherita + Choco Lava Cake', price: 299 },
        ],
      },
    ],
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    src: '/src/assets/site/IMG_1489.JPG.jpeg',
    alt: 'Cozy seating corner at Zillennial Coffee Cafe with white oval tables, brown chairs, hanging greenery, framed art, and an acoustic guitar on the warm wall',
    caption: 'Guitar wall & evening seating',
    aspectClass: 'aspect-[3/2]',
    column: 0,
  },
  {
    src: '/src/assets/site/unnamed__5_.webp',
    alt: 'Sunlit window booth with hanging greenery, a warm pendant lamp, and a black acoustic guitar painted with Crafted for Coffee Lovers',
    caption: 'The window corner',
    aspectClass: 'aspect-[3/5]',
    column: 1,
  },
  {
    src: '/src/assets/site/IMG_1950.JPG.jpeg',
    alt: "Heart latte art in a matte black cup with two heart-shaped biscuits beside Elif Shafak's The Forty Rules of Love and the Zillennial menu book",
    caption: 'Coffee & a quiet chapter',
    aspectClass: 'aspect-[3/2]',
    column: 2,
  },
  {
    src: '/src/assets/site/unnamed__4_.webp',
    alt: 'Tall cold coffee frappe drizzled with chocolate syrup and topped with whipped cream and sprinkles in front of the Zillennial wooden counter',
    caption: 'Cold coffee frappe',
    aspectClass: 'aspect-[9/14]',
    column: 0,
  },
  {
    src: '/src/assets/site/unnamed.webp',
    alt: 'Narrow cafe corridor lined with hanging greenery overhead, leather bar stools, framed art wall, and the glowing Zillennial counter ahead',
    caption: 'Inside Zillennial',
    aspectClass: 'aspect-[4/5]',
    column: 1,
  },
  {
    src: '/src/assets/site/unamed_54_.jpg.jpeg',
    alt: 'Crispy sesame-bun veggie burger and seasoned fries served on Zillennial parchment paper at the cafe counter overlooking the guitar gallery wall',
    caption: 'Burger & seasoned fries',
    aspectClass: 'aspect-[3/5]',
    column: 2,
  },
  {
    src: '/src/assets/site/unnamed__12_.webp',
    alt: 'Golden afternoon sunlight streaming through sheer curtains onto wooden cafe tables with a novel resting in warm shadows',
    caption: 'Late afternoon light',
    aspectClass: 'aspect-[3/4]',
    column: 0,
  },
  {
    src: '/src/assets/site/IMG_1490.JPG.jpeg',
    alt: 'Leather lounge armchairs beside curtains, bookshelves, wavy mirror, and a warm hanging lantern inside Zillennial Coffee Cafe',
    caption: 'Leather lounge nook',
    aspectClass: 'aspect-[2/3]',
    column: 1,
  },
  {
    src: '/src/assets/site/unnamed__11_.webp',
    alt: 'Chocolate-swirled cold coffee frappe topped with whipped cream and golden star sprinkles on a tray beside the espresso bar',
    caption: 'Whirled frappe at the bar',
    aspectClass: 'aspect-[3/4]',
    column: 2,
  },
  {
    src: '/src/assets/site/unnamed__3_.webp',
    alt: 'Gallery wall of framed coffee prints, floating bookshelves, and an oval mirror reflecting the glowing Zillennial logo',
    caption: 'The little gallery wall',
    aspectClass: 'aspect-[9/15]',
    column: 0,
  },
  {
    src: '/src/assets/site/unnamed__14_.webp',
    alt: 'Two layered iced froth coffees alongside a flaky croissant drizzled with dark chocolate inside the warm gallery-walled cafe',
    caption: 'Iced froth & croissant',
    aspectClass: 'aspect-[9/16]',
    column: 1,
  },
  {
    src: '/src/assets/site/unnamed__10_.webp',
    alt: 'Illuminated Zillennial Coffee Cafe storefront sign glowing at night above the glass entrance and staircase',
    caption: 'After dark in Lucknow',
    aspectClass: 'aspect-[9/14]',
    column: 2,
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    stars: 5,
    quote:
      "The Arabian Night is unreal — I've dragged three different friends here just to watch their face when they see the blue crema. Ambience is perfect for long chats.",
    name: 'Priyanka S.',
    source: 'Google Review',
    initial: 'P',
  },
  {
    stars: 5,
    quote:
      'Went for the biscoff frappe, stayed for two hours because the corner table by the window had the best evening light. Will be back with my laptop next week.',
    name: 'Ayaan Khan',
    source: 'Google Review',
    initial: 'A',
  },
  {
    stars: 4,
    quote:
      'Ordered the pasta and cheese garlic bread — both came out hot and generous on portion. Prices are honestly very fair for the quality and setting.',
    name: 'Riya Malhotra',
    source: 'Zomato Review',
    initial: 'R',
  },
  {
    stars: 5,
    quote:
      'My go-to study spot near BBD University. The staff remembers my order now — Froth Coffee, extra chocolate — and that alone deserves five stars.',
    name: 'Saurabh Tiwari',
    source: 'Google Review',
    initial: 'S',
  },
  {
    stars: 5,
    quote:
      'Booked the whole cafe for a small birthday evening — the team set everything up beautifully and the Celestial Americanos were the talk of the night.',
    name: 'Neha Gupta',
    source: 'Instagram DM',
    initial: 'N',
  },
  {
    stars: 4,
    quote:
      'Loved the little gallery wall inside, feels personal and not like a chain cafe. The subway sandwich is now a weekly habit for me and my colleagues.',
    name: 'Kunal Bhatia',
    source: 'Zomato Review',
    initial: 'K',
  },
];
