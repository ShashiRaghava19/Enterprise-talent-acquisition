import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import store from '../../services/store';
import { useAuth } from '../../context/AuthContext';
import { FileCheck2, Filter, Clock, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const CandidateApplications = () => {
  const { user, getOrCreateCandidateProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchCandidateApplications = async () => {
    setLoading(true);
    try {
      const profile = await getOrCreateCandidateProfile(user);
      let appRes;
      if (profile && profile.id) {
        try {
          appRes = await api.get(`/applications/candidate/${profile.id}`);
        } catch (e) {
          appRes = await api.get('/applications');
        }
      } else {
        appRes = await api.get('/applications');
      }

      const allApps = appRes.data || [];
      const myApps = allApps.filter(app => 
        (profile && String(app.candidateId) === String(profile.id)) ||
        app.candidateEmail === user?.email ||
        app.candidateName === user?.name
      );

      setApplications(myApps);
    } catch (err) {
      console.error('Failed to load candidate applications:', err);
      const myApps = store.getApplications().filter(app => 
        app.candidateEmail === user?.email || app.candidateName === user?.name
      );
      setApplications(myApps);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidateApplications();
  }, [user]);

  const filteredApps = applications.filter(app => {
    if (statusFilter && app.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <FileCheck2 className="w-5 h-5 text-cyan-400" />
            <span>My Application Tracker</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Track live application recruitment stages and evaluation status</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex justify-between items-center">
        <div className="flex items-center space-x-3 text-xs">
          <Filter className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-400 font-semibold">Filter by Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Statuses</option>
            <option value="APPLIED">APPLIED</option>
            <option value="SCREENING">SCREENING</option>
            <option value="SHORTLISTED">SHORTLISTED</option>
            <option value="INTERVIEW">INTERVIEW</option>
            <option value="SELECTED">SELECTED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="ON_HOLD">ON_HOLD</option>
          </select>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          Total Applications: <strong className="text-cyan-400">{filteredApps.length}</strong>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Application ID</th>
                <th className="py-3.5 px-4">Job Requisition</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Applied Date</th>
                <th className="py-3.5 px-4">Assigned Recruiter</th>
                <th className="py-3.5 px-4">Recruitment Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-500">Loading your applications...</td>
                </tr>
              ) : filteredApps.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-500">
                    No application records found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-cyan-400 font-bold">
                      APP-{app.id}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-100">
                      {app.jobTitle}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {app.department}
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-400 font-mono">
                      {app.appliedDate || app.createdAt ? new Date(app.appliedDate || app.createdAt).toLocaleDateString() : 'Recent'}
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-300">
                      {app.recruiterName || 'Lead Recruiter'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold border uppercase ${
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CandidateApplications;
