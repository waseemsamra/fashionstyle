import { supabase } from '@/lib/supabase';
import axios from 'axios';
export const apiClient = axios.create({ baseURL: '' });
export const ordersApiClient = axios.create({ baseURL: '' });
export const usersApiClient = axios.create({ baseURL: '' });

export const api = {
  getFilters: async () => {
    const { data: cats } = await supabase.from('categories').select('name');
    const { data: brands } = await supabase.from('brands').select('name');
    const { data: products } = await supabase.from('products').select('genders, occasions, patterns, materials, colors, sizes');
    const genders = new Set<string>(); const occasions = new Set<string>(); const patterns = new Set<string>(); const materials = new Set<string>(); const colors = new Set<string>(); const sizes = new Set<string>();
    (products || []).forEach((p: any) => {
      (p.genders||[]).forEach((x:string)=>genders.add(x));
      (p.occasions||[]).forEach((x:string)=>occasions.add(x));
      (p.patterns||[]).forEach((x:string)=>patterns.add(x));
      (p.materials||[]).forEach((x:string)=>materials.add(x));
      (p.colors||[]).forEach((x:string)=>colors.add(x));
      (p.sizes||[]).forEach((x:string)=>sizes.add(x));
    });
    return {
      categories: (cats||[]).map((c:any)=>c.name),
      brands: (brands||[]).map((b:any)=>b.name),
      genders: [...genders], occasions: [...occasions], patterns: [...patterns],
      materials: [...materials], colors: [...colors], sizes: [...sizes],
    };
  },

  listProducts: async (params: { category?: string; brand?: string } = {}) => {
    let q = supabase.from('products').select('*');
    if (params.category) q = q.eq('category', params.category);
    if (params.brand) q = q.eq('brand', params.brand);
    const { data } = await q;
    return { items: data || [], total: (data||[]).length };
  },

  getAllProducts: async () => {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (error) { console.error(error); return { items: [], total: 0 }; }
    return { items: data || [], total: (data||[]).length };
  },

  getProduct: async (id: string) => {
    const { data } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
    return data;
  },

  searchProducts: async (params: { q: string }) => {
    const { data } = await supabase.from('products').select('*').ilike('name', `%${params.q}%`);
    return { items: data || [], total: (data||[]).length };
  },

  getUserProfile: async (email: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('email', email).maybeSingle();
    return data;
  },

  updateUserProfile: async (email: string, profile: any) => {
    const { data, error } = await supabase.from('profiles').update(profile).eq('email', email).select().maybeSingle();
    if (error) throw error;
    return data;
  },

  createUserProfile: async (email: string, emailParam: string) => {
    const { data: u } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('profiles').upsert({
      id: u?.user?.id,
      email: emailParam || email,
      role: 'customer',
      status: 'active',
    }, { onConflict: 'id' }).select().maybeSingle();
    if (error) throw error;
    return data;
  },

  getPaymentMethods: async (_userId?: string) => [],
  addPaymentMethod: async (_userId?: string, _data?: any) => ({}),
  updatePaymentMethod: async (_userId?: string, _paymentId?: string, _data?: any) => ({}),
  deletePaymentMethod: async (_userId?: string, _paymentId?: string) => ({}),
  setDefaultPaymentMethod: async (_userId?: string, _paymentId?: string) => ({}),

  getAdminSettings: async () => {
    const { data } = await supabase.from('settings').select('*');
    const out: any = {};
    (data || []).forEach((r: any) => { out[r.key] = r.value; });
    return out;
  },

  updateAdminSettings: async (settings: any) => {
    const rows = Object.entries(settings || {}).map(([key, value]) => ({ key, value }));
    const { error } = await supabase.from('settings').upsert(rows, { onConflict: 'key' });
    if (error) throw error;
    return { success: true };
  },

  getAllSettings: async () => {
    const { data } = await supabase.from('settings').select('*');
    const out: any = {};
    (data || []).forEach((r: any) => { out[r.key] = r.value; });
    return out;
  },

  saveSettingsSection: async (section: string, data: any) => {
    const { error } = await supabase.from('settings').upsert({ key: section, value: data }, { onConflict: 'key' });
    if (error) throw error;
    return { success: true };
  },

  getCategories: async () => {
    const { data } = await supabase.from('categories').select('*').order('name');
    return data || [];
  },

  saveCategories: async (categories: any[]) => {
    const { error } = await supabase.from('categories').upsert(categories, { onConflict: 'name' });
    if (error) throw error;
    return { success: true };
  },

  createOrder: async (_userId: string, orderData: any) => {
    const { data, error } = await supabase.from('orders').insert(orderData).select().single();
    if (error) throw error;
    return data;
  },

  getUserOrders: async (userId: string) => {
    const { data } = await supabase.from('orders').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    return data || [];
  },

  getOrder: async (_userId: string, orderId: string) => {
    const { data } = await supabase.from('orders').select('*').eq('id', orderId).maybeSingle();
    return data;
  },

  getUsers: async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    return (data || []).map((p: any) => ({ email: p.email, name: `${p.first_name||''} ${p.last_name||''}`.trim(), role: p.role, status: p.status, ...p }));
  },

  getUser: async (email: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('email', email).maybeSingle();
    return data;
  },

  createUser: async (userData: { email: string; name: string; role?: string; status?: string }) => {
    const { data, error } = await supabase.from('profiles').insert({
      email: userData.email,
      first_name: userData.name?.split(' ')[0] || '',
      last_name: userData.name?.split(' ')[1] || '',
      role: userData.role || 'customer',
      status: userData.status || 'active',
    }).select().single();
    if (error) throw error;
    return data;
  },

  updateUser: async (email: string, userData: any) => {
    const { data, error } = await supabase.from('profiles').update(userData).eq('email', email).select().maybeSingle();
    if (error) throw error;
    return data;
  },

  deleteUser: async (email: string) => {
    const { error } = await supabase.from('profiles').delete().eq('email', email);
    if (error) throw error;
    return { success: true };
  },

  getAllOrders: async () => {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    return data || [];
  },

  getOrderById: async (orderId: string) => {
    const { data } = await supabase.from('orders').select('*').eq('id', orderId).maybeSingle();
    return data;
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    const { data, error } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', orderId).select().maybeSingle();
    if (error) throw error;
    return data;
  },

  deleteOrder: async (orderId: string) => {
    const { error } = await supabase.from('orders').delete().eq('id', orderId);
    if (error) throw error;
    return { success: true };
  },

  // CMS sections
  getCmsSection: async (section: string) => {
    const { data } = await supabase.from('cms_sections').select('content').eq('section', section).maybeSingle();
    return data?.content ?? null;
  },

  saveCmsSection: async (section: string, content: any) => {
    const { error } = await supabase.from('cms_sections').upsert({ section, content, updated_at: new Date().toISOString() }, { onConflict: 'section' });
    if (error) throw error;
    return { success: true };
  },
};

export default api;
