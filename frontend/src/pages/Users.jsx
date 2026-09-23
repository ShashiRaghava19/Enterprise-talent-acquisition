import React, { useState, useEffect } from 'react';
import api from '../services/api';
import store from '../services/store';
import { UserCog, Plus, Mail, Shield, Trash2, Edit3, UserCheck, UserX } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState(store.getUsers());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: 'password123',
    role: 'RECRUITER',
    department: 'Talent Acquisition'
  });

  const loadUsers = () => {
    setUsers(store.getUsers());
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (editingUser) {
      store.updateUser(editingUser.id, formData);
    } else {
      const created = store.addUser(formData);
      try { await api.post('/auth/register', created); } catch (err) {}
    }
    setShowAddModal(false);
    setEditingUser(null);
    loadUsers();
  };

  const handleToggleStatus = (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    store.updateUser(user.id, { status: newStatus });
    loadUsers();
  };

  const handleDeleteUser = (id) => {
    if (window.confirm('Are you sure you want to remove this user account?')) {
      store.deleteUser(id);
      loadUsers();
    }
  };

  const handleEditClick = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name || '',
      email: u.email || '',
      password: 'password123',
      role: u.role || 'RECRUITER',
      department: u.department || 'Engineering'
    });
    setShowAddModal(true);
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-950/60 text-purple-400 border-purple-800';
      case 'HR':
      case 'HR_MANAGER': return 'bg-blue-950/60 text-blue-400 border-blue-800';
      case 'RECRUITER': return 'bg-emerald-950/60 text-emerald-400 border-emerald-800';
      case 'INTERVIEWER': return 'bg-amber-950/60 text-amber-400 border-amber-800';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <UserCog className="w-5 h-5 text-purple-400" />
            <span>Admin User & Role Governance</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage system users, assign RBAC privileges, and control account statuses</p>
        </div>
        <button
          onClick={() => {
            setEditingUser(null);
            setShowAddModal(true);
          }}
          className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-purple-500/20 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New System User</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Assigned Role</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-100">{u.name}</div>
                    <div className="text-[10px] text-slate-400 flex items-center space-x-1 mt-0.5">
                      <Mail className="w-3 h-3 text-slate-500" />
                      <span>{u.email}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-bold border uppercase ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 font-medium">
                    {u.department}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                      u.status === 'ACTIVE' ? 'bg-green-950/60 text-green-400 border-green-800' : 'bg-rose-950/60 text-rose-400 border-rose-800'
                    }`}>
                      {u.status || 'ACTIVE'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`p-1.5 rounded transition-colors ${
                          u.status === 'ACTIVE' ? 'text-amber-400 hover:bg-amber-950/40' : 'text-green-400 hover:bg-green-950/40'
                        }`}
                        title={u.status === 'ACTIVE' ? 'Deactivate User' : 'Activate User'}
                      >
                        {u.status === 'ACTIVE' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleEditClick(u)}
                        className="p-1.5 text-slate-400 hover:text-cyan-400 transition-colors rounded hover:bg-slate-800"
                        title="Edit User"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors rounded hover:bg-rose-950/30"
                        title="Delete User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add/Edit User */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2 pb-3 border-b border-slate-800">
              <UserCog className="w-4 h-4 text-purple-400" />
              <span>{editingUser ? 'Edit User Account' : 'Add New System User'}</span>
            </h3>

            <form onSubmit={handleSaveUser} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text" required name="name" value={formData.name} onChange={handleInputChange}
                  placeholder="Suresh Rao" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Corporate Email *</label>
                <input
                  type="email" required name="email" value={formData.email} onChange={handleInputChange}
                  placeholder="suresh@company.com" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Assign System Role *</label>
                <select
                  name="role" value={formData.role} onChange={handleInputChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100"
                >
                  <option value="ADMIN">ADMIN - Platform Control</option>
                  <option value="HR">HR - Hiring Manager</option>
                  <option value="RECRUITER">RECRUITER - Talent Sourcing</option>
                  <option value="INTERVIEWER">INTERVIEWER - Technical Panel</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Department</label>
                <input
                  type="text" name="department" value={formData.department} onChange={handleInputChange}
                  placeholder="Engineering" className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button" onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-medium hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg text-xs shadow-md"
                >
                  {editingUser ? 'Save User Changes' : 'Create System User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
