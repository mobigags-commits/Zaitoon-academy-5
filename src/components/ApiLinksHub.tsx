import React, { useEffect, useMemo, useState } from 'react';
import {
  Globe,
  ShieldCheck,
  Server,
  Link2,
  Search,
  Copy,
  Check,
  Play,
  RefreshCw,
  ExternalLink,
  X
} from 'lucide-react';
import { PageId } from '../types';
import { apiClient, SecurityStatusReport } from '../utils/apiClient';

interface ApiLinksHubProps {
  onNavigate?: (page: PageId) => void;
}

interface LinkPageItem {
  id: string;
  label: string;
  path: string;
  group: string;
  url: string;
  count?: number;
}

interface DeepLinkItem {
  label: string;
  path: string;
  url: string;
}

interface ApiRouteItem {
  group: string;
  method: string;
  path: string;
  description: string;
  url: string;
}

interface DirectoryResponse {
  academy: string;
  baseUrl: string;
  totalRegisteredRoutes: number;
  seo: Record<string, string>;
  pages: LinkPageItem[];
  facultyDeepLinks: DeepLinkItem[];
  apis: ApiRouteItem[];
}

export const ApiLinksHub: React.FC<ApiLinksHubProps> = ({ onNavigate }) => {
  const [directory, setDirectory] = useState<DirectoryResponse | null>(null);
  const [security, setSecurity] = useState<SecurityStatusReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState<'apis' | 'pages' | 'faculties' | 'seo'>('apis');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [pingStates, setPingStates] = useState<Record<string, { status: number; ms: number; ok: boolean } | 'loading'>>({});
  const [previewPayload, setPreviewPayload] = useState<{ title: string; status: number; ms: number; body: string } | null>(null);

  const loadHub = async () => {
    setLoading(true);
    try {
      const [dirRes, secRes] = await Promise.all([
        apiClient.getLinksDirectory(),
        apiClient.getSecurityStatus()
      ]);
      setDirectory(dirRes);
      setSecurity(secRes);
    } catch {
      // ignore transient error; user can retry
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHub();
  }, []);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrl(text);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const handlePing = async (api: ApiRouteItem) => {
    const isDynamic = api.path.includes(':');
    if (isDynamic) return;
    setPingStates((prev) => ({ ...prev, [api.path]: 'loading' }));
    const start = performance.now();
    try {
      const res = await fetch(api.path);
      const ms = Math.round(performance.now() - start);
      const text = await res.text();
      setPingStates((prev) => ({
        ...prev,
        [api.path]: { status: res.status, ms, ok: res.ok }
      }));
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // leave plain text (CSV/XML)
      }
      setPreviewPayload({
        title: `GET ${api.path}`,
        status: res.status,
        ms,
        body: pretty.slice(0, 6000)
      });
    } catch {
      const ms = Math.round(performance.now() - start);
      setPingStates((prev) => ({
        ...prev,
        [api.path]: { status: 0, ms, ok: false }
      }));
    }
  };

  const handleOpenInternal = (pageId: string, fullPath: string) => {
    if (!onNavigate) return;
    if (fullPath.includes('?')) {
      const [base, qs] = fullPath.split('?');
      if (base === '/degrees') {
        const sp = new URLSearchParams(qs);
        onNavigate('degrees');
        window.history.pushState({ pageId: 'degrees' }, '', fullPath);
        setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent('zra-degree-filter', {
              detail: {
                faculty: sp.get('faculty') || 'All',
                level: sp.get('level') || 'All'
              }
            })
          );
        }, 40);
        return;
      }
    }
    onNavigate(pageId as PageId);
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredApis = useMemo(() => {
    const list = directory?.apis || [];
    if (!q) return list;
    return list.filter((a) =>
      `${a.group} ${a.method} ${a.path} ${a.description}`.toLowerCase().includes(q)
    );
  }, [directory, q]);

  const filteredPages = useMemo(() => {
    const list = directory?.pages || [];
    if (!q) return list;
    return list.filter((p) =>
      `${p.group} ${p.label} ${p.path}`.toLowerCase().includes(q)
    );
  }, [directory, q]);

  const filteredFaculties = useMemo(() => {
    const list = directory?.facultyDeepLinks || [];
    if (!q) return list;
    return list.filter((f) => `${f.label} ${f.path}`.toLowerCase().includes(q));
  }, [directory, q]);

  const seoEntries = useMemo(() => {
    const seo = directory?.seo || {};
    return Object.entries(seo).filter(([k, v]) => !q || `${k} ${v}`.toLowerCase().includes(q));
  }, [directory, q]);

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-5 text-xs">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h4 className="text-base font-black text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-sky-400" />
            <span>Complete HTTPS, APIs & Website Links Hub</span>
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Har option aur feature ke live HTTPS endpoints, OpenAPI 3.0 schema, SEO files aur direct links aik jagah se test aur copy karein.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search API, page, link..."
              className="pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs w-52"
            />
          </div>
          <button
            type="button"
            onClick={loadHub}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Live HTTPS & Coverage Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400" /> HTTPS / HSTS
          </p>
          <p className="text-sm font-black text-emerald-400 mt-1">
            {security?.https?.forceRedirectInProduction ? 'Enforced + Preload' : 'Ready'}
          </p>
          <p className="text-[10px] text-slate-500 font-mono truncate">
            {security?.https?.detectedProtocol?.toUpperCase() || 'HTTPS'} • Trust Proxy ON
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
            <Server className="w-3 h-3 text-sky-400" /> REST APIs
          </p>
          <p className="text-sm font-black text-sky-400 mt-1">
            {directory?.totalRegisteredRoutes || security?.api?.totalEndpoints || 0} Endpoints
          </p>
          <p className="text-[10px] text-slate-500">
            {directory?.apis?.length || 0} documented groups
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
            <Link2 className="w-3 h-3 text-amber-400" /> Website Pages
          </p>
          <p className="text-sm font-black text-amber-400 mt-1">
            {directory?.pages?.length || 0} Pages
          </p>
          <p className="text-[10px] text-slate-500">
            + {directory?.facultyDeepLinks?.length || 0} degree deep links
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
            <Globe className="w-3 h-3 text-emerald-400" /> SEO & OpenAPI
          </p>
          <p className="text-sm font-black text-white mt-1">40 Sitemap URLs</p>
          <a
            href="/api/openapi.json"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-sky-400 hover:underline font-mono"
          >
            GET /api/openapi.json
          </a>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'apis', label: `All REST APIs (${filteredApis.length})` },
          { id: 'pages', label: `All Website Pages (${filteredPages.length})` },
          { id: 'faculties', label: `College, Arts & Science Links (${filteredFaculties.length})` },
          { id: 'seo', label: `HTTPS, SEO & OpenAPI (${seoEntries.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveView(t.id as any)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-all ${
              activeView === t.id
                ? 'bg-sky-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* APIs Table */}
      {activeView === 'apis' && (
        <div className="overflow-x-auto max-h-[420px] overflow-y-auto pr-1">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-950 z-10">
              <tr className="border-b border-slate-800 text-[10px] uppercase text-slate-500">
                <th className="py-2 pr-3">Module</th>
                <th className="py-2 pr-3">Method</th>
                <th className="py-2 pr-3">Endpoint</th>
                <th className="py-2 pr-3">Description</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredApis.map((api) => {
                const ping = pingStates[api.path];
                const canPing = api.method.startsWith('GET') && !api.path.includes(':');
                return (
                  <tr key={`${api.group}-${api.path}`} className="hover:bg-slate-900/60">
                    <td className="py-2 pr-3 text-slate-400 whitespace-nowrap">{api.group}</td>
                    <td className="py-2 pr-3 font-mono text-[10px] text-amber-300 whitespace-nowrap">{api.method}</td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-sky-300 whitespace-nowrap">{api.path}</td>
                    <td className="py-2 pr-3 text-slate-300">{api.description}</td>
                    <td className="py-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {ping && ping !== 'loading' && (
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              ping.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {ping.status} • {ping.ms}ms
                          </span>
                        )}
                        {canPing && (
                          <button
                            type="button"
                            onClick={() => handlePing(api)}
                            className="px-2 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3" /> Test
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopy(api.url)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                          title="Copy full HTTPS URL"
                        >
                          {copiedUrl === api.url ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        {canPing && (
                          <a
                            href={api.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300"
                            title="Open JSON"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* All Pages Grid */}
      {activeView === 'pages' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
          {filteredPages.map((p) => (
            <div key={p.id} className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-white truncate">{p.label}</p>
                <p className="text-[10px] font-mono text-slate-400 truncate">
                  {p.path} {p.count !== undefined ? `• ${p.count} items` : ''} • {p.group}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => handleOpenInternal(p.id, p.path)}
                    className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer"
                  >
                    Open
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleCopy(p.url)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title="Copy HTTPS URL"
                >
                  {copiedUrl === p.url ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Faculty / College / Arts / Science Deep Links */}
      {activeView === 'faculties' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filteredFaculties.map((f) => (
            <div key={f.path} className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-white truncate">{f.label}</p>
                <p className="text-[10px] font-mono text-sky-300 truncate">{f.path}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => handleOpenInternal('degrees', f.path)}
                    className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
                  >
                    Open
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleCopy(f.url)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  {copiedUrl === f.url ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SEO, PWA & OpenAPI Links */}
      {activeView === 'seo' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {seoEntries.map(([key, url]) => (
            <div key={key} className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-emerald-300 uppercase text-[10px]">{key}</p>
                <p className="text-[11px] font-mono text-slate-200 truncate">{url}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(url)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  {copiedUrl === url ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <a
                  href={new URL(url).pathname}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold"
                >
                  Open
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live API Response Preview Modal */}
      {previewPayload && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-sky-500/40 rounded-3xl max-w-2xl w-full max-h-[82vh] flex flex-col p-5 gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h5 className="font-mono font-bold text-sky-300 text-sm">{previewPayload.title}</h5>
                <p className="text-[11px] text-slate-400">
                  HTTP <strong className={previewPayload.status < 400 ? 'text-emerald-400' : 'text-rose-400'}>{previewPayload.status}</strong> • {previewPayload.ms} ms
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPayload(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="flex-1 overflow-auto p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-emerald-200 font-mono whitespace-pre-wrap break-words">
              {previewPayload.body}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
