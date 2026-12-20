import type * as React from 'react'
import { ErrorState } from '@/components/ui/states'

export const ConfigErrorPage: React.FC = () => (
  <div className="mx-auto max-w-2xl px-4 py-24">
    <ErrorState
      title="The archives are sealed"
      message="Supabase is not configured. Copy .env.example to .env.local, fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then restart the dev server."
    />
  </div>
)
