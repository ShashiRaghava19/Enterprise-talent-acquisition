import React, { useState, useEffect } from 'react';
import api from '../services/api';
import store from '../services/store';
import { useAuth } from '../context/AuthContext';
import { FileCheck2, Plus, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const Applications = () => {
  const { user, getOrCreateCandidateProfile } = useAuth();
  const role = user?.role || 'ADMIN';
  const [applications, setApplications] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [candidateId, setCandidateId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [jobFilter, setJobFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Apply Form State
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  const fetchApplicationsData = async () => {
    setLoading(true);
    try {
      let currentCandId = candidateId;
      if (role === 'CANDIDATE' && !currentCandId) {
        const candProfile = await getOrCreateCandidateProfile(user);
        if (candProfile) {
          currentCandId = candProfile.id;
          setCandidateId(candProfile.id);
        }
      }

      let appRes;
      if (role === 'CANDIDATE' && currentCandId) {
        try {
          appRes = await api.get(`/applications/candidate/${currentCandId}`);
        } catch (e) {
          appRes = await api.get('/applications');
        }
      } else {
        appRes = await api.get('/applications');
      }

      const [candRes, jobRes] = await Promise.all([
        api.get('/candidates'),
        api.get('/jobs')
      ]);
      setApplications(appRes.data || []);
      setCandidates(candRes.data || []);
      setJobs(jobRes.data || []);
    } catch (err) {
      console.error('Failed to load applications data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicationsData();
  }, [user]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!selectedCandidateId || !selectedJobId) return;

    const cand = candidates.find(c => String(c.id) === String(selectedCandidateId));
    const job = jobs.find(j => String(j.id) === String(selectedJobId));

    try {
      const appRes = await api.post('/applications', {
        candidateId: Number(selectedCandidateId),
        candidateName: cand ? cand.fullName : 'Candidate',
        candidateEmail: cand ? cand.email : '',
        jobId: Number(selectedJobId),
        jobTitle: job ? job.title : 'Job',
        department: job ? job.department : 'Engineering',
        status: 'APPLIED',
        recruiterId: 3,
        recruiterName: 'Lead Recruiter',
        coverLetter: coverLetter || 'Candidate application submitted for review.',
        matchScore: Math.floor(Math.random() * 20) + 80
      });

      const savedApp = appRes.data;

      try {
        await api.post('/pipeline', {
          applicationId: savedApp.id,
          candidateId: Number(selectedCandidateId),
          candidateName: cand ? cand.fullName : 'Candidate',
          candidateEmail: cand ? cand.email : '',
          skills: cand ? (Array.isArray(cand.primarySkills) ? cand.primarySkills.join(', ') : cand.skills || 'Java, SQL') : 'Java, SQL',
          experienceYears: cand ? (cand.totalExperience || cand.experienceYears || 3) : 3,
          jobId: Number(selectedJobId),
          jobTitle: job ? job.title : 'Job',
          currentStage: 'APPLIED',
          assignedRecruiterId: 3,
          assignedRecruiterName: 'Lead Recruiter'
        });
      } catch (pipeErr) {
        console.warn('Pipeline entry initialized or existing:', pipeErr);
      }

      store.logActivity(`${cand ? cand.fullName : 'New candidate'} applied for ${job ? job.title : 'Job'} (Status: APPLIED)`, 'Lead Recruiter');
      store.logAudit('Lead Recruiter', 'RECRUITER', 'CREATE', 'APPLICATION', `APP-${savedApp.id}`, `Created Application for ${cand ? cand.fullName : 'Candidate'}`);

      setShowApplyModal(false);
      setSelectedCandidateId('');
      setSelectedJobId('');
      setCoverLetter('');
      fetchApplicationsData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit candidate application.');
    }
  };

  const handleStatusChange = async (app, newStatus) => {
    try {
      await api.patch(`/applications/${app.id}/status`, { status: newStatus });
      try { await api.patch(`/candidates/${app.candidateId}/status`, { status: newStatus }); } catch (e) {}

      try {
        const pipeRes = await api.get(`/pipeline/application/${app.id}`);
        if (pipeRes.data) {
          await api.post(`/pipeline/${pipeRes.data.id}/move`, {
            toStage: newStatus,
            movedByName: 'Recruiter',
            comments: `Application status updated to ${newStatus}`
          });
        }
      } catch (e) {}

      store.logActivity(`Application for ${app.candidateName} updated to ${newStatus}`, 'Recruiter');
      fetchApplicationsData();
    } catch (err) {
      alert('Failed to update application status.');
    }
  };

  const filteredApps = applications.filter(app => {
    if (role === 'CANDIDATE') {
      const currentEmail = user?.email || '';
      const currentName = user?.name || '';
      const matchesUser = (app.candidateEmail === currentEmail) || 
                          (app.candidateName === currentName) || 
                          (candidateId && String(app.candidateId) === String(candidateId));
      if (!matchesUser) return false;
    }
    if (statusFilter && app.status !== statusFilter) return false;
    if (jobFilter && String(app.jobId) !== String(jobFilter)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <FileCheck2 className="w-5 h-5 text-cyan-400" />
            <span>Job Applications & Submissions Tracker</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Cross-referencing candidates with job requisitions via backend APIs</p>
        </div>
        {role !== 'CANDIDATE' && (
          <button
            onClick={() => setShowApplyModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Candidate Application</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Job Requisitions</option>
            {jobs.map(j => (
              <option key={j.id} value={j.id}>{j.title} ({j.department})</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Application Statuses</option>
            <option value="APPLIED">APPLIED</option>
            <option value="SCREENING">SCREENING</option>
            <option value="SHORTLISTED">SHORTLISTED</option>
            <option value="INTERVIEW">INTERVIEW</option>
            <option value="SELECTED">SELECTED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="ON_HOLD">ON_HOLD</option>
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Application ID</th>
                <th className="py-3.5 px-4">Candidate</th>
                <th className="py-3.5 px-4">Job Requisition</th>
                <th className="py-3.5 px-4">Applied Date</th>
                <th className="py-3.5 px-4">Recruiter</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500">Loading application records...</td>
                </tr>
              ) : filteredApps.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500">No application records found matching criteria.</td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-cyan-400 font-bold">
                      APP-{app.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <Link to={`/candidates/${app.candidateId}`} className="font-bold text-slate-100 hover:text-cyan-400">
                        {app.candidateName}
                      </Link>
                      <div className="text-[10px] text-slate-400">{app.candidateEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-cyan-400">{app.jobTitle}</div>
                      <div className="text-[10px] text-slate-400">{app.department}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-400 font-mono">
                      {app.appliedDate || app.createdAt ? new Date(app.appliedDate || app.createdAt).toLocaleDateString() : 'Today'}
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-300">
                      {app.recruiterName || 'Lead Recruiter'}
                    </td>
                    <td className="py-3.5 px-4">
                      {role === 'CANDIDATE' ? (
                        <span className={`px-2.5 py-1 rounded text-[10px] font-bold border uppercase ${
                          app.status === 'SELECTED' ? 'bg-green-950 text-green-400 border-green-800' :
                          app.status === 'SHORTLISTED' ? 'bg-indigo-950 text-indigo-400 border-indigo-800' :
                          app.status === 'INTERVIEW' ? 'bg-amber-950 text-amber-400 border-amber-800' :
                          app.status === 'REJECTED' ? 'bg-rose-950 text-rose-400 border-rose-800' :
                          'bg-slate-950 text-slate-300 border-slate-700'
                        }`}>
                          {app.status}
                        </span>
                      ) : (
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app, e.target.value)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase bg-slate-950 cursor-pointer ${
                            app.status === 'SELECTED' ? 'text-green-400 border-green-800' :
                            app.status === 'SHORTLISTED' ? 'text-indigo-400 border-indigo-800' :
                            app.status === 'INTERVIEW' ? 'text-amber-400 border-amber-800' :
                            app.status === 'REJECTED' ? 'text-rose-400 border-rose-800' :
                            'text-slate-300 border-slate-700'
                          }`}
                        >
                          <option value="APPLIED">APPLIED</option>
                          <option value="SCREENING">SCREENING</option>
                          <option value="SHORTLISTED">SHORTLISTED</option>
                          <option value="INTERVIEW">INTERVIEW</option>
                          <option value="SELECTED">SELECTED</option>
                          <option value="REJECTED">REJECTED</option>
                          <option value="ON_HOLD">ON_HOLD</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to="/pipeline"
                        className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition-colors"
                      >
                        <span>Pipeline</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Apply */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>Submit Candidate Application</span>
            </h3>

            <form onSubmit={handleApply} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Select Candidate *</label>
                <select
                  required value={selectedCandidateId} onChange={e => setSelectedCandidateId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100"
                >
                  <option value="">-- Choose Candidate --</option>
                  {candidates.map(c => (
                    <option key={c.id} value={c.id}>{c.fullName} ({c.title || c.currentJobTitle || 'Candidate'})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Select Job Requisition *</label>
                <select
                  required value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100"
                >
                  <option value="">-- Choose Job Requisition --</option>
                  {jobs.map(j => (
                    <option key={j.id} value={j.id}>{j.title} ({j.department})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Cover Note / Remarks</label>
                <textarea
                  rows="3" value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                  placeholder="Candidate introductory statement or submission remarks..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button" onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-medium hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-slate-950 font-bold rounded-lg text-xs hover:from-cyan-500 hover:to-blue-500 shadow-md"
                >
                  Submit Application (Status: APPLIED)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
