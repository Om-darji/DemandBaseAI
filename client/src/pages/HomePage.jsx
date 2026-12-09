import { useEffect, useState } from 'react';
import { fetchHealthStatus } from '../services/apiClient';

export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHealth() {
      try {
        const result = await fetchHealthStatus();
        if (active) {
          setHealth(result?.data || null);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.error?.message || err.message || 'API unreachable');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHealth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Phase 1 Foundation
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">MarketPulse</h1>
            <p className="mt-1 text-sm text-slate-600">
              AI-Powered B2B Sales &amp; Marketing Intelligence Platform
            </p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            GemCraft ERP Demo
          </span>
        </div>

        <section className="mt-6">
          <h2 className="text-sm font-semibold text-slate-800">Backend Connectivity</h2>
          {loading && <p className="mt-2 text-sm text-slate-500">Checking API health...</p>}
          {!loading && error && (
            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              API status unavailable: {error}
            </div>
          )}
          {!loading && health && (
            <dl className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs font-medium text-slate-500">API Status</dt>
                <dd className="mt-1 text-base font-semibold text-emerald-700">{health.status}</dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs font-medium text-slate-500">Environment</dt>
                <dd className="mt-1 text-base font-semibold text-slate-900">
                  {health.environment}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs font-medium text-slate-500">Database</dt>
                <dd className="mt-1 text-base font-semibold text-slate-900">
                  {health.database?.status || 'unknown'}
                </dd>
              </div>
            </dl>
          )}
        </section>
      </div>
    </main>
  );
}
