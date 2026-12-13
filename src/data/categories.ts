export type CategoryId =
  | 'phones'
  | 'laptops'
  | 'chargers'
  | 'audio'
  | 'accessories';

export type Category = {
  id: CategoryId;
  label: string;
  blurb: string;
  examples: string;
  image: string;
};

export const categories: Category[] = [
  {
    id: 'phones',
    label: 'Phones',
    blurb: 'Latest iPhone, Samsung, Pixel & more.',
    examples: 'iPhone, Samsung, Pixel, Tecno...',
    image: 'https://images.pexels.com/photos/6373126/pexels-photo-6373126.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'laptops',
    label: 'Laptops',
    blurb: 'MacBook Neo and portable computing.',
    examples: 'MacBook Neo, MacBook Air, MacBook Pro...',
    image: 'https://images.pexels.com/photos/10655906/pexels-photo-10655906.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'chargers',
    label: 'Chargers & Power',
    blurb: 'Anker chargers, power banks & cables.',
    examples: 'Anker chargers, power banks, cables...',
    image: 'https://images.pexels.com/photos/4072683/pexels-photo-4072683.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'audio',
    label: 'Audio',
    blurb: 'Earbuds and headphones for everyday.',
    examples: 'AirPods, JBL earbuds, headphones...',
    image: 'https://images.pexels.com/photos/17810093/pexels-photo-17810093.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    id: 'accessories',
    label: 'Accessories',
    blurb: 'Cases, screen guards, smartwatches.',
    examples: 'Cases, screen guards, Apple Watch...',
    image: 'https://images.pexels.com/photos/5349810/pexels-photo-5349810.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

export type Brand = {
  id: string;
  label: string;
};

export const brands: Brand[] = [
  { id: 'apple', label: 'Apple' },
  { id: 'samsung', label: 'Samsung' },
  { id: 'google', label: 'Google' },
  { id: 'vivo', label: 'Vivo' },
  { id: 'tecno', label: 'Tecno' },
  { id: 'realme', label: 'Realme' },
  { id: 'anker', label: 'Anker' },
  { id: 'jbl', label: 'JBL' },
];
