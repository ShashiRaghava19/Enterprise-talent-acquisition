import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, MapPin, DollarSign, ArrowLeft, Users, FileCheck2, ExternalLink } from 'lucide-react';

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobData = async () => {
      try {
        const jobRes = await api.get(`/jobs/${id}`);
        setJob(jobRes.data);

        const appRes = await api.get(`/applications/job/${id}`);
        setApplications(appRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobData();
  }, [id]);

  if (loading) return <div className="text-center py-12 text-slate-500 text-xs">Loading job specification...</div>;
  if (!job) return <div className="text-center py-12 text-rose-400 text-xs">Job requisition not found.</div>;

  return (
    <div className="space-y-6">
      <Link to="/jobs" className="inline-flex items-center space-x-1 text-xs text-cyan-400 hover:underline font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Requisitions</span>
      </Link>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex justify-between items-start">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 uppercase">
            {job.department}
          </span>
          <h1 className="text-2xl font-bold text-slate-100 mt-2">{job.title}</h1>
          <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-400">
            <span className="flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              <span>{job.location}</span>
            </span>
            <span className="flex items-center space-x-1">
              <DollarSign className="w-3.5 h-3.5 text-slate-500" />
              <span>{job.salaryRange}</span>
            </span>
            <span>Type: <strong className="text-slate-200">{job.employmentType}</strong></span>
          </div>
        </div>

        <span className={`px-3 py-1 rounded-lg text-xs font-bold border ${
          job.status === 'OPEN' ? 'bg-green-950/60 text-green-400 border-green-700' : 'bg-slate-800 text-slate-400'
        }`}>
          {job.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Job Description</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{job.description || 'No details provided.'}</p>

            {job.requirements && (
              <>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pt-3 border-t border-slate-800">Key Requirements</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{job.requirements}</p>
              </>
            )}

            {job.requiredSkills && (
              <>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pt-3 border-t border-slate-800">Required Skillsets</h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.split(',').map((sk, i) => (
                    <span key={i} className="text-xs bg-slate-800 text-cyan-300 px-3 py-1 rounded-lg border border-slate-700 font-medium">
                      {sk.trim()}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Applicants for this Job */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Applicants for this position ({applications.length})</span>
              <Link to="/pipeline" className="text-cyan-400 text-[10px] hover:underline">Kanban Board &rarr;</Link>
            </h3>

            {applications.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">No candidates have applied for this position yet.</div>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div key={app.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-center">
                    <div>
                      <div className="text-xs font-bold text-slate-200">{app.candidateName}</div>
                      <div className="text-[10px] text-slate-400">{app.candidateEmail}</div>
                      <div className="text-[10px] text-cyan-400 mt-1">Status: {app.status}</div>
                    </div>
                    <Link
                      to={`/candidates/${app.candidateId}`}
                      className="p-1.5 bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white rounded-lg transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
