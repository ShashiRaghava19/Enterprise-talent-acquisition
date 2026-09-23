import React, { useState } from 'react';
import { ArrowRight, History, UserCheck } from 'lucide-react';
import api from '../services/api';
import store from '../services/store';

const STAGES = [
  { key: 'APPLIED', label: 'APPLIED', color: 'bg-slate-800 text-slate-300 border-slate-700' },
  { key: 'SCREENING', label: 'SCREENING', color: 'bg-indigo-950/40 text-indigo-400 border-indigo-800/50' },
  { key: 'SHORTLISTED', label: 'SHORTLISTED', color: 'bg-blue-950/40 text-blue-400 border-blue-800/50' },
  { key: 'INTERVIEW', label: 'INTERVIEW', color: 'bg-amber-950/40 text-amber-400 border-amber-800/50' },
  { key: 'SELECTED', label: 'SELECTED', color: 'bg-green-950/60 text-green-400 border-green-700' },
  { key: 'REJECTED', label: 'REJECTED', color: 'bg-rose-950/40 text-rose-400 border-rose-800/50' },
  { key: 'ON_HOLD', label: 'ON HOLD', color: 'bg-purple-950/40 text-purple-400 border-purple-800/50' },
];

const KanbanBoard = ({ kanbanData, onRefresh }) => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [targetStage, setTargetStage] = useState('');
  const [comments, setComments] = useState('');
  const [historyModalCard, setHistoryModalCard] = useState(null);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [moving, setMoving] = useState(false);

  const handleOpenMoveModal = (card) => {
    setSelectedCard(card);
    setTargetStage(card.currentStage || card.stage || 'APPLIED');
    setComments('');
  };

  const handleMoveSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCard || !targetStage) return;

    setMoving(true);
    const oldStage = selectedCard.currentStage || selectedCard.stage;

    try {
      // 1. Move backend pipeline stage
      await api.post(`/pipeline/${selectedCard.id}/move`, {
        toStage: targetStage,
        movedByName: 'Recruiter',
        comments: comments || `Moved stage from ${oldStage} to ${targetStage}`
      });

      // 2. Sync application status in backend
      if (selectedCard.applicationId) {
        try {
          await api.patch(`/applications/${selectedCard.applicationId}/status`, { status: targetStage });
        } catch (appErr) {}
      }

      // 3. Sync candidate status in backend
      if (selectedCard.candidateId) {
        try {
          await api.patch(`/candidates/${selectedCard.candidateId}/status`, { status: targetStage });
        } catch (candErr) {}
      }

      store.logActivity(`${selectedCard.candidateName} moved from ${oldStage} to ${targetStage}`, 'Recruiter');
      store.logAudit('Recruiter', 'RECRUITER', 'MOVE_STAGE', 'PIPELINE', `PIPE-${selectedCard.id}`, `Moved ${selectedCard.candidateName} stage to ${targetStage}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to move candidate stage.');
    } finally {
      setMoving(false);
      setSelectedCard(null);
      if (onRefresh) onRefresh();
    }
  };

  const handleOpenHistory = async (card) => {
    setHistoryModalCard(card);
    try {
      const res = await api.get(`/pipeline/${card.id}/history`);
      setHistoryLogs(res.data);
    } catch (err) {
      setHistoryLogs(card.history || []);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex overflow-x-auto pb-4 gap-4 scrollbar-thin">
        {STAGES.map((stage) => {
          const cards = kanbanData[stage.key] || [];

          return (
            <div key={stage.key} className="w-80 shrink-0 bg-slate-900/60 rounded-xl border border-slate-800 p-3 flex flex-col max-h-[750px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3 px-1">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${stage.color}`}>
                  {stage.label}
                </span>
                <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                  {cards.length}
                </span>
              </div>

              <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                {cards.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-600 border border-dashed border-slate-800/80 rounded-lg">
                    No candidates in stage
                  </div>
                ) : (
                  cards.map((card) => (
                    <div
                      key={card.id}
                      className="bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-xl p-3.5 shadow-sm transition-all hover:shadow-cyan-950/20 group"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                            {card.candidateName}
                          </h4>
                          <p className="text-[11px] text-cyan-400/90 font-medium mt-0.5">
                            {card.jobTitle}
                          </p>
                        </div>
                        <button
                          onClick={() => handleOpenHistory(card)}
                          title="View Stage History"
                          className="text-slate-500 hover:text-slate-300 p-1 rounded hover:bg-slate-800 transition-colors"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {card.skills && (
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {(Array.isArray(card.skills) ? card.skills : card.skills.split(',')).slice(0, 3).map((sk, idx) => (
                            <span key={idx} className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700/50">
                              {sk.trim()}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                        <span className="flex items-center space-x-1">
                          <UserCheck className="w-3 h-3 text-slate-500" />
                          <span>{card.assignedRecruiterName || 'Lead Recruiter'}</span>
                        </span>
                        <span>{card.experienceYears ? `${card.experienceYears}y exp` : '3y exp'}</span>
                      </div>

                      <button
                        onClick={() => handleOpenMoveModal(card)}
                        className="mt-3 w-full py-1.5 bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-all flex items-center justify-center space-x-1.5"
                      >
                        <span>Move Stage</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Move Stage Modal */}
      {selectedCard && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2 pb-2 border-b border-slate-800">
              <ArrowRight className="w-4 h-4 text-cyan-400" />
              <span>Move Candidate Pipeline Stage</span>
            </h3>

            <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div className="text-xs font-semibold text-slate-200">{selectedCard.candidateName}</div>
              <div className="text-[11px] text-cyan-400">{selectedCard.jobTitle}</div>
              <div className="text-[10px] text-slate-400 mt-1">Current Stage: <span className="text-amber-400 font-mono font-bold">{selectedCard.currentStage || selectedCard.stage}</span></div>
            </div>

            <form onSubmit={handleMoveSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Target Pipeline Stage *</label>
                <select
                  value={targetStage}
                  onChange={(e) => setTargetStage(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
                >
                  {STAGES.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Stage Transition Remarks / Notes</label>
                <textarea
                  rows="3"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Reason for candidate stage transition..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-100"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg font-medium hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={moving}
                  className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-slate-950 font-bold rounded-lg shadow-md"
                >
                  {moving ? 'Updating...' : 'Confirm Stage Move'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Audit Log Modal */}
      {historyModalCard && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                  <History className="w-4 h-4 text-cyan-400" />
                  <span>Candidate Stage History</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{historyModalCard.candidateName} &bull; {historyModalCard.jobTitle}</p>
              </div>
              <button
                onClick={() => setHistoryModalCard(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-slate-800"
              >
                Close
              </button>
            </div>

            <div className="mt-4 overflow-y-auto space-y-3 flex-1 pr-1 text-xs">
              {(!historyLogs || historyLogs.length === 0) ? (
                <div className="text-center py-8 text-slate-500">No stage history entries recorded yet.</div>
              ) : (
                historyLogs.map((log, idx) => (
                  <div key={idx} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                    <div className="flex justify-between items-center text-slate-400 text-[10px]">
                      <span className="font-semibold text-cyan-400">{log.movedByName || log.movedBy || 'Recruiter'}</span>
                      <span className="font-mono">{log.timestamp ? new Date(log.timestamp).toLocaleString() : (log.date || 'Recently')}</span>
                    </div>
                    <div className="mt-1.5 flex items-center space-x-2 font-mono">
                      <span className="text-slate-400">{log.fromStage || 'INITIAL'}</span>
                      <ArrowRight className="w-3 h-3 text-cyan-400" />
                      <span className="text-emerald-400 font-bold">{log.toStage || log.stage}</span>
                    </div>
                    {log.comments && (
                      <div className="mt-2 text-slate-300 bg-slate-900 p-2 rounded border border-slate-800/60 text-[11px]">
                        "{log.comments}"
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KanbanBoard;
