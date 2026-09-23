import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import store from '../../services/store';
import { 
  Briefcase, 
  FileCheck2, 
  Calendar, 
  CheckCircle2, 
  Clock,
  GitMerge,
  ArrowRight,
  UserCircle,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';

const CandidateDashboard = () => {
  const { user, getOrCreateCandidateProfile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [candProfile, setCandProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCandidateDashboardData = async () => {
    setLoading(true);
    try {
      const profile = await getOrCreateCandidateProfile(user);
      setCandProfile(profile);

      const [jobsRes, appsRes, intvsRes] = await Promise.all([
        api.get('/jobs'),
        profile && profile.id ? api.get(`/applications/candidate/${profile.id}`).catch(() => api.get('/applications')) : api.get('/applications'),
        api.get('/interviews')
      ]);

      setJobs(jobsRes.data || []);
      
      const allApps = appsRes.data || [];
      const myApps = allApps.filter(a => 
        (profile && String(a.candidateId) === String(profile.id)) || 
        a.candidateEmail === user?.email || 
        a.candidateName === user?.name
      );
      setApplications(myApps);

      const allIntvs = intvsRes.data || [];
      const myIntvs = allIntvs.filter(i => 
        (profile && String(i.candidateId) === String(profile.id)) ||
        i.candidateName === user?.name ||
        i.candidateEmail === user?.email
      );
      setInterviews(myIntvs);
    } catch (err) {
      console.error('Error loading candidate dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidateDashboardData();
  }, [user]);

  const openJobsCount = jobs.filter(j => j.status === 'OPEN').length;
  const inReviewCount = applications.filter(a => a.status === 'SCREENING').length;
  const shortlistedCount = applications.filter(a => a.status === 'SHORTLISTED').length;
  const scheduledIntvsCount = interviews.filter(i => i.status === 'SCHEDULED').length;
  const selectedCount = applications.filter(a => a.status === 'SELECTED' || a.status === 'HIRED').length;

  const kpiCards = [
    { title: 'Available Jobs', value: openJobsCount, icon: Briefcase, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', link: '/candidate/jobs' },
    { title: 'My Applications', value: applications.length, icon: FileCheck2, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', link: '/candidate/applications' },
    { title: 'Applications In Review', value: inReviewCount, icon: Clock, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', link: '/candidate/applications' },
    { title: 'Shortlisted', value: shortlistedCount, icon: GitMerge, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', link: '/candidate/applications' },
    { title: 'Scheduled Interviews', value: scheduledIntvsCount, icon: Calendar, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', link: '/candidate/interviews' },
    { title: 'Selected Applications', value: selectedCount, icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', link: '/candidate/applications' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-3xl pointer-events-none rounded-full"></div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-100">Welcome, {user?.name || 'Candidate'}!</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              Candidate Workspace
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise Talent Acquisition Candidate Portal & Career Tracker
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/candidate/jobs"
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-2"
          >
            <span>Browse Career Jobs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((card, idx) => {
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

      {/* Main Candidate Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Applications Status Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <FileCheck2 className="w-4 h-4 text-cyan-400" />
              <span>My Application Submissions</span>
            </h3>
            <Link to="/candidate/applications" className="text-xs font-semibold text-cyan-400 hover:underline">View All &rarr;</Link>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="text-center py-6 text-slate-500 text-xs">Loading application records...</div>
            ) : applications.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs space-y-2">
                <div>No job applications submitted yet.</div>
                <Link to="/candidate/jobs" className="inline-block px-3 py-1.5 bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 rounded-lg text-xs font-bold hover:bg-cyan-600/30">
                  Explore Career Openings
                </Link>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Job Title</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Applied Date</th>
                    <th className="py-2.5 px-3">Stage / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {applications.slice(0, 4).map((app) => (
                    <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-100">{app.jobTitle}</td>
                      <td className="py-2.5 px-3 text-slate-400">{app.department}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">
                        {app.appliedDate || app.createdAt ? new Date(app.appliedDate || app.createdAt).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          app.status === 'SELECTED' ? 'bg-green-950 text-green-400 border-green-800' :
                          app.status === 'SHORTLISTED' ? 'bg-indigo-950 text-indigo-400 border-indigo-800' :
                          app.status === 'INTERVIEW' ? 'bg-amber-950 text-amber-400 border-amber-800' :
                          app.status === 'REJECTED' ? 'bg-rose-950 text-rose-400 border-rose-800' :
                          'bg-slate-950 text-slate-300 border-slate-700'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Scheduled Interviews Preview */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Upcoming Scheduled Interviews</span>
            </h3>
            <Link to="/candidate/interviews" className="text-xs font-semibold text-cyan-400 hover:underline">View Calendar &rarr;</Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-6 text-slate-500 text-xs">Loading interview schedules...</div>
            ) : interviews.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No interviews scheduled at this time.
              </div>
            ) : (
              interviews.slice(0, 3).map((intv) => (
                <div key={intv.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <div className="text-xs font-bold text-slate-100">{intv.jobTitle}</div>
                    <div className="text-[11px] text-cyan-400 font-semibold mt-0.5">{intv.interviewType || intv.round || 'Technical Round'}</div>
                    <div className="text-[10px] text-slate-400 mt-1">Interviewer: {intv.interviewerName}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-amber-400 font-mono">
                      {intv.scheduledTime ? new Date(intv.scheduledTime).toLocaleDateString() : 'Scheduled'}
                    </div>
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

export default CandidateDashboard;
