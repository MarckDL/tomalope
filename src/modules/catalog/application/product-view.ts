export type Photo = { src: string; smallSrc?: string; alt: string; label: string };

export type ProductView = {
  optionName?: string;
  name: string;
  category: string;
  categorySlug?: string;
  description: string;
  images: Photo[];
  variants: { id?: string; label: string; priceInCents: number; available: boolean; stock?: number }[];
};
