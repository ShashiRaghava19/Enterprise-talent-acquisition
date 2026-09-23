import React, { useState, useEffect } from 'react';
import store from '../services/store';
import { BarChart3, TrendingUp, Award, CheckCircle2, XCircle, Users, Briefcase } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from 'recharts';

const COLORS = ['#38bdf8', '#818cf8', '#a78bfa', '#c084fc', '#34d399', '#10b981', '#f43f5e'];

const Analytics = () => {
  const [pipeline, setPipeline] = useState(store.getPipeline());
  const [candidates, setCandidates] = useState(store.getCandidates());
  const [jobs, setJobs] = useState(store.getJobs());
  const [applications, setApplications] = useState(store.getApplications());
  const [interviews, setInterviews] = useState(store.getInterviews());

  useEffect(() => {
    setPipeline(store.getPipeline());
    setCandidates(store.getCandidates());
    setJobs(store.getJobs());
    setApplications(store.getApplications());
    setInterviews(store.getInterviews());
  }, []);

  const stageData = [
    { stage: 'APPLIED', count: pipeline.filter(p => p.stage === 'APPLIED').length },
    { stage: 'SCREENING', count: pipeline.filter(p => p.stage === 'SCREENING').length },
    { stage: 'SHORTLISTED', count: pipeline.filter(p => p.stage === 'SHORTLISTED').length },
    { stage: 'INTERVIEW', count: pipeline.filter(p => p.stage === 'INTERVIEW').length },
    { stage: 'SELECTED', count: pipeline.filter(p => p.stage === 'SELECTED' || p.stage === 'HIRED').length },
    { stage: 'REJECTED', count: pipeline.filter(p => p.stage === 'REJECTED').length },
  ];

  const appByJobData = jobs.map(j => ({
    title: j.title.length > 18 ? j.title.substring(0, 16) + '...' : j.title,
    applications: applications.filter(a => String(a.jobId) === String(j.id)).length
  }));

  const selectedCount = pipeline.filter(p => p.stage === 'SELECTED' || p.stage === 'HIRED').length;
  const rejectedCount = pipeline.filter(p => p.stage === 'REJECTED').length;
  const outcomeData = [
    { name: 'Selected / Hired', value: selectedCount || 1, color: '#10b981' },
    { name: 'Rejected', value: rejectedCount || 1, color: '#f43f5e' },
    { name: 'In Evaluation', value: pipeline.length - selectedCount - rejectedCount, color: '#38bdf8' }
  ];

  const recruiters = [
    { name: 'Lead Recruiter', jobs: jobs.length, apps: applications.length, shortlisted: store.getMetrics().shortlisted, interviews: interviews.length, selected: selectedCount },
    { name: 'Meera Nair', jobs: 2, apps: 4, shortlisted: 2, interviews: 1, selected: 1 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <span>Recruitment Analytics & Funnel Metrics</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Strategic insights into hiring velocity, pipeline conversion, and recruiter performance</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 font-medium">Total Pipeline Volume</div>
          <div className="text-2xl font-bold text-slate-100 mt-1">{pipeline.length} Candidates</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 font-medium">Total Applications</div>
          <div className="text-2xl font-bold text-cyan-400 mt-1">{applications.length} Submissions</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 font-medium">Completed Interviews</div>
          <div className="text-2xl font-bold text-amber-400 mt-1">{interviews.filter(i => i.status === 'COMPLETED').length} Sessions</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs text-slate-400 font-medium">Selection Rate</div>
          <div className="text-2xl font-bold text-green-400 mt-1">{pipeline.length > 0 ? ((selectedCount / pipeline.length) * 100).toFixed(1) : 0}%</div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidates by Stage Bar Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Candidates Volume by Pipeline Stage</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="stage" stroke="#64748b" fontSize={10} interval={0} angle={-15} textAnchor="end" />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#0284c7" radius={[6, 6, 0, 0]}>
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Applications by Job */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Applications Volume by Job Requisition</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appByJobData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="title" stroke="#64748b" fontSize={10} interval={0} angle={-15} textAnchor="end" />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="applications" fill="#818cf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recruiter Performance Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center space-x-2">
          <Award className="w-4 h-4 text-cyan-400" />
          <span>Recruiter Sourcing & Pipeline Performance</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Recruiter</th>
                <th className="py-3 px-4">Jobs Managed</th>
                <th className="py-3 px-4">Applications Received</th>
                <th className="py-3 px-4">Shortlisted</th>
                <th className="py-3 px-4">Interviews Conducted</th>
                <th className="py-3 px-4">Candidates Selected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {recruiters.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-100">{r.name}</td>
                  <td className="py-3 px-4 font-mono text-cyan-400">{r.jobs}</td>
                  <td className="py-3 px-4 font-mono text-purple-400">{r.apps}</td>
                  <td className="py-3 px-4 font-mono text-indigo-400">{r.shortlisted}</td>
                  <td className="py-3 px-4 font-mono text-amber-400">{r.interviews}</td>
                  <td className="py-3 px-4 font-mono text-green-400 font-bold">{r.selected}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
