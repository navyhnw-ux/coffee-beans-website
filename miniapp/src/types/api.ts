export type Category = {
  id: string;
  name: string;
  nameEn: string;
  sortOrder: number;
};

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  intro: string | null;
  price: number;
  flavor: string[];
  categoryId: string;
  image: string;
};

export type ProductDetail = ProductListItem & {
  spec: string;
  origin: string;
  category: {
    id: string;
    name: string;
    nameEn: string;
  } | null;
};

export type ApiEnvelope<T> = {
  code: number;
  data: T;
  message: string;
};
