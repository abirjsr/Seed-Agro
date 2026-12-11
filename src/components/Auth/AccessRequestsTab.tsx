import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  UserPlus,
  RefreshCw,
  Trash2,
  Mail,
  Lock
} from 'lucide-react';
import { AUTHORIZED_EMAIL, useAuth } from '../../context/AuthContext';

interface AccessRequestRecord {
  id: string;
  clerkUserId?: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  role: 'admin' | 'staff';
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export const AccessRequestsTab: React.FC = () => {
  const { user, getAuthHeaders, refreshAccessStatus } = useAuth();
  const [requests, setRequests] = useState<AccessRequestRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [preEmail, setPreEmail] = useState('');
  const [preName, setPreName] = useState('');
  const [addingPre, setAddingPre] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/access/requests', { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'error', text: data?.error || 'Failed to load access requests.' });
        return;
      }
      if (Array.isArray(data.requests)) {
        setRequests(data.requests);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Unable to connect to server.' });
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    if (user?.isMasterAdmin) {
      fetchRequests();
    }
  }, [user?.isMasterAdmin, fetchRequests]);

  const handleAction = async (
    action: 'approve' | 'reject' | 'delete',
    record: AccessRequestRecord
  ) => {
    setBusyId(record.id);
    setFeedback(null);
    try {
      const headers = await getAuthHeaders();
      const res =
        action === 'delete'
          ? await fetch(`/api/access/${encodeURIComponent(record.id)}`, {
              method: 'DELETE',
              headers
            })
          : await fetch(`/api/access/${action}`, {
              method: 'POST',
              headers: {
                ...headers,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ id: record.id })
            });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'error', text: data?.error || 'Action failed.' });
        return;
      }

      setFeedback({
        type: 'success',
        text:
          action === 'approve'
            ? `Approved dashboard access for ${record.email}`
            : action === 'reject'
            ? `Revoked / denied access for ${record.email}`
            : `Removed record for ${record.email}`
      });

      await Promise.all([fetchRequests(), refreshAccessStatus()]);
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating permission.' });
    } finally {
      setBusyId(null);
    }
  };

  const handlePreApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = preEmail.trim().toLowerCase();
    if (!cleaned) return;
    setAddingPre(true);
    setFeedback(null);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/access/preapprove', {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: cleaned, displayName: preName.trim() })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'error', text: data?.error || 'Failed to pre-approve email.' });
        return;
      }

      setPreEmail('');
      setPreName('');
      setFeedback({ type: 'success', text: `Pre-approved ${cleaned} for dashboard login.` });
      await Promise.all([fetchRequests(), refreshAccessStatus()]);
    } catch {
      setFeedback({ type: 'error', text: 'Network error while pre-approving email.' });
    } finally {
      setAddingPre(false);
    }
  };

  if (!user?.isMasterAdmin) {
    return (
      <div className="bg-white rounded-3xl border border-gray-200/80 p-8 text-center">
        <Lock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <h3 className="text-base font-bold text-[#1C1C1E]">Master Admin Only</h3>
        <p className="text-xs text-gray-500 mt-1">
          Only {AUTHORIZED_EMAIL} can manage user permissions.
        </p>
      </div>
    );
  }

  const pendingList = requests.filter((r) => r.status === 'pending');
  const approvedList = requests.filter((r) => r.status === 'approved');
  const rejectedList = requests.filter((r) => r.status === 'rejected');

  const formatDate = (val?: string) => {
    if (!val) return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return val;
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-amber-200/80 p-4 flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-gray-500">Pending Approval</p>
            <p className="text-2xl font-extrabold text-[#1C1C1E] mt-0.5">{pendingList.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#FF9500]">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200/80 p-4 flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-gray-500">Approved Users</p>
            <p className="text-2xl font-extrabold text-[#1C1C1E] mt-0.5">{approvedList.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#34C759]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-gray-500">Denied / Revoked</p>
            <p className="text-2xl font-extrabold text-[#1C1C1E] mt-0.5">{rejectedList.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#FF3B30]">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-2xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Pre-Approve Email Card */}
      <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#007AFF]">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1C1C1E]">
                Pre-Approve Team Member Email
              </h3>
              <p className="text-xs text-gray-500">
                Allow a Gmail/email address to enter the dashboard immediately after signing up via Clerk
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchRequests()}
            disabled={loading}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-gray-200/80 text-xs font-semibold text-gray-700 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <form onSubmit={handlePreApprove} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-5 relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              placeholder="staff.member@gmail.com"
              value={preEmail}
              onChange={(e) => setPreEmail(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#F5F5F7] border border-gray-200 text-xs sm:text-sm text-[#1C1C1E] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="sm:col-span-4">
            <input
              type="text"
              placeholder="Full name (optional)"
              value={preName}
              onChange={(e) => setPreName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-gray-200 text-xs sm:text-sm text-[#1C1C1E] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={addingPre}
              className="w-full h-full py-2.5 px-4 rounded-xl bg-[#1C1C1E] hover:bg-black text-white text-xs sm:text-sm font-semibold transition-all disabled:opacity-60 cursor-pointer"
            >
              {addingPre ? 'Saving...' : 'Grant Permission'}
            </button>
          </div>
        </form>
      </div>

      {/* Pending Requests List */}
      <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#1C1C1E] flex items-center gap-2">
              <span>Pending Signup Requests</span>
              {pendingList.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FF9500] text-white">
                  {pendingList.length}
                </span>
              )}
            </h3>
            <p className="text-xs text-gray-500">
              Users waiting for your approval to enter সুজলা সীড ফার্ম CRM
            </p>
          </div>
        </div>

        {pendingList.length === 0 ? (
          <div className="py-8 text-center rounded-2xl bg-[#F5F5F7]/70 border border-dashed border-gray-200">
            <ShieldCheck className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
            <p className="text-xs sm:text-sm font-semibold text-gray-700">No pending access requests</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              When a new user signs up via Clerk, they will appear here for approval.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingList.map((req) => (
              <div
                key={req.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/40 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {req.photoUrl ? (
                    <img
                      src={req.photoUrl}
                      alt={req.displayName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-amber-200 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-amber-500 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {req.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1C1C1E] truncate">{req.displayName}</p>
                    <p className="text-xs text-gray-600 font-mono truncate">{req.email}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Requested: {formatDate(req.requestedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleAction('approve', req)}
                    disabled={busyId === req.id}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#34C759] hover:bg-[#2db350] text-white text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleAction('reject', req)}
                    disabled={busyId === req.id}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-red-50 text-[#FF3B30] border border-red-200 text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Deny</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved Users List */}
      <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#1C1C1E]">Authorized Users</h3>
          <p className="text-xs text-gray-500">
            Accounts permitted to enter the সুজলা সীড ফার্ম dashboard
          </p>
        </div>

        <div className="space-y-2">
          {approvedList.map((req) => {
            const isMaster = req.email.toLowerCase() === AUTHORIZED_EMAIL;
            return (
              <div
                key={req.id}
                className="p-3.5 rounded-2xl bg-[#F5F5F7]/70 border border-gray-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {req.photoUrl ? (
                    <img
                      src={req.photoUrl}
                      alt={req.displayName}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-gray-200 shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-9 h-9 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0 ${
                        isMaster ? 'bg-emerald-600' : 'bg-[#007AFF]'
                      }`}
                    >
                      {req.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#1C1C1E] truncate">{req.displayName}</p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          isMaster
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {isMaster ? 'Master Admin' : 'Approved Staff'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 font-mono truncate">{req.email}</p>
                  </div>
                </div>

                {!isMaster && (
                  <button
                    onClick={() => handleAction('reject', req)}
                    disabled={busyId === req.id}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 text-[#FF3B30] border border-gray-200 hover:border-red-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Revoke Access</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Denied / Revoked List */}
      {rejectedList.length > 0 && (
        <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#1C1C1E]">Denied &amp; Revoked Accounts</h3>
            <p className="text-xs text-gray-500">Blocked from viewing or editing dashboard data</p>
          </div>

          <div className="space-y-2">
            {rejectedList.map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded-2xl bg-red-50/40 border border-red-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1C1C1E] truncate">{req.displayName}</p>
                  <p className="text-xs text-gray-600 font-mono truncate">{req.email}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleAction('approve', req)}
                    disabled={busyId === req.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Grant Access</span>
                  </button>
                  <button
                    onClick={() => handleAction('delete', req)}
                    disabled={busyId === req.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 text-gray-500 hover:text-red-600 border border-gray-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
