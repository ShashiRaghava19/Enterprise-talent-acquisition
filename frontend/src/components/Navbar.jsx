import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, User, LogOut, Search, Sparkles, UserCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout, login } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'HR':
      case 'HR_MANAGER': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'RECRUITER': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'INTERVIEWER': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const handleRoleSwitch = async (e) => {
    const roleEmailMap = {
      'ADMIN': 'admin@company.com',
      'HR': 'hr@company.com',
      'RECRUITER': 'recruiter@company.com',
      'INTERVIEWER': 'interviewer@company.com'
    };
    const targetEmail = roleEmailMap[e.target.value];
    if (targetEmail) {
      await login(targetEmail, 'password123');
      navigate('/');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/candidates?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30 px-6 flex items-center justify-between">
      <form onSubmit={handleSearchSubmit} className="flex items-center space-x-4">
        <div className="relative w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidates, jobs, skills..."
            className="w-full bg-slate-800/80 border border-slate-700/60 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>
      </form>

      <div className="flex items-center space-x-5">
        <div className="hidden lg:flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-800/40 text-cyan-400 text-xs">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span className="font-medium">Eureka Microservices: Healthy</span>
        </div>

        {/* Demo Quick Role Switcher */}
        <div className="flex items-center space-x-1.5 bg-slate-800/80 border border-slate-700/60 rounded-lg px-2 py-1 text-xs">
          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[10px] text-slate-400 hidden md:inline">Switch Role:</span>
          <select
            value={user?.role === 'HR_MANAGER' ? 'HR' : (user?.role || 'ADMIN')}
            onChange={handleRoleSwitch}
            className="bg-transparent text-cyan-300 font-semibold text-xs focus:outline-none cursor-pointer"
          >
            <option value="ADMIN" className="bg-slate-900 text-slate-100">Admin</option>
            <option value="HR" className="bg-slate-900 text-slate-100">HR Manager</option>
            <option value="RECRUITER" className="bg-slate-900 text-slate-100">Recruiter</option>
            <option value="INTERVIEWER" className="bg-slate-900 text-slate-100">Interviewer</option>
          </select>
        </div>

        <Link to="/notifications" className="relative p-2 text-slate-400 hover:text-slate-200 transition-colors rounded-lg hover:bg-slate-800">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full"></span>
        </Link>

        {user && (
          <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-slate-200">{user.name}</div>
              <span className={`inline-block text-[10px] px-2 py-0.5 rounded border font-medium uppercase mt-0.5 ${getRoleBadgeColor(user.role)}`}>
                {user.role}
              </span>
            </div>
            <Link to="/profile" className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 hover:border-cyan-500 transition-colors">
              <User className="w-4 h-4" />
            </Link>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-400 transition-colors rounded-lg hover:bg-rose-950/30"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
