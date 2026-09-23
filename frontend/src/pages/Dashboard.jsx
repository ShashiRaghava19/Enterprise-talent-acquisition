import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import store from '../services/store';
import { 
  Users, 
  Briefcase, 
  FileCheck2, 
  GitMerge, 
  CheckCircle2, 
  XCircle,
  ArrowUpRight,
  Activity,
  Calendar,
  UserCheck,
  PlusCircle,
  Sparkles,
  Clock
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Link } from 'react-router-dom';

const COLORS = ['#38bdf8', '#818cf8', '#a78bfa', '#c084fc', '#34d399', '#10b981', '#f43f5e'];

const Dashboard = () => {
  const { user } = useAuth();
  const role = user?.role || 'ADMIN';
  const [metrics, setMetrics] = useState(store.getMetrics());
  const [activities, setActivities] = useState(store.getActivityLog());
  const [applications, setApplications] = useState(store.getApplications());
  const [interviews, setInterviews] = useState(store.getInterviews());
  const [pipeline, setPipeline] = useState(store.getPipeline());

  useEffect(() => {
    const refreshData = () => {
      setMetrics(store.getMetrics());
      setActivities(store.getActivityLog());
      setApplications(store.getApplications());
      setInterviews(store.getInterviews());
      setPipeline(store.getPipeline());
    };
    refreshData();
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, []);

  const funnelData = [
    { stage: 'APPLIED', count: pipeline.filter(p => p.stage === 'APPLIED').length },
    { stage: 'SCREENING', count: pipeline.filter(p => p.stage === 'SCREENING').length },
    { stage: 'SHORTLISTED', count: pipeline.filter(p => p.stage === 'SHORTLISTED').length },
    { stage: 'INTERVIEW', count: pipeline.filter(p => p.stage === 'INTERVIEW').length },
    { stage: 'SELECTED', count: pipeline.filter(p => p.stage === 'SELECTED' || p.stage === 'HIRED').length },
    { stage: 'REJECTED', count: pipeline.filter(p => p.stage === 'REJECTED').length },
  ];

  // Role-specific KPI Card Configs
  const getKpiCards = () => {
    if (role === 'ADMIN') {
      return [
        { title: 'Total Users', value: metrics.totalUsers, icon: UserCheck, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', link: '/users' },
        { title: 'HR Managers', value: metrics.hrCount, icon: Users, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', link: '/users' },
        { title: 'Recruiters', value: metrics.recruiterCount, icon: Users, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', link: '/users' },
        { title: 'Interviewers', value: metrics.interviewerCount, icon: Users, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', link: '/users' },
        { title: 'Active Jobs', value: metrics.openJobs, icon: Briefcase, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', link: '/jobs' },
        { title: 'Total Candidates', value: metrics.totalCandidates, icon: Users, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', link: '/candidates' },
      ];
    } else if (role === 'HR' || role === 'HR_MANAGER') {
      return [
        { title: 'Open Jobs', value: metrics.openJobs, icon: Briefcase, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', link: '/jobs' },
        { title: 'Total Candidates', value: metrics.totalCandidates, icon: Users, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', link: '/candidates' },
        { title: 'Applications', value: metrics.totalApplications, icon: FileCheck2, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', link: '/applications' },
        { title: 'Interviews Today', value: metrics.scheduledInterviews, icon: Calendar, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', link: '/interviews' },
        { title: 'Selected Candidates', value: metrics.selected, icon: CheckCircle2, color: 'text-green-400 bg-green-500/10 border-green-500/20', link: '/pipeline' },
        { title: 'Rejected', value: metrics.rejected, icon: XCircle, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', link: '/pipeline' },
      ];
    } else if (role === 'RECRUITER') {
      return [
        { title: 'My Open Jobs', value: metrics.openJobs, icon: Briefcase, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', link: '/jobs' },
        { title: 'New Applications', value: metrics.totalApplications, icon: FileCheck2, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', link: '/applications' },
        { title: 'Candidates to Review', value: pipeline.filter(p => p.stage === 'APPLIED' || p.stage === 'SCREENING').length, icon: Users, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', link: '/pipeline' },
        { title: 'Shortlisted', value: metrics.shortlisted, icon: GitMerge, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', link: '/pipeline' },
        { title: 'Upcoming Interviews', value: metrics.scheduledInterviews, icon: Calendar, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', link: '/interviews' },
        { title: 'Selected', value: metrics.selected, icon: CheckCircle2, color: 'text-green-400 bg-green-500/10 border-green-500/20', link: '/pipeline' },
      ];
    } else if (role === 'CANDIDATE') {
      const myApps = applications.filter(a => a.candidateEmail === user?.email || a.candidateName === user?.name);
      const myIntvs = interviews.filter(i => i.candidateName === user?.name || i.candidateEmail === user?.email);
      return [
        { title: 'My Applications', value: myApps.length, icon: FileCheck2, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', link: '/applications' },
        { title: 'Scheduled Interviews', value: myIntvs.filter(i => i.status === 'SCHEDULED').length, icon: Calendar, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', link: '/interviews' },
        { title: 'Available Openings', value: metrics.openJobs, icon: Briefcase, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', link: '/jobs' },
        { title: 'In Review / Shortlist', value: myApps.filter(a => a.status === 'SCREENING' || a.status === 'SHORTLISTED' || a.status === 'INTERVIEW').length, icon: GitMerge, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', link: '/applications' },
        { title: 'Offers / Selected', value: myApps.filter(a => a.status === 'SELECTED' || a.status === 'HIRED').length, icon: CheckCircle2, color: 'text-green-400 bg-green-500/10 border-green-500/20', link: '/applications' },
      ];
    } else { // INTERVIEWER
      const myInterviews = interviews.filter(i => i.interviewerName === user?.name || i.interviewerId === user?.id || role === 'INTERVIEWER');
      return [
        { title: "Today's Interviews", value: myInterviews.filter(i => i.status === 'SCHEDULED').length, icon: Calendar, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', link: '/interviews' },
        { title: 'Upcoming Interviews', value: myInterviews.length, icon: Clock, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', link: '/interviews' },
        { title: 'Completed Reviews', value: myInterviews.filter(i => i.status === 'COMPLETED').length, icon: CheckCircle2, color: 'text-green-400 bg-green-500/10 border-green-500/20', link: '/interviews' },
        { title: 'Pending Feedback', value: myInterviews.filter(i => i.status === 'SCHEDULED').length, icon: GitMerge, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', link: '/interviews' },
      ];
    }
  };

  const cards = getKpiCards();

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-3xl pointer-events-none rounded-full"></div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-100">Welcome back, {user?.name || 'User'}!</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              {role} Workspace
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise Talent Acquisition Engine & Candidate Portal
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {role === 'CANDIDATE' ? (
            <>
              <Link
                to="/jobs"
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-colors flex items-center space-x-2 border border-slate-700"
              >
                <Briefcase className="w-4 h-4 text-cyan-400" />
                <span>Browse Career Openings</span>
              </Link>
              <Link
                to="/applications"
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-2"
              >
                <span>My Applications</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <>
              {role !== 'INTERVIEWER' && (
                <Link
                  to="/jobs"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-colors flex items-center space-x-2 border border-slate-700"
                >
                  <PlusCircle className="w-4 h-4 text-cyan-400" />
                  <span>Create Job</span>
                </Link>
              )}
              <Link
                to="/pipeline"
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-2"
              >
                <span>Kanban Pipeline</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              key={idx}
              to={card.link}
              className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-4 transition-all hover:scale-[1.02] shadow-sm group"
            >
              <div className="flex justify-between items-start">
                <div className={`p-2.5 rounded-xl border ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold text-slate-500 group-hover:text-cyan-400 transition-colors">&rarr;</span>
              </div>
              <div className="mt-4">
                <div className="text-2xl font-bold text-slate-100">{card.value}</div>
                <div className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">{card.title}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Grid: Pipeline Chart & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Stage Volume Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Candidate Pipeline Breakdown</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">Live Sync</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="stage" stroke="#64748b" fontSize={10} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="#0284c7" radius={[6, 6, 0, 0]}>
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2 mt-4 pt-4 border-t border-slate-800/80 text-center">
            {funnelData.map((f, idx) => (
              <div key={idx} className="bg-slate-950/60 p-2 rounded-xl border border-slate-800">
                <div className="text-[10px] font-semibold text-slate-400 uppercase truncate">{f.stage}</div>
                <div className="text-sm font-bold text-cyan-400 mt-0.5">{f.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Activity Timeline */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Recent Recruitment Activity</span>
          </h3>

          <div className="space-y-3 overflow-y-auto max-h-[320px] pr-1 scrollbar-thin">
            {activities.length === 0 ? (
              <div className="text-xs text-slate-500 py-8 text-center">No recent activity logged.</div>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-colors">
                  <div className="text-xs font-medium text-slate-200 leading-snug">{act.action}</div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 pt-1 border-t border-slate-800/60">
                    <span className="font-semibold text-cyan-400">{act.user}</span>
                    <span className="font-mono">{act.date}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Applications & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <FileCheck2 className="w-4 h-4 text-purple-400" />
              <span>Recent Job Applications</span>
            </h3>
            <Link to="/applications" className="text-xs font-semibold text-cyan-400 hover:underline">View All &rarr;</Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3">Job Requisition</th>
                  <th className="py-2.5 px-3">Applied Date</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {applications.slice(0, 5).map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-medium text-slate-100">{app.candidateName}</td>
                    <td className="py-2.5 px-3 text-slate-400">{app.jobTitle}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">{app.appliedDate}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Scheduled Interviews */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Upcoming Scheduled Interviews</span>
            </h3>
            <Link to="/interviews" className="text-xs font-semibold text-cyan-400 hover:underline">View Calendar &rarr;</Link>
          </div>

          <div className="space-y-3">
            {interviews.length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">No interviews scheduled today.</div>
            ) : (
              interviews.slice(0, 3).map((intv) => (
                <div key={intv.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <div className="text-xs font-bold text-slate-100">{intv.candidateName}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{intv.jobTitle} • <span className="text-cyan-400 font-semibold">{intv.round}</span></div>
                    <div className="text-[10px] text-slate-500 mt-1 font-mono">Interviewer: {intv.interviewerName}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-amber-400 font-mono">{intv.date}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{intv.time}</div>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {intv.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
