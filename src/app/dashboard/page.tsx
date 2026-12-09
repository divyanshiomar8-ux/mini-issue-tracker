'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Trash2, Edit2, LogOut, Check, X } from 'lucide-react';

interface Issue {
  _id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Create Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [status, setStatus] = useState<'Open' | 'In Progress' | 'Resolved'>('Open');
  const [creating, setCreating] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    priority: 'Medium' as 'Low' | 'Medium' | 'High',
    status: 'Open' as 'Open' | 'In Progress' | 'Resolved',
  });

  const fetchIssues = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);

      const res = await fetch(`/api/issues?${params.toString()}`);
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      setIssues(data.issues || []);
    } catch {
      setError('Failed to load issues');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, router]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, priority, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create issue');
      } else {
        setTitle('');
        setDescription('');
        setPriority('Medium');
        setStatus('Open');
        fetchIssues();
      }
    } catch {
      setError('Network error');
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (issue: Issue) => {
    setEditingId(issue._id);
    setEditForm({
      title: issue.title,
      description: issue.description,
      priority: issue.priority,
      status: issue.status,
    });
  };

  const handleUpdate = async (id: string) => {
    try {
      const res = await fetch(`/api/issues/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        setEditingId(null);
        fetchIssues();
      }
    } catch {
      setError('Failed to update issue');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this issue?')) return;
    try {
      const res = await fetch(`/api/issues/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setIssues((prev) => prev.filter((item) => item._id !== id));
      }
    } catch {
      setError('Failed to delete issue');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const priorityBadge = (p: string) => {
    if (p === 'High') return 'bg-red-500/15 text-red-400 border-red-500/30';
    if (p === 'Medium') return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  };

  const statusBadge = (s: string) => {
    if (s === 'Resolved') return 'bg-emerald-500/15 text-emerald-400';
    if (s === 'In Progress') return 'bg-blue-500/15 text-blue-400';
    return 'bg-slate-700 text-slate-300';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Mini Issue Tracker</h1>
            <p className="text-xs text-slate-400">Personal Workspace</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Create New Issue Form */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-400" />
            Create New Issue
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                required
                placeholder="Issue Title (e.g., Fix login redirect)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="md:col-span-1 px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
              />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                className="px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
              >
                <option value="Low">Priority: Low</option>
                <option value="Medium">Priority: Medium</option>
                <option value="High">Priority: High</option>
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Open' | 'In Progress' | 'Resolved')}
                className="px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
              >
                <option value="Open">Status: Open</option>
                <option value="In Progress">Status: In Progress</option>
                <option value="Resolved">Status: Resolved</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Describe the issue in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-indigo-500 text-sm"
            />
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium transition disabled:opacity-50"
            >
              {creating ? 'Adding...' : 'Add Issue'}
            </button>
          </form>
        </section>

        {/* Search & Filters */}
        <section className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search issues by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-800 focus:outline-none focus:border-indigo-500 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </section>

        {/* Issues List */}
        <section className="space-y-4">
          {loading ? (
            <p className="text-slate-400 text-center py-8">Loading your issues...</p>
          ) : issues.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-2xl">
              <p className="text-slate-400">No issues found. Create your first issue above!</p>
            </div>
          ) : (
            issues.map((issue) => (
              <div
                key={issue._id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 transition hover:border-slate-700"
              >
                {editingId === issue._id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
                    />
                    <div className="flex flex-wrap gap-3 items-center justify-between">
                      <div className="flex gap-2">
                        <select
                          value={editForm.priority}
                          onChange={(e) =>
                            setEditForm({ ...editForm, priority: e.target.value as 'Low' | 'Medium' | 'High' })
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                        <select
                          value={editForm.status}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              status: e.target.value as 'Open' | 'In Progress' | 'Resolved',
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs"
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(issue._id)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium"
                        >
                          <Check className="w-3.5 h-3.5" /> Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs"
                        >
                          <X className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-base text-white">{issue.title}</h3>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full border ${priorityBadge(
                            issue.priority
                          )}`}
                        >
                          {issue.priority}
                        </span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full ${statusBadge(issue.status)}`}>
                          {issue.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">{issue.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => startEdit(issue)}
                        title="Edit Issue"
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(issue._id)}
                        title="Delete Issue"
                        className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}