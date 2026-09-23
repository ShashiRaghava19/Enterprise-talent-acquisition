import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import store from '../../services/store';
import { useAuth } from '../../context/AuthContext';
import { 
  Briefcase, 
  Search, 
  MapPin, 
  DollarSign, 
  Clock, 
  Send, 
  CheckCircle, 
  ExternalLink,
  Building,
  FileText
} from 'lucide-react';

const CandidateJobs = () => {
  const { user, getOrCreateCandidateProfile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('');
  const [viewingJob, setViewingJob] = useState(null);

  // Apply Modal State
  const [applyingJob, setApplyingJob] = useState(null);
  const [candidateCoverNote, setCandidateCoverNote] = useState('');
  const [candidateSkills, setCandidateSkills] = useState('Java, Spring Boot, Microservices, React, SQL');
  const [submitting, setSubmitting] = useState(false);

  const fetchJobsData = async () => {
    setLoading(true);
    try {
      const profile = await getOrCreateCandidateProfile(user);
      const [jobsRes, appsRes] = await Promise.all([
        api.get('/jobs'),
        profile && profile.id ? api.get(`/applications/candidate/${profile.id}`).catch(() => api.get('/applications')) : api.get('/applications')
      ]);

      setJobs(jobsRes.data || []);
      setApplications(appsRes.data || []);
    } catch (err) {
      console.error('Failed to load candidate jobs:', err);
      setJobs(store.getJobs());
      setApplications(store.getApplications());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobsData();
  }, [user]);

  const hasCandidateApplied = (jobId) => {
    if (!user) return false;
    return applications.some(a => 
      String(a.jobId) === String(jobId) && 
      (a.candidateEmail === user.email || a.candidateName === user.name)
    );
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyingJob || !user) return;

    if (hasCandidateApplied(applyingJob.id)) {
      alert('You have already applied for this job requisition.');
      setApplyingJob(null);
      return;
    }

    setSubmitting(true);

    try {
      // 1. Resolve real Candidate Service Candidate Record
      const candProfile = await getOrCreateCandidateProfile(user);
      const realCandidateId = candProfile && candProfile.id ? candProfile.id : 1;

      // 2. Prepare Application payload
      const appPayload = {
        candidateId: realCandidateId,
        candidateName: candProfile?.fullName || user.name,
        candidateEmail: user.email,
        jobId: Number(applyingJob.id),
        jobTitle: applyingJob.title,
        department: applyingJob.department,
        status: 'APPLIED',
        coverLetter: candidateCoverNote || 'Submitted job application via Candidate Portal.',
        recruiterId: 3,
        recruiterName: 'Lead Recruiter'
      };

      // 3. Send POST /api/applications via API Gateway
      const response = await api.post('/applications', appPayload);
      const returnedApp = response.data;

      // 4. Initialize Pipeline Service at stage APPLIED
      try {
        await api.post('/pipeline', {
          applicationId: returnedApp.id,
          candidateId: realCandidateId,
          candidateName: returnedApp.candidateName || user.name,
          candidateEmail: user.email,
          skills: candidateSkills || candProfile?.skills || 'Java, React, SQL',
          experienceYears: candProfile?.experienceYears || 4,
          jobId: Number(applyingJob.id),
          jobTitle: applyingJob.title,
          currentStage: 'APPLIED',
          assignedRecruiterName: 'Lead Recruiter'
        });
      } catch (pipeErr) {
        console.warn('Pipeline service initialization notice:', pipeErr);
      }

      store.addApplication(returnedApp);
      store.logActivity(`Candidate ${user.name} applied for ${applyingJob.title} (Status: APPLIED)`, user.name);

      alert(`Application submitted successfully! Application ID: APP-${returnedApp.id} (Initial Stage: APPLIED)`);
      setApplyingJob(null);
      fetchJobsData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to submit application.';
      if (msg.toLowerCase().includes('already applied') || err.response?.status === 400 || err.response?.status === 500) {
        alert('You have already applied for this job.');
      } else {
        alert(`Application submission failed: ${msg}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (search) {
      const q = search.toLowerCase();
      const matchTitle = job.title?.toLowerCase().includes(q);
      const matchSkills = Array.isArray(job.requiredSkills) 
        ? job.requiredSkills.some(s => s.toLowerCase().includes(q))
        : job.requiredSkills?.toLowerCase().includes(q);
      if (!matchTitle && !matchSkills) return false;
    }
    if (department && job.department !== department) return false;
    if (workModeFilter && job.workMode !== workModeFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <Briefcase className="w-5 h-5 text-cyan-400" />
            <span>Career Job Opportunities</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Browse active job requisitions and submit application directly to HR</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search job title, skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Data & AI">Data & AI</option>
            <option value="DevOps & SRE">DevOps & SRE</option>
            <option value="Analytics">Analytics</option>
            <option value="Product">Product</option>
          </select>
        </div>

        <div>
          <select
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="">All Work Modes</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Remote">Remote</option>
          </select>
        </div>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-xs">Loading career job requisitions...</div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-xs">
          No job requisitions found matching search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <div key={job.id} className="bg-slate-900 border border-slate-800 hover:border-cyan-500/30 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all group">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 uppercase">
                      {job.department}
                    </span>
                    <h3 className="text-sm font-bold text-slate-100 mt-2 group-hover:text-cyan-400 transition-colors">
                      {job.title}
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-950/50 text-green-400 border border-green-800">
                    {job.status || 'OPEN'}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-slate-400">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate">{job.location} ({job.workMode || 'Hybrid'})</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                    <span>{job.salaryRange || `₹${job.minSalary || '12L'} - ₹${job.maxSalary || '18L'}`}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{job.experienceLevel || `${job.minExperience || 3}+ Yrs Exp`}</span>
                  </span>
                </div>

                <p className="text-xs text-slate-300 mt-3 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>

                {job.requiredSkills && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {(Array.isArray(job.requiredSkills) ? job.requiredSkills : String(job.requiredSkills).split(',')).map((sk, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700/60">
                        {String(sk).trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-400">Requisition ID: <strong className="text-cyan-400">JOB-{job.id}</strong></span>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setViewingJob(job)}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    View Details
                  </button>

                  {hasCandidateApplied(job.id) ? (
                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold flex items-center space-x-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Already Applied</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => setApplyingJob(job)}
                      className="px-4 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md shadow-cyan-500/20 flex items-center space-x-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Apply Now</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Job Specs Modal */}
      {viewingJob && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto scrollbar-thin space-y-4 text-xs">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 uppercase">
                  {viewingJob.department}
                </span>
                <h3 className="text-base font-bold text-slate-100 mt-1">{viewingJob.title}</h3>
              </div>
              <button onClick={() => setViewingJob(null)} className="text-slate-400 hover:text-slate-200 font-bold text-sm">&times;</button>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-300">
              <div><strong className="text-slate-500 uppercase text-[10px]">Location</strong><div className="mt-0.5 font-medium">{viewingJob.location}</div></div>
              <div><strong className="text-slate-500 uppercase text-[10px]">Work Mode</strong><div className="mt-0.5 font-medium">{viewingJob.workMode || 'Hybrid'}</div></div>
              <div><strong className="text-slate-500 uppercase text-[10px]">Salary Range</strong><div className="mt-0.5 font-medium">{viewingJob.salaryRange || 'Competitive'}</div></div>
            </div>

            <div>
              <h4 className="font-bold text-slate-200 mb-1">Description</h4>
              <p className="text-slate-300 leading-relaxed">{viewingJob.description || viewingJob.requirements}</p>
            </div>

            {viewingJob.requirements && (
              <div>
                <h4 className="font-bold text-slate-200 mb-1">Requirements & Qualifications</h4>
                <p className="text-slate-300 leading-relaxed">{viewingJob.requirements}</p>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-800 space-x-3">
              <button onClick={() => setViewingJob(null)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-medium">Close</button>
              {!hasCandidateApplied(viewingJob.id) && (
                <button
                  onClick={() => {
                    const target = viewingJob;
                    setViewingJob(null);
                    setApplyingJob(target);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Apply Now</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Candidate Apply Modal */}
      {applyingJob && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Send className="w-4 h-4 text-cyan-400" />
              <span>Apply for {applyingJob.title}</span>
            </h3>

            <form onSubmit={handleApplySubmit} className="mt-4 space-y-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 space-y-1">
                <div className="font-bold text-slate-100">{applyingJob.title}</div>
                <div className="text-cyan-400 font-semibold">{applyingJob.department} &bull; {applyingJob.location} ({applyingJob.workMode || 'Hybrid'})</div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Applicant Name</label>
                <input type="text" disabled value={user?.name || ''} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-400 font-semibold cursor-not-allowed" />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Applicant Email</label>
                <input type="email" disabled value={user?.email || ''} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-400 font-semibold cursor-not-allowed" />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Primary Technical Skills *</label>
                <input
                  type="text"
                  required
                  value={candidateSkills}
                  onChange={(e) => setCandidateSkills(e.target.value)}
                  placeholder="Java, Spring Boot, React, SQL..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100 focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Cover Note / Remarks</label>
                <textarea
                  rows="3"
                  value={candidateCoverNote}
                  onChange={(e) => setCandidateCoverNote(e.target.value)}
                  placeholder="Briefly state your experience and why you are a great fit..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-slate-100 focus:border-cyan-500"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setApplyingJob(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-medium hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-slate-950 font-bold rounded-lg text-xs hover:from-cyan-500 hover:to-blue-500 shadow-md flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Submit Application (Stage: APPLIED)'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateJobs;
