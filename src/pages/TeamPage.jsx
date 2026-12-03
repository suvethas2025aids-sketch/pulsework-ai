import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  Loader2,
  Plus,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function TeamPage() {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    password: "",
    role: "member",
    title: "Member",
  });
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const payload = await apiRequest("/users");
      setUsers(Array.isArray(payload?.data) ? payload.data : []);
    } catch (err) {
      setError(err?.message || "Failed to load team members");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  if (!isAdmin) {
    return (
      <div className="page-padding max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl border border-amber-200 p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-[22px] font-bold text-slate-900">Admin Access Required</h1>
          <p className="text-[15px] text-slate-500 mt-2">
            Your current role is <strong className="capitalize text-slate-700">{currentUser?.role || "member"}</strong>.
            Only workspace administrators can manage team accounts and RBAC roles.
          </p>
        </div>
      </div>
    );
  }

  const handleRoleToggle = async (targetUser) => {
    const nextRole = targetUser.role === "admin" ? "member" : "admin";
    setError("");
    try {
      const payload = await apiRequest(`/users/${targetUser.id}`, {
        method: "PATCH",
        body: { role: nextRole },
      });
      if (payload?.data) {
        setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? payload.data : u)));
      }
    } catch (err) {
      setError(err?.message || "Failed to update role");
    }
  };

  const handleStatusToggle = async (targetUser) => {
    setError("");
    try {
      const payload = await apiRequest(`/users/${targetUser.id}`, {
        method: "PATCH",
        body: { isActive: !targetUser.isActive },
      });
      if (payload?.data) {
        setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? payload.data : u)));
      }
    } catch (err) {
      setError(err?.message || "Failed to update account status");
    }
  };

  const handleDeleteUser = async (targetUser) => {
    setError("");
    try {
      await apiRequest(`/users/${targetUser.id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
    } catch (err) {
      setError(err?.message || "Failed to delete user");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = await apiRequest("/users", {
        method: "POST",
        body: {
          name: formState.name,
          email: formState.email,
          ...(formState.password ? { password: formState.password } : {}),
          role: formState.role,
          title: formState.title || "Member",
        },
      });
      if (payload?.data) {
        setUsers((prev) => [payload.data, ...prev]);
      }
      setFormState({ name: "", email: "", password: "", role: "member", title: "Member" });
      setShowCreate(false);
    } catch (err) {
      setError(err?.message || "Failed to create user");
    } finally {
      setSubmitting(false);
    }
  };

  const adminCount = users.filter((u) => u.role === "admin").length;
  const memberCount = users.filter((u) => u.role === "member").length;

  return (
    <div className="page-padding w-full max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[28px] lg:text-[30px] font-extrabold text-slate-900 tracking-tight">
            Team & RBAC
          </h1>
          <p className="text-[15px] text-slate-500 mt-1">
            Manage workspace users and Admin vs. Member access control
          </p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          className="h-11 px-5 text-[15px] gap-2 gradient-primary border-0 shadow-md shadow-indigo-200 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add User
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
        <div className="card-surface rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[24px] font-extrabold text-slate-900 tabular-nums leading-none">{users.length}</p>
            <p className="text-[13px] font-semibold text-slate-500 mt-1">Total Users</p>
          </div>
        </div>
        <div className="card-surface rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[24px] font-extrabold text-slate-900 tabular-nums leading-none">{adminCount}</p>
            <p className="text-[13px] font-semibold text-slate-500 mt-1">Administrators</p>
          </div>
        </div>
        <div className="card-surface rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[24px] font-extrabold text-slate-900 tabular-nums leading-none">{memberCount}</p>
            <p className="text-[13px] font-semibold text-slate-500 mt-1">Members</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-5 text-[14px]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Users Table */}
      <div className="card-surface rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            <span>Loading workspace users...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[14px]">
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">
                          {u.name} {isSelf && <span className="text-[12px] text-indigo-600">(You)</span>}
                        </p>
                        <p className="text-[13px] text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{u.title || "Member"}</td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold capitalize",
                            u.role === "admin"
                              ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                              : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                          )}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold",
                            u.isActive !== false
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          )}
                        >
                          {u.isActive !== false ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => handleRoleToggle(u)}
                            className="text-[12px] cursor-pointer"
                          >
                            Make {u.role === "admin" ? "Member" : "Admin"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => handleStatusToggle(u)}
                            className="text-[12px] cursor-pointer"
                          >
                            {u.isActive !== false ? "Disable" : "Enable"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(u)}
                            aria-label={`Delete ${u.name}`}
                            className="text-red-600 border-red-200 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showCreate && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreate(false);
          }}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[20px] font-bold text-slate-900">Add Workspace User</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Full Name</Label>
                <Input
                  required
                  minLength={2}
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                  placeholder="e.g. Carol Smith"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Email</Label>
                <Input
                  required
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                  placeholder="carol@pulseworks.ai"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label>Role</Label>
                  <select
                    value={formState.role}
                    onChange={(e) => setFormState((s) => ({ ...s, role: e.target.value }))}
                    className="h-10 rounded-lg border border-slate-200 px-3 text-[14px] bg-white"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Title</Label>
                  <Input
                    value={formState.title}
                    onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))}
                    placeholder="Engineer"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Initial Password</Label>
                <Input
                  required
                  minLength={8}
                  type="password"
                  value={formState.password}
                  onChange={(e) => setFormState((s) => ({ ...s, password: e.target.value }))}
                  placeholder="Minimum 8 characters"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting} className="gradient-primary border-0">
                  {submitting ? "Creating..." : "Create User"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
