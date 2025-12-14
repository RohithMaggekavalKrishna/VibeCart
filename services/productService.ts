import { Product } from '../types';

export const fetchBaseProducts = async (): Promise<Product[]> => {
  try {
    const res = await fetch('https://fakestoreapi.com/products?limit=8');
    const data = await res.json();
    return data.map((item: any) => ({
      id: item.id,
      title: item.title,
      price: item.price,
      description: item.description,
      category: item.category,
      image: item.image,
      isAiGenerated: false
    }));
  } catch (e) {
    console.error("Failed to fetch fake store products", e);
    return [];
  }
};