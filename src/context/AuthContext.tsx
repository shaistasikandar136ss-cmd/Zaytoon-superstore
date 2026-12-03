import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Profile } from '../types';

interface AuthContextValue {
  loading: boolean;
  isSupabaseReady: boolean;
  isAdmin: boolean;
  isDemoPreviewAdmin: boolean;
  profile: Profile | null;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  enterDemoPreviewAdmin: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isDemoPreviewAdmin, setIsDemoPreviewAdmin] = useState(false);

  const loadProfile = useCallback(async (userId: string, email: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      setProfile({
        id: userId,
        email,
        full_name: '',
        role: 'customer',
      });
      return;
    }
    setProfile(data as Profile);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const session = data.session;
      if (session?.user) {
        loadProfile(session.user.id, session.user.email || '').finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void loadProfile(session.user.id, session.user.email || '');
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error?: string }> => {
      if (!isSupabaseConfigured || !supabase) {
        return { error: 'Supabase environment variables are not configured yet.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        return { error: error?.message || 'Invalid email or password.' };
      }

      const { data: profData, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profErr || !profData || (profData as Profile).role !== 'admin') {
        await supabase.auth.signOut();
        setProfile(null);
        return {
          error:
            'Access denied. This account does not have the admin role in public.profiles.',
        };
      }

      setProfile(profData as Profile);
      return {};
    },
    []
  );

  const enterDemoPreviewAdmin = useCallback(() => {
    if (!isSupabaseConfigured) {
      setIsDemoPreviewAdmin(true);
      setProfile({
        id: 'preview-admin',
        email: 'shaista.sikandar136.ss@gmail.com',
        full_name: 'Store Owner (Local Preview)',
        role: 'admin',
      });
    }
  }, []);

  const signOut = useCallback(async () => {
    setIsDemoPreviewAdmin(false);
    setProfile(null);
    if (supabase) {
      await supabase.auth.signOut();
    }
  }, []);

  const isAdmin =
    (isSupabaseConfigured && profile?.role === 'admin') ||
    (!isSupabaseConfigured && isDemoPreviewAdmin);

  return (
    <AuthContext.Provider
      value={{
        loading,
        isSupabaseReady: isSupabaseConfigured,
        isAdmin,
        isDemoPreviewAdmin,
        profile,
        signIn,
        enterDemoPreviewAdmin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
