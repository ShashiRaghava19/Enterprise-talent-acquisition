import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FileCheck2, 
  GitMerge, 
  Calendar,
  BarChart3,
  ShieldCheck,
  Cpu,
  UserCheck
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const role = user?.role || 'ADMIN';

  const getNavItems = () => {
    switch (role) {
      case 'ADMIN':
        return [
          { name: 'Dashboard', path: '/', icon: LayoutDashboard },
          { name: 'User Management', path: '/users', icon: UserCheck },
          { name: 'Job Requisitions', path: '/jobs', icon: Briefcase },
          { name: 'Candidates', path: '/candidates', icon: Users },
          { name: 'Applications', path: '/applications', icon: FileCheck2 },
          { name: 'Reports & Analytics', path: '/analytics', icon: BarChart3 },
          { name: 'Audit Logs', path: '/audit', icon: ShieldCheck },
        ];
      case 'HR':
      case 'HR_MANAGER':
        return [
          { name: 'Dashboard', path: '/', icon: LayoutDashboard },
          { name: 'Job Requisitions', path: '/jobs', icon: Briefcase },
          { name: 'Candidates', path: '/candidates', icon: Users },
          { name: 'Applications', path: '/applications', icon: FileCheck2 },
          { name: 'Interviews', path: '/interviews', icon: Calendar },
          { name: 'Recruitment Pipeline', path: '/pipeline', icon: GitMerge },
          { name: 'Reports & Analytics', path: '/analytics', icon: BarChart3 },
        ];
      case 'RECRUITER':
        return [
          { name: 'Dashboard', path: '/', icon: LayoutDashboard },
          { name: 'My Jobs', path: '/jobs', icon: Briefcase },
          { name: 'Candidates', path: '/candidates', icon: Users },
          { name: 'Applications', path: '/applications', icon: FileCheck2 },
          { name: 'Interviews', path: '/interviews', icon: Calendar },
          { name: 'Recruitment Pipeline', path: '/pipeline', icon: GitMerge },
        ];
      case 'INTERVIEWER':
        return [
          { name: 'Dashboard', path: '/', icon: LayoutDashboard },
          { name: 'My Interviews', path: '/interviews', icon: Calendar },
          { name: 'Candidate Details', path: '/candidates', icon: Users },
        ];
      case 'CANDIDATE':
        return [
          { name: 'Dashboard', path: '/', icon: LayoutDashboard },
          { name: 'Career Jobs', path: '/jobs', icon: Briefcase },
          { name: 'My Applications', path: '/applications', icon: FileCheck2 },
          { name: 'My Interviews', path: '/interviews', icon: Calendar },
          { name: 'My Profile', path: '/profile', icon: Users },
        ];
      default:
        return [
          { name: 'Dashboard', path: '/', icon: LayoutDashboard },
          { name: 'Candidates', path: '/candidates', icon: Users },
          { name: 'Jobs', path: '/jobs', icon: Briefcase },
          { name: 'Applications', path: '/applications', icon: FileCheck2 },
          { name: 'Pipeline', path: '/pipeline', icon: GitMerge },
        ];
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0">
      <div>
        <div className="h-16 flex items-center px-6 border-b border-slate-800 space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm text-slate-100 leading-tight">TalentEngine</div>
            <div className="text-[10px] text-cyan-400 tracking-wider font-semibold uppercase">Enterprise SOA</div>
          </div>
        </div>

        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path + item.name}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800/80 m-4 rounded-xl bg-slate-950/60 border border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-300">API Gateway</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
        </div>
        <div className="text-[10px] text-slate-400 mt-1">Spring Cloud Eureka Service Discovery</div>
        <div className="mt-2 text-[10px] font-mono text-cyan-400 bg-slate-900 px-2 py-1 rounded border border-slate-800">
          http://localhost:8080
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
