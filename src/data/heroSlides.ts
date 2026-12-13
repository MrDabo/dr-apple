export type HeroSlide = {
  id: string;
  headline: string;
  subtext: string;
  linkLabel: string;
  href: string;
  image: string;
  alt: string;
};

export const heroSlides: HeroSlide[] = [
  {
    id: 'iphone-18',
    headline: 'iPhone 18',
    subtext: 'Now in stock.',
    linkLabel: 'View iPhone 18',
    href: '/product/iphone-18',
    image: 'https://images.pexels.com/photos/6373126/pexels-photo-6373126.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'iPhone 18',
  },
  {
    id: 'iphone-duo',
    headline: 'iPhone Duo',
    subtext: "Apple's first folding phone, now available.",
    linkLabel: 'View iPhone Duo',
    href: '/product/iphone-duo',
    image: 'https://images.pexels.com/photos/21424627/pexels-photo-21424627.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'iPhone Duo folding phone',
  },
  {
    id: 'samsung-galaxy-s',
    headline: 'Samsung Galaxy S Series',
    subtext: 'The latest Galaxy lineup, ready for you.',
    linkLabel: 'Browse phones',
    href: '/shop?category=phones',
    image: 'https://images.pexels.com/photos/26761342/pexels-photo-26761342.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Samsung Galaxy S series',
  },
  {
    id: 'vivo-camera',
    headline: 'Vivo Camera',
    subtext: 'The latest Vivo phone packs serious megapixels.',
    linkLabel: 'Browse phones',
    href: '/shop?category=phones',
    image: 'https://images.pexels.com/photos/8148644/pexels-photo-8148644.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Vivo phone camera',
  },
  {
    id: 'macbook-neo',
    headline: 'MacBook Neo',
    subtext: 'Just hit the shelves.',
    linkLabel: 'View MacBook Neo',
    href: '/product/macbook-neo',
    image: 'https://images.pexels.com/photos/10655906/pexels-photo-10655906.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'MacBook Neo',
  },
];
