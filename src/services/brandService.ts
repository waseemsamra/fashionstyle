import { supabase } from '@/lib/supabase';

export interface Brand {
  id: string;
  name: string;
  description?: string;
  products?: number;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const getAllBrands = async (): Promise<Brand[]> => {
  const { data, error } = await supabase.from('brands').select('*').order('name');
  if (error) { console.error(error); return []; }
  return (data || []).map((b: any) => ({ id: String(b.id), name: b.name, description: b.description, products: b.products, image: b.image, createdAt: b.created_at, updatedAt: b.updated_at }));
};

export const createBrand = async (brand: Brand): Promise<Brand> => {
  const { data, error } = await supabase.from('brands').insert({ name: brand.name, description: brand.description, image: brand.image }).select().single();
  if (error) throw error;
  return { id: String(data.id), name: data.name, description: data.description, image: data.image };
};

export const updateBrand = async (brand: Brand): Promise<Brand> => {
  const { data, error } = await supabase.from('brands').update({ name: brand.name, description: brand.description, image: brand.image }).eq('id', brand.id).select().single();
  if (error) throw error;
  return { id: String(data.id), name: data.name, description: data.description, image: data.image };
};

export const deleteBrand = async (brandId: string): Promise<boolean> => {
  const { error } = await supabase.from('brands').delete().eq('id', brandId);
  return !error;
};
