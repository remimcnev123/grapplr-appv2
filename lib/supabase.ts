import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Supabase credentials
const supabaseUrl = 'https://dzhskzwfvshitmfkmldy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6aHNrendmdnNoaXRtZmttbGR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4MDIxNzUsImV4cCI6MjA3NjM3ODE3NX0.scXbIoU0VB7ZisOKZF4zwl2GexJOroGsz3OmJ7C6WLs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
