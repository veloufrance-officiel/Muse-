import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    define: {
      __SUPABASE_URL__: JSON.stringify(env.EXPO_PUBLIC_SUPABASE_URL || ''),
      __SUPABASE_ANON_KEY__: JSON.stringify(env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''),
    },
  };
});
