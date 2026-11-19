export type Photo = { src: string; smallSrc?: string; alt: string; label: string };

export type ProductView = {
  name: string;
  category: string;
  description: string;
  images: Photo[];
  variants: { label: string; priceInCents: number; available: boolean }[];
};
