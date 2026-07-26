import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Shield, Trash2, Mail, Crown } from 'lucide-react';
import { workspaceService } from '../services/workspaceService';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { useAuth } from '../contexts/AuthContext';
import { InviteMemberModal } from '../components/InviteMemberModal';

export const MembersPage = () => {
  const { currentWorkspace, members, refreshWorkspaces } = useWorkspace();
  const { user: currentUser } = useAuth();
  const [memberList, setMemberList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const fetchMembers = async () => {
    if (!currentWorkspace) return;
    try {
      setLoading(true);
      const data = await workspaceService.getMembers(currentWorkspace.id);
      setMemberList(data);
    } catch (err) {
      console.error("Error loading workspace members:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [currentWorkspace]);

  const handleInvite = async (payload) => {
    await workspaceService.addMember(currentWorkspace.id, payload);
    await fetchMembers();
    await refreshWorkspaces();
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await workspaceService.updateMemberRole(currentWorkspace.id, userId, newRole);
      await fetchMembers();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update role");
    }
  };

  const handleRemove = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to remove ${name} from this workspace?`)) return;
    try {
      await workspaceService.removeMember(currentWorkspace.id, userId);
      await fetchMembers();
      await refreshWorkspaces();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to remove member");
    }
  };

  const isOwnerOrAdmin = currentWorkspace?.owner_id === currentUser?.id || memberList.some(m => m.user_id === currentUser?.id && m.role === 'Admin');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Team Members</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage roles, invitations, and access control for <span className="text-indigo-400 font-semibold">{currentWorkspace?.name}</span>
          </p>
        </div>

        {isOwnerOrAdmin && (
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-semibold shadow-lg shadow-emerald-500/20 transition-all self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Team Member</span>
          </button>
        )}
      </div>

      {/* Members List Table */}
      <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-sm">Loading team members...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/40 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-6">Member</th>
                  <th className="py-3.5 px-6">Email</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">Joined Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {memberList.map((m) => {
                  const isOwner = m.workspace.owner_id === m.user.id || m.role === 'Owner';
                  return (
                    <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={m.user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${m.user.full_name}`}
                            alt={m.user.full_name}
                            className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                          />
                          <div>
                            <p className="font-semibold text-white flex items-center gap-1.5">
                              {m.user.full_name}
                              {isOwner && <Crown className="w-3.5 h-3.5 text-amber-400" title="Workspace Owner" />}
                            </p>
                            {m.user.bio && <p className="text-[11px] text-slate-500 line-clamp-1">{m.user.bio}</p>}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-slate-300 font-mono text-[11px]">
                        {m.user.email}
                      </td>

                      <td className="py-4 px-6">
                        {isOwner ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            Owner
                          </span>
                        ) : currentWorkspace?.owner_id === currentUser?.id ? (
                          <select
                            value={m.role}
                            onChange={(e) => handleRoleChange(m.user.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none"
                          >
                            <option value="Admin">Admin</option>
                            <option value="Member">Member</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                            m.role === 'Admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                          }`}>
                            {m.role}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-slate-400">
                        {new Date(m.joined_at).toLocaleDateString()}
                      </td>

                      <td className="py-4 px-6 text-right">
                        {!isOwner && isOwnerOrAdmin && m.user.id !== currentUser?.id && (
                          <button
                            onClick={() => handleRemove(m.user.id, m.user.full_name)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Remove Member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onInvite={handleInvite}
      />
    </div>
  );
};
