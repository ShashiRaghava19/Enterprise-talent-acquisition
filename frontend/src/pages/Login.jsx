import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Cpu, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('admin@company.com');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await login(email, password);
    if (res.success) {
      if (res.user && res.user.role === 'CANDIDATE') {
        navigate('/candidate/dashboard');
      } else {
        navigate('/');
      }
    } else {
      setErrorMsg(res.error);
    }
  };

  const handleQuickLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative z-10">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mb-4 shadow-lg shadow-cyan-500/10">
            <Cpu className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-100">Enterprise Talent Acquisition</h1>
          <p className="text-xs text-slate-400 mt-1">Candidate Pipeline Orchestration Engine</p>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 bg-rose-950/40 border border-rose-800 text-rose-300 text-xs rounded-xl flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Portal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Quick Logins */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <div className="text-[11px] font-semibold text-slate-400 mb-2">Quick Demo Roles (Click to fill):</div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@company.com')}
              className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg text-left text-purple-300 hover:border-purple-500/40 transition-colors"
            >
              <div className="font-semibold text-xs">Admin</div>
              <div className="text-[10px] text-slate-400">admin@company.com</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('hr@company.com')}
              className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg text-left text-blue-300 hover:border-blue-500/40 transition-colors"
            >
              <div className="font-semibold text-xs">HR Manager</div>
              <div className="text-[10px] text-slate-400">hr@company.com</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('recruiter@company.com')}
              className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg text-left text-emerald-300 hover:border-emerald-500/40 transition-colors"
            >
              <div className="font-semibold text-xs">Recruiter</div>
              <div className="text-[10px] text-slate-400">recruiter@company.com</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('interviewer@company.com')}
              className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 rounded-lg text-left text-amber-300 hover:border-amber-500/40 transition-colors"
            >
              <div className="font-semibold text-xs">Interviewer</div>
              <div className="text-[10px] text-slate-400">interviewer@company.com</div>
            </button>
          </div>
          
          <div className="mt-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('candidate.portal@test.com')}
              className="w-full p-2 bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-700/60 rounded-lg text-left text-cyan-300 transition-colors flex justify-between items-center"
            >
              <div>
                <div className="font-semibold text-xs">Candidate Portal Demo User</div>
                <div className="text-[10px] text-cyan-400/80">candidate.portal@test.com</div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                Candidate
              </span>
            </button>
          </div>
        </div>

        <div className="mt-5 text-center text-xs text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-cyan-400 hover:underline font-semibold">
            Register new user
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
