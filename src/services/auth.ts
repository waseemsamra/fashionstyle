import { supabase } from '@/lib/supabase';

export const authService = {
  signup: async (email: string, password: string, name?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: name || email.split('@')[0], role: 'customer' } },
    });
    if (error) throw error;
    // Ensure profile row
    try {
      await supabase.from('profiles').upsert({
        id: data.user?.id,
        email,
        first_name: name?.split(' ')[0] || '',
        last_name: name?.split(' ')[1] || '',
        role: 'customer',
        status: 'active',
      });
    } catch (e) {
      console.log('⚠️ Profile upsert skipped:', (e as any)?.message);
    }
    localStorage.setItem('user_email', email);
    return data;
  },

  signin: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.session) {
      localStorage.setItem('jwt_token', data.session.access_token);
      localStorage.setItem('user_email', email);
      if (data.session.refresh_token) localStorage.setItem('refreshToken', data.session.refresh_token);
    }
    // Ensure profile row
    try {
      await supabase.from('profiles').upsert({
        id: data.user?.id,
        email,
        role: 'customer',
        status: 'active',
      }, { onConflict: 'id' });
    } catch (e) {
      console.log('⚠️ Profile upsert skipped:', (e as any)?.message);
    }
    return data;
  },

  forgotPassword: async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
    return { message: 'Reset email sent' };
  },

  confirmPassword: async (_email: string, _code: string, newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return { message: 'Password updated' };
  },

  getToken: (): string | null => localStorage.getItem('jwt_token'),

  getUserEmail: (): string | null => localStorage.getItem('user_email'),

  signOut: async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user_email');
    localStorage.removeItem('adminAuthenticated');
    localStorage.removeItem('adminEmail');
  },

  isAuthenticated: (): boolean => !!localStorage.getItem('jwt_token'),
};

export default authService;
