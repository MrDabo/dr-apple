export const siteConfig = {
  name: 'Dr Apple',
  tagline: 'Gadgets & Accessories',
  location: {
    label: 'Rahma Plaza, Farm Center, Kano',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rahma+Plaza+Farm+Center+Kano',
  },
  hours: 'Mon–Sun, 9:00 AM – 6:00 PM',
  phone: '+234 813 784 3328',
  whatsappNumber: '2348137843328',
  services: {
    pickup: true,
    delivery: true,
  },
  socials: [
    { label: 'X', url: 'https://x.com/drapple' },
    { label: 'Facebook', url: 'https://facebook.com/drapple' },
    { label: 'Instagram', url: 'https://instagram.com/drapple' },
    { label: 'TikTok', url: 'https://tiktok.com/@drapple' },
    { label: 'Threads', url: 'https://threads.net/@drapple' },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
