import React, { useState, useEffect } from 'react';
import api from '../services/api';
import KanbanBoard from '../components/KanbanBoard';
import { GitMerge, Filter, RefreshCw, BarChart2 } from 'lucide-react';

const Pipeline = () => {
  const [kanbanData, setKanbanData] = useState({});
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchKanban = async () => {
    setLoading(true);
    try {
      const res = await api.get('/pipeline/kanban', {
        params: { jobId: selectedJobId || undefined }
      });
      setKanbanData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs');
        setJobs(res.data);
      } catch (err) {}
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    fetchKanban();
  }, [selectedJobId]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <GitMerge className="w-5 h-5 text-cyan-400" />
            <span>Recruitment Pipeline Kanban</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">9-Stage Candidate Orchestration & Transition Lifecycle Engine</p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="w-64">
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              <option value="">All Job Positions</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchKanban}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors"
            title="Refresh Board"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-xs">Loading Kanban Board...</div>
      ) : (
        <KanbanBoard kanbanData={kanbanData} onRefresh={fetchKanban} />
      )}
    </div>
  );
};

export default Pipeline;
