import { Link } from 'react-router-dom';
import { Database, HeartPulse } from 'lucide-react';
import { isConfigured } from '../lib/supabase';

export default function SetupBanner() {
  if (isConfigured) return null;
  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Database size={18} />
        </span>
        <div className="text-sm leading-relaxed text-amber-900">
          <p className="font-bold">Database not connected in this preview session</p>
          <p className="mt-1">
            The LifeLink database exists and contains all demo data (6 fictional patients,
            staff accounts, logs). The connection file was lost when this session restarted,
            so live pages will show a connection notice instead of data. Reconnecting the
            Supabase environment variables for this project restores everything — no data was
            deleted.
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs">
            <HeartPulse size={13} /> You can still explore the page layouts and navigation.
          </p>
        </div>
      </div>
    </div>
  );
}
