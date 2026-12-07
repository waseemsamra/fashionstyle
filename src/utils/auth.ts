import { supabase } from '@/lib/supabase';

export const checkAdminAccess = async (): Promise<boolean> => {
  try {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return false;

    const email = user.email || localStorage.getItem('user_email') || '';
    const adminEmails = ['waseemsamra@gmail.com', 'admin@fashionstore.com', 'admin@example.com'];
    const isAdminEmail = adminEmails.some((e) =>
      email.toLowerCase() === e.toLowerCase() ||
      email.toLowerCase().includes(e.split('@')[0].toLowerCase())
    );
    if (isAdminEmail) return true;

    const role = (user.user_metadata as any)?.role || (user.app_metadata as any)?.role;
    if (role === 'admin') return true;

    // Check profiles table
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    if (profile?.role === 'admin') return true;

    return false;
  } catch (err) {
    console.error('❌ Admin access check failed:', err);
    return false;
  }
};

export const getUserGroups = async (): Promise<string[]> => {
  try {
    const { data } = await supabase.auth.getSession();
    const role = (data.session?.user?.user_metadata as any)?.role;
    return role ? [role] : [];
  } catch {
    return [];
  }
};
