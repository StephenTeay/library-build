import React, { useState, useEffect, useCallback } from 'react';
import {
  FileCode2,
  Terminal,
  Database,
  FileText,
  PlayCircle,
  Globe,
  Search,
  Building2,
  FolderOpen,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { AggregatorItem } from '../types';
import { UniversalReaderModal } from '../components/UniversalReaderModal';

interface CuratedResource {
  title: string;
  category: string;
  description: string;
  url: string;
  provider?: string;
}

interface InstitutionalResourceItem {
  id: string;
  course_id: number;
  course_code: string;
  course_title: string;
  department_id: string | number;
  department_code?: string;
  title: string;
  description?: string;
  resource_type: string;
  format?: string;
  r2_key?: string;
  external_url?: string;
  size_bytes?: number;
  uploader_name?: string;
  created_at: string;
}

type MainTab = 'INSTITUTIONAL' | 'GLOBAL_LIVE' | 'CURATED';
type PlatformFilter = 'all' | 'arxiv' | 'google_books' | 'open_library' | 'gutenberg' | 'news';

const QUICK_TOPICS = [
  'Machine Learning',
  'Calculus & Linear Algebra',
  'Probability & Statistics',
  'Data Science & Python',
  'Microeconomics',
  'Algorithms & Data Structures',
  'Computer Networks',
];

export const OpenResources: React.FC = () => {
  const [activeMainTab, setActiveMainTab] = useState<MainTab>('INSTITUTIONAL');

  // --- TAB 1: Institutional Holdings State ---
  const [instSearchQuery, setInstSearchQuery] = useState('');
  const [instDeptFilter, setInstDeptFilter] = useState('');
  const [instTypeFilter, setInstTypeFilter] = useState('');
  const [instPage, setInstPage] = useState(1);
  const [instResources, setInstResources] = useState<InstitutionalResourceItem[]>([]);
  const [instPagination, setInstPagination] = useState({
    page: 1,
    limit: 24,
    total: 0,
    totalPages: 1,
  });
  const [instLoading, setInstLoading] = useState(false);

  // --- TAB 2: Live Query State ---
  const [liveQuery, setLiveQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformFilter>('all');
  const [liveResults, setLiveResults] = useState<AggregatorItem[]>([]);
  const [liveSearching, setLiveSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // --- TAB 3: Curated Departmental Hub State ---
  const [department, setDepartment] = useState('CS');
  const [curatedList, setCuratedList] = useState<CuratedResource[]>([]);
  const [curatedLoading, setCuratedLoading] = useState(false);

  // In-UI Universal Reader State
  const [activeReaderItem, setActiveReaderItem] = useState<AggregatorItem | null>(null);

  // Fetch Institutional Resources
  const fetchInstitutionalResources = useCallback(async (page = 1) => {
    setInstLoading(true);
    try {
      const params = new URLSearchParams();
      if (instSearchQuery.trim()) params.append('q', instSearchQuery.trim());
      if (instDeptFilter) params.append('department_id', instDeptFilter);
      if (instTypeFilter) params.append('type', instTypeFilter);
      params.append('page', page.toString());
      params.append('limit', '24');

      const res = await api.get<{
        resources: InstitutionalResourceItem[];
        pagination: { page: number; limit: number; total: number; totalPages: number };
      }>(`/resources?${params.toString()}`);

      setInstResources(res.resources || []);
      if (res.pagination) {
        setInstPagination(res.pagination);
      }
    } catch (err) {
      console.warn('Failed to load institutional offerings', err);
    } finally {
      setInstLoading(false);
    }
  }, [instSearchQuery, instDeptFilter, instTypeFilter]);

  useEffect(() => {
    if (activeMainTab === 'INSTITUTIONAL') {
      fetchInstitutionalResources(instPage);
    }
  }, [activeMainTab, instDeptFilter, instTypeFilter, instPage, fetchInstitutionalResources]);

  // Fetch Curated
  useEffect(() => {
    const fetchCurated = async () => {
      setCuratedLoading(true);
      try {
        const res = await api.get<{ resources: CuratedResource[] }>(`/aggregator/curated?dept=${department}`);
        setCuratedList(res.resources || []);
      } catch (err) {
        console.warn('Failed to load curated resources', err);
      } finally {
        setCuratedLoading(false);
      }
    };

    if (activeMainTab === 'CURATED') {
      fetchCurated();
    }
  }, [department, activeMainTab]);

  const executeLiveSearch = async (queryText: string, platform: PlatformFilter) => {
    if (!queryText.trim()) return;

    setLiveSearching(true);
    setHasSearched(true);
    try {
      const res = await api.get<{ results: AggregatorItem[] }>(
        `/aggregator/live-search?q=${encodeURIComponent(queryText)}&platform=${platform}`
      );
      setLiveResults(res.results || []);
    } catch (err) {
      console.warn('Live aggregator query failed', err);
      try {
        const fallbackRes = await api.get<{ results: any[] }>(`/aggregator/query?q=${encodeURIComponent(queryText)}`);
        const mappedFallback: AggregatorItem[] = (fallbackRes.results || []).map((r, i) => ({
          id: `fallback_${i}`,
          source: r.source || 'Curated Hub',
          title: r.title,
          description: r.description,
          authors: r.authorsOrOwner,
          readerType: r.readerType || 'external',
          readUrl: r.readUrl || r.url,
          externalUrl: r.url,
        }));
        setLiveResults(mappedFallback);
      } catch {
        setLiveResults([]);
      }
    } finally {
      setLiveSearching(false);
    }
  };

  const handleLiveSearch = (e: React.FormEvent) => {
    e.preventDefault();
    executeLiveSearch(liveQuery, selectedPlatform);
  };

  const handleQuickTopic = (topic: string) => {
    setLiveQuery(topic);
    executeLiveSearch(topic, selectedPlatform);
  };

  const handlePlatformChange = (platform: PlatformFilter) => {
    setSelectedPlatform(platform);
    if (liveQuery.trim()) {
      executeLiveSearch(liveQuery, platform);
    }
  };

  const handleInstSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInstPage(1);
    fetchInstitutionalResources(1);
  };

  const openInstInReader = (item: InstitutionalResourceItem) => {
    const isPdf = Boolean(item.external_url?.endsWith('.pdf') || item.format === 'PDF');

    const mappedItem: AggregatorItem = {
      id: item.id,
      source: 'Curated Hub',
      title: `[${item.course_code}] ${item.title}`,
      description: item.description || `${item.course_title} instructional holding`,
      authors: item.uploader_name || 'Department Faculty',
      readerType: isPdf ? 'pdf' : 'external',
      readUrl: item.external_url || `/api/resources/${item.id}/download`,
      externalUrl: item.external_url || `/api/resources/${item.id}/download`,
    };
    setActiveReaderItem(mappedItem);
  };

  const getSourceBadgeColor = (source: string) => {
    switch (source) {
      case 'arXiv':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Google Books':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'Open Library':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'Project Gutenberg':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'Academic & Tech News':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const getInstBadge = (type: string) => {
    switch (type) {
      case 'NOTEBOOK':
        return { label: 'Jupyter Notebook', icon: '📓', bg: 'bg-amber-50 text-amber-900 border-amber-300' };
      case 'SPREADSHEET':
        return { label: 'Spreadsheet Model', icon: '📊', bg: 'bg-emerald-50 text-emerald-900 border-emerald-300' };
      case 'TOPOLOGY':
        return { label: 'Topology Lab', icon: '🔌', bg: 'bg-cyan-50 text-cyan-900 border-cyan-300' };
      case 'CODE':
        return { label: 'Source Code', icon: '💻', bg: 'bg-indigo-50 text-indigo-800 border-indigo-200' };
      case 'DATASET':
        return { label: 'Dataset', icon: '📋', bg: 'bg-purple-50 text-purple-900 border-purple-200' };
      case 'CASE_STUDY':
        return { label: 'Case Study', icon: '📁', bg: 'bg-slate-100 text-slate-800 border-slate-300' };
      case 'VIDEO':
        return { label: 'Video Lecture', icon: '▶', bg: 'bg-rose-50 text-rose-800 border-rose-200' };
      default:
        return { label: 'Document', icon: '📄', bg: 'bg-blue-50 text-blue-800 border-blue-200' };
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm bg-slate-900 text-white tracking-widest uppercase">
            Federated Digital Holdings
          </span>
          <span className="text-xs text-slate-500 font-medium">Federal School of Statistics, Ibadan</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Digital Offerings, Labs & Global Literature Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
          Access the institution&apos;s live-verified catalog of digital learning resources—including Jupyter Notebooks, Python/R codebases, OpenML datasets, arXiv preprints, and YouTube lectures—alongside global open libraries.
        </p>
      </div>

      {/* Main Top Navigation Tabs */}
      <div className="flex gap-2 sm:gap-3 border-b border-slate-200 overflow-x-auto pb-px">
        {[
          { id: 'INSTITUTIONAL', label: 'Institutional Digital Offerings & Labs', icon: Building2, badge: `${instPagination.total.toLocaleString()} Verified` },
          { id: 'GLOBAL_LIVE', label: 'Live Research Preprints & Free Books', icon: Globe, badge: 'arXiv & Google Books' },
          { id: 'CURATED', label: 'Departmental Portals', icon: FolderOpen, badge: 'Curated' },
        ].map((tab) => {
          const isActive = activeMainTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveMainTab(tab.id as MainTab)}
              className={`py-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap flex items-center gap-2 min-h-[44px] cursor-pointer ${
                isActive
                  ? 'border-emerald-800 text-emerald-900 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                  isActive ? 'bg-emerald-100 text-emerald-900 font-bold' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INSTITUTIONAL DIGITAL OFFERINGS & LABS */}
      {activeMainTab === 'INSTITUTIONAL' && (
        <div className="space-y-5">
          {/* Catalog Category Quick Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              { icon: FileCode2, sub: 'Colab & GitHub', label: 'Jupyter Notebooks', type: 'NOTEBOOK' },
              { icon: Terminal, sub: 'Python / R / SQL', label: 'Source Codebases', type: 'CODE' },
              { icon: Database, sub: 'OpenML & CSVs', label: 'Verified Datasets', type: 'DATASET' },
              { icon: FileText, sub: 'arXiv & OpenLib', label: 'Papers & Texts', type: 'DOCUMENT' },
              { icon: PlayCircle, sub: 'oEmbed Verified', label: 'Video Lectures', type: 'VIDEO' },
              { icon: Globe, sub: 'Reset Filter', label: 'All Verified', type: '' },
            ].map((kpi) => {
              const Icon = kpi.icon;
              const isSelected = instTypeFilter === kpi.type;
              return (
                <button
                  key={kpi.label}
                  onClick={() => {
                    setInstTypeFilter(kpi.type);
                    setInstPage(1);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer group ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 text-slate-800'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-emerald-700 group-hover:scale-110 transition-transform'}`} />
                  <div className="text-xs font-bold mt-2 truncate">{kpi.label}</div>
                  <div className={`text-[10px] truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {kpi.sub}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
            <form onSubmit={handleInstSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={instSearchQuery}
                  onChange={(e) => setInstSearchQuery(e.target.value)}
                  placeholder="Search live-verified resources (e.g. regression, neural network, python, statistics)..."
                  className="w-full pl-9 pr-8 py-2.5 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-800"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                {instSearchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setInstSearchQuery('');
                      setInstPage(1);
                    }}
                    className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg font-semibold text-xs sm:text-sm shadow-xs transition-colors shrink-0 min-h-[44px] cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Filter Catalog</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
              {/* Department Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                <span className="font-semibold text-slate-400 text-[11px] shrink-0">Dept:</span>
                {[
                  { id: '', label: 'All Depts' },
                  { id: 'STA', label: 'Statistics' },
                  { id: 'CS', label: 'Comp Science' },
                  { id: 'AI', label: 'Artificial Intel' },
                  { id: 'NCC', label: 'Networking & Cloud' },
                  { id: 'ACC', label: 'Accountancy' },
                  { id: 'BA', label: 'Business Admin' },
                ].map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      setInstDeptFilter(d.id);
                      setInstPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer border ${
                      instDeptFilter === d.id
                        ? 'bg-emerald-900 text-white border-emerald-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {/* Resource Type Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                <span className="font-semibold text-slate-400 text-[11px] shrink-0">Type:</span>
                {[
                  { id: '', label: 'All Types' },
                  { id: 'NOTEBOOK', label: '📓 Notebooks' },
                  { id: 'SPREADSHEET', label: '📊 Spreadsheets' },
                  { id: 'TOPOLOGY', label: '🔌 Topologies' },
                  { id: 'CODE', label: '💻 Code' },
                  { id: 'DATASET', label: '📋 Datasets' },
                  { id: 'DOCUMENT', label: '📄 Documents' },
                  { id: 'VIDEO', label: '▶ Videos' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setInstTypeFilter(t.id);
                      setInstPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer border ${
                      instTypeFilter === t.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Header with Counts & Latency Indicator */}
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
            <span>
              Showing {instResources.length} items of{' '}
              <strong className="text-slate-900 font-mono">{instPagination.total.toLocaleString()}</strong> resources
              {instDeptFilter && ` in ${instDeptFilter}`}
              {instTypeFilter && ` (${instTypeFilter})`}
            </span>
            <span className="text-[11px] text-emerald-800 font-mono">
              Indexed in PostgreSQL with Trigram GIN Search
            </span>
          </div>

          {/* Institutional Grid */}
          {instLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 animate-pulse">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="h-4 w-20 bg-slate-200 rounded"></div>
                  <div className="h-5 w-3/4 bg-slate-200 rounded"></div>
                  <div className="h-10 w-full bg-slate-100 rounded"></div>
                </div>
              ))}
            </div>
          ) : instResources.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl p-12 text-center space-y-2">
              <span className="text-3xl">🔎</span>
              <h3 className="text-base font-bold text-slate-900">No resources found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No institutional materials match the query &ldquo;{instSearchQuery}&rdquo; under the selected department and type filters.
              </p>
              <button
                onClick={() => {
                  setInstSearchQuery('');
                  setInstDeptFilter('');
                  setInstTypeFilter('');
                  setInstPage(1);
                }}
                className="mt-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {instResources.map((res) => {
                const badge = getInstBadge(res.resource_type);
                const colabUrl = res.external_url?.includes('github.com')
                  ? `https://colab.research.google.com/github/${res.external_url.replace('https://github.com/', '')}`
                  : res.external_url;

                return (
                  <div
                    key={res.id}
                    className="academic-card academic-card-interactive p-4 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider border flex items-center gap-1 ${badge.bg}`}>
                          <span>{badge.icon}</span>
                          <span>{badge.label}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-xs bg-slate-100 text-slate-700 border border-slate-200">
                            {res.course_code}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {res.department_code || res.department_id}
                          </span>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2" title={res.title}>
                          {res.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {res.description || `${res.course_title} instructional lab material and holding.`}
                        </p>
                      </div>
                    </div>

                    {/* Action Triggers */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      {/* NOTEBOOK: Colab Button */}
                      {res.resource_type === 'NOTEBOOK' && (
                        <>
                          {colabUrl && (
                            <a
                              href={colabUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors min-h-[36px]"
                              title="Open in Google Colab"
                            >
                              <span>🚀</span>
                              <span>Open Colab</span>
                            </a>
                          )}
                          <button
                            onClick={() => openInstInReader(res)}
                            className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition-colors min-h-[36px] cursor-pointer"
                            title="Inspect in browser"
                          >
                            <span>📖</span>
                          </button>
                        </>
                      )}

                      {/* SPREADSHEET: Model Button */}
                      {res.resource_type === 'SPREADSHEET' && (
                        <a
                          href={res.external_url || `/api/resources/${res.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors min-h-[36px]"
                          title="Open financial/stat model"
                        >
                          <span>📊</span>
                          <span>Open Model</span>
                        </a>
                      )}

                      {/* TOPOLOGY: Launch Lab */}
                      {res.resource_type === 'TOPOLOGY' && (
                        <a
                          href={res.external_url || `/api/resources/${res.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors min-h-[36px]"
                          title="Launch Packet Tracer / Network Lab"
                        >
                          <span>🔌</span>
                          <span>Launch Lab</span>
                        </a>
                      )}

                      {/* DATASET: Download Data */}
                      {res.resource_type === 'DATASET' && (
                        <a
                          href={res.external_url || `/api/resources/${res.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors min-h-[36px]"
                          title="Download dataset archive or CSV"
                        >
                          <span>📥</span>
                          <span>Download CSV</span>
                        </a>
                      )}

                      {/* GENERAL / DOCUMENTS / VIDEOS */}
                      {!['NOTEBOOK', 'SPREADSHEET', 'TOPOLOGY', 'DATASET'].includes(res.resource_type) && (
                        <>
                          <button
                            onClick={() => openInstInReader(res)}
                            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer min-h-[36px]"
                          >
                            <span>{res.resource_type === 'VIDEO' ? '▶' : '📖'}</span>
                            <span>{res.resource_type === 'VIDEO' ? 'Watch in UI' : 'Read in UI'}</span>
                          </button>
                          {res.external_url && (
                            <a
                              href={res.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-lg text-xs transition-colors shrink-0"
                              title="Open original resource URL"
                            >
                              <span>↗</span>
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {instPagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4 px-1">
              <button
                disabled={instPage <= 1}
                onClick={() => setInstPage((prev) => Math.max(1, prev - 1))}
                className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                ← Previous Page
              </button>

              <span className="text-xs text-slate-600 font-medium">
                Page <strong className="text-slate-900 font-mono">{instPage}</strong> of{' '}
                <strong className="text-slate-900 font-mono">{instPagination.totalPages.toLocaleString()}</strong>
              </span>

              <button
                disabled={instPage >= instPagination.totalPages}
                onClick={() => setInstPage((prev) => Math.min(instPagination.totalPages, prev + 1))}
                className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Next Page →
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LIVE GLOBAL RESEARCH & FREE OPEN LITERATURE */}
      {activeMainTab === 'GLOBAL_LIVE' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🔎</span>
                <span>Live Academic & Literature Search</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Instant retrieval across Google Books, arXiv, Open Library, Project Gutenberg, and Academic News.
              </p>
            </div>

            {/* Platform Filter Buttons */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {[
                { id: 'all', label: '🌐 All Sources' },
                { id: 'arxiv', label: '📑 arXiv Papers' },
                { id: 'google_books', label: '📚 Google Books' },
                { id: 'open_library', label: '🏛️ Open Library' },
                { id: 'gutenberg', label: '📖 Gutenberg Books' },
                { id: 'news', label: '📰 Academic News' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => handlePlatformChange(p.id as PlatformFilter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[36px] border ${
                    selectedPlatform === p.id
                      ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input Form */}
          <form onSubmit={handleLiveSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                value={liveQuery}
                onChange={(e) => setLiveQuery(e.target.value)}
                placeholder="Search research papers, books, or articles (e.g. machine learning, calculus, econometrics)..."
                className="w-full pl-9 pr-8 py-2.5 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-800 transition-all"
              />
              <span className="absolute left-3 top-3 text-xs text-slate-400">🔍</span>
              {liveQuery && (
                <button
                  type="button"
                  onClick={() => setLiveQuery('')}
                  className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-slate-600 px-1 py-0.5"
                  title="Clear"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={liveSearching}
              className="px-6 py-2.5 bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg font-semibold text-xs sm:text-sm shadow-xs transition-colors shrink-0 min-h-[44px] cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {liveSearching ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Searching Repositories...</span>
                </>
              ) : (
                <>
                  <span>⚡</span>
                  <span>Search Live</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Topic Suggested Pills */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500 pt-1">
            <span className="font-semibold text-[11px] text-slate-400">Suggested Topics:</span>
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handleQuickTopic(topic)}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Results Area */}
          {liveSearching ? (
            <div className="p-12 text-center space-y-3 animate-pulse">
              <div className="w-10 h-10 border-3 border-emerald-900 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-sm font-semibold text-slate-800">
                Querying arXiv, Google Books, Open Library, Gutenberg & News feeds...
              </p>
              <p className="text-xs text-slate-400">Filtering open-access full-text and verified public domain holdings.</p>
            </div>
          ) : hasSearched && liveResults.length > 0 ? (
            <div className="space-y-3 pt-2">
              <div className="text-xs font-semibold text-slate-500 flex items-center justify-between pb-1 border-b border-slate-100">
                <span>Found {liveResults.length} open research and book results:</span>
                <span className="text-[11px] text-emerald-800 font-medium">All items ready to read directly within the page</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {liveResults.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider border ${getSourceBadgeColor(item.source)}`}>
                          {item.source}
                        </span>
                        {item.published && (
                          <span className="text-[11px] font-mono text-slate-400">
                            {item.published}
                          </span>
                        )}
                      </div>

                      <div className="flex gap-3">
                        {item.thumbnail && (
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="w-14 h-20 object-cover rounded-md border border-slate-200 shrink-0 bg-slate-50"
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        )}
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2" title={item.title}>
                            {item.title}
                          </h3>
                          {item.authors && (
                            <p className="text-xs text-slate-500 font-medium mt-0.5 line-clamp-1">
                              {item.authors}
                            </p>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => setActiveReaderItem(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer min-h-[38px]"
                        title="Open full document directly in the distraction-free reader without leaving this page"
                      >
                        <span>📖</span>
                        <span>Read in UI</span>
                      </button>

                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition-colors shrink-0 flex items-center gap-1 min-h-[38px]"
                        title="Open in new browser tab"
                      >
                        <span>↗</span>
                        <span className="text-[11px] hidden sm:inline">New Tab</span>
                      </a>

                      {(item.source === 'arXiv' || item.readerType === 'pdf') && (
                        <a
                          href={
                            item.readUrl.includes('/api/aggregator/pdf-proxy')
                              ? `${item.readUrl}&download=true`
                              : `/api/aggregator/pdf-proxy?url=${encodeURIComponent(item.readUrl)}&download=true`
                          }
                          download
                          className="px-2.5 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition-colors shrink-0 flex items-center gap-1 min-h-[38px]"
                          title="Download and persist PDF locally"
                        >
                          <span>📥</span>
                          <span className="text-[11px] hidden sm:inline">Download</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : hasSearched && liveResults.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <span className="text-2xl">🔎</span>
              <p className="text-sm font-bold text-slate-800">No matching open materials found for &ldquo;{liveQuery}&rdquo;</p>
              <p className="text-xs text-slate-500">Try broader keywords like &ldquo;statistics&rdquo;, &ldquo;calculus&rdquo;, &ldquo;data structures&rdquo;, or &ldquo;neural networks&rdquo;.</p>
            </div>
          ) : (
            <div className="text-center py-8 bg-slate-50/70 border border-dashed border-slate-200 rounded-xl space-y-1.5">
              <span className="text-xl">📚</span>
              <p className="text-xs font-bold text-slate-800">Ready to explore global academic literature</p>
              <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                Type any topic above or pick a suggested topic to search research preprints, free electronic books, and technology news that open directly within this UI.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CURATED DEPARTMENTAL REPOSITORIES */}
      {activeMainTab === 'CURATED' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🏛️</span>
                <span>Curated Departmental Repositories</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Faculty-vetted official portals, open textbooks, and government statistical datasets.
              </p>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {[
                { code: 'CS', label: 'Computer Science' },
                { code: 'AI', label: 'Artificial Intelligence' },
                { code: 'NCC', label: 'Networking & Cloud' },
                { code: 'STA', label: 'Statistics' },
                { code: 'ACC', label: 'Accountancy' },
                { code: 'BA', label: 'Business Admin' },
              ].map((d) => (
                <button
                  key={d.code}
                  onClick={() => setDepartment(d.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[36px] border ${
                    department === d.code
                      ? 'bg-emerald-900 text-white border-emerald-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {curatedLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="h-4 w-16 bg-slate-200 rounded"></div>
                  <div className="h-5 w-3/4 bg-slate-200 rounded"></div>
                  <div className="h-3 w-full bg-slate-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : curatedList.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-4 text-center">
              No curated links configured for this department yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {curatedList.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:bg-white hover:shadow-xs transition-all space-y-3"
                >
                  <div className="space-y-1.5">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-slate-200 text-slate-700">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60">
                    <button
                      onClick={() => setActiveReaderItem({
                        id: `curated_${idx}`,
                        source: 'Curated Hub',
                        title: item.title,
                        description: item.description,
                        authors: item.provider,
                        category: item.category,
                        readerType: 'external',
                        readUrl: item.url,
                        externalUrl: item.url,
                      })}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2 bg-emerald-900 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[36px]"
                    >
                      <span>📖</span>
                      <span>Read in UI</span>
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-lg text-xs transition-colors shrink-0"
                      title="Launch external portal in new tab"
                    >
                      <span>↗</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* In-UI Universal Reader Modal (Opens on the same page without navigating away) */}
      <UniversalReaderModal
        isOpen={Boolean(activeReaderItem)}
        item={activeReaderItem}
        onClose={() => setActiveReaderItem(null)}
      />
    </div>
  );
};
