import React, { useState, useEffect, useCallback } from 'react';
import { taskApi, userApi } from '../services/api';
import { Search, X, ClipboardList, Users, Filter } from 'lucide-react';
import useAuthStore from '../store/authStore';
import DeadlineTimer from './DeadlineTimer';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
};

const SearchView = () => {
  const { user } = useAuthStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ tasks: [], users: [] });
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState('all'); // all | tasks | users

  const performSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setResults({ tasks: [], users: [] });
      return;
    }
    setLoading(true);
    try {
      const promises = [];
      // Role based restriction: Employees shouldn't search all users globally unless allowed?
      // For now, let's keep it as is but style it better.
      if (searchType === 'all' || searchType === 'tasks') {
        promises.push(taskApi.getAll({ search: q }));
      } else {
        promises.push(Promise.resolve({ data: { data: [] } }));
      }
      
      if (searchType === 'all' || searchType === 'users') {
        promises.push(userApi.getAll());
      } else {
        promises.push(Promise.resolve({ data: { data: [] } }));
      }

      const [taskRes, userRes] = await Promise.all(promises);

      const allUsers = userRes.data.data || [];
      const filteredUsers = q
        ? allUsers.filter(u =>
            u.name?.toLowerCase().includes(q.toLowerCase()) ||
            u.email?.toLowerCase().includes(q.toLowerCase()) ||
            u.department?.toLowerCase().includes(q.toLowerCase())
          )
        : [];

      setResults({
        tasks: taskRes.data.data || [],
        users: filteredUsers,
      });
    } catch (err) {
      setResults({ tasks: [], users: [] });
    } finally {
      setLoading(false);
    }
  }, [searchType]);

  // Debounced search: fire after 350ms of no typing
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(query);
    }, 350);
    return () => clearTimeout(timer);
  }, [query, performSearch]);

  const totalResults = results.tasks.length + results.users.length;

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Search Header */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/20 dark:shadow-none overflow-hidden">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Search size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">Global Intelligence</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Search across {user.role} workspace</p>
            </div>
          </div>
          
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Query tasks, operative names, departments..."
              className="w-full pl-14 pr-12 py-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all text-lg"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors">
                <X size={20} />
              </button>
            )}
          </div>

          {/* Type filters */}
          <div className="flex items-center gap-3 mt-6">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 mr-2">
              <Filter size={14} /> Filter By:
            </span>
            {['all', 'tasks', 'users'].map(t => (
              <button
                key={t}
                onClick={() => setSearchType(t)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                  searchType === t
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                {t}
              </button>
            ))}
            {query && !loading && (
              <span className="ml-auto text-xs text-slate-400 font-bold">
                {totalResults} result{totalResults !== 1 ? 's' : ''} found
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 animate-pulse">
          <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mb-4" />
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Scanning Core Database...</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && !query && (
        <div className="text-center py-32 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem]">
          <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
            <Search size={40} className="text-slate-300 dark:text-slate-700" />
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Ready for Query</h3>
          <p className="text-slate-400 font-medium max-w-xs mx-auto">Access the global terminal logs by entering a keyword above.</p>
        </div>
      )}

      {!loading && query && totalResults === 0 && (
        <div className="text-center py-32 bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border border-slate-200 dark:border-slate-800">
          <div className="w-24 h-24 bg-red-50 dark:bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-red-500">
            <X size={40} />
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white mb-2">No matching intelligence</p>
          <p className="text-slate-500 font-medium">The query "{query}" returned 0 results from the core.</p>
        </div>
      )}

      {/* Task Results */}
      {!loading && results.tasks.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/10 dark:shadow-none overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center">
                   <ClipboardList size={18} />
                </div>
                <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-widest text-sm">Task Records</h3>
             </div>
             <span className="bg-indigo-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full">{results.tasks.length}</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {results.tasks.map(t => (
              <div key={t._id} className="flex flex-col md:flex-row md:items-center gap-4 px-8 py-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-black text-slate-900 dark:text-white text-lg group-hover:text-indigo-600 transition-colors">{t.title}</p>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md ${STATUS_BADGE[t.status] || 'bg-slate-100 text-slate-600'}`}>
                      {t.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <span>{t.department}</span>
                    <span className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></span>
                    <span>Assigned to: <span className="text-slate-600 dark:text-slate-300">{t.assignedTo?.name || 'Unassigned'}</span></span>
                  </div>
                </div>
                <div className="shrink-0">
                  <DeadlineTimer deadline={t.deadline} status={t.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User Results */}
      {!loading && results.users.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/10 dark:shadow-none overflow-hidden mt-8">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center">
                   <Users size={18} />
                </div>
                <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-widest text-sm">Operative Profiles</h3>
             </div>
             <span className="bg-purple-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full">{results.users.length}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-y divide-slate-100 dark:divide-slate-800">
            {results.users.map(u => (
              <div key={u._id} className="flex items-center gap-4 px-8 py-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <img
                  src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.email}`}
                  className="w-14 h-14 rounded-2xl border-2 border-white dark:border-slate-800 shadow-md shrink-0"
                  alt={u.name}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-black text-slate-900 dark:text-white text-base">{u.name}</p>
                  <p className="text-xs text-slate-500 font-medium mb-2">{u.email}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md">
                      {u.role}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md">
                      {u.department}
                    </span>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                      u.status === 'active' ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                      : u.status === 'pending_approval' ? 'bg-amber-100 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-100 text-slate-500'
                    }`}>
                      {u.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchView;
