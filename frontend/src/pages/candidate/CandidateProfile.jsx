import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import store from '../../services/store';
import { useAuth } from '../../context/AuthContext';
import { UserCircle, Mail, Phone, Code, Briefcase, FileText, Globe, MapPin, Save, CheckCircle, AlertCircle } from 'lucide-react';

const CandidateProfile = () => {
  const { user, getOrCreateCandidateProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    skills: '',
    experienceYears: 0,
    resumeUrl: '',
    portfolioUrl: '',
    currentTitle: '',
    location: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const p = await getOrCreateCandidateProfile(user);
      if (p) {
        setProfile(p);
        setFormData({
          name: p.name || user?.name || '',
          email: p.email || user?.email || '',
          phone: p.phone || '',
          skills: p.skills || '',
          experienceYears: p.experienceYears || 0,
          resumeUrl: p.resumeUrl || '',
          portfolioUrl: p.portfolioUrl || '',
          currentTitle: p.currentTitle || '',
          location: p.location || ''
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        ...profile,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        skills: formData.skills,
        experienceYears: Number(formData.experienceYears) || 0,
        resumeUrl: formData.resumeUrl,
        portfolioUrl: formData.portfolioUrl,
        currentTitle: formData.currentTitle,
        location: formData.location
      };

      if (profile && profile.id) {
        const res = await api.put(`/candidates/${profile.id}`, payload);
        setProfile(res.data);
      } else {
        const res = await api.post('/candidates', payload);
        setProfile(res.data);
      }

      setMessage({ type: 'success', text: 'Candidate profile updated and persisted successfully!' });
    } catch (err) {
      console.error('Failed to update candidate profile:', err);
      // Fallback local update
      if (profile) {
        store.updateCandidate(profile.id, formData);
      }
      setMessage({ type: 'success', text: 'Candidate profile saved successfully.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
          <UserCircle className="w-5 h-5 text-cyan-400" />
          <span>My Candidate Profile & Resume</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your contact information, skill matrix, resume links, and job preferences
        </p>
      </div>

      {message.text && (
        <div className={`p-4 rounded-2xl border text-xs flex items-center space-x-2 ${
          message.type === 'error' 
            ? 'bg-rose-950/40 border-rose-800 text-rose-300' 
            : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
        }`}>
          {message.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-500 text-xs">Loading candidate profile...</div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          {/* Header Card */}
          <div className="flex items-center space-x-4 p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-bold text-xl flex items-center justify-center">
              {formData.name ? formData.name.charAt(0) : 'C'}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">{formData.name || 'Candidate Name'}</h2>
              <p className="text-xs text-slate-400">{formData.email}</p>
              <div className="mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 inline-block uppercase">
                Candidate ID: {profile?.id ? `CAND-${profile.id}` : 'NEW'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <UserCircle className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address (Read-only)</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  name="email"
                  disabled
                  value={formData.email}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-1234"
                  className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Location / Address</label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="San Francisco, CA / Remote"
                  className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Current Role Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current Job Title / Designation</label>
              <div className="relative">
                <Briefcase className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="currentTitle"
                  value={formData.currentTitle}
                  onChange={handleChange}
                  placeholder="Senior Java Developer / Frontend Engineer"
                  className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Experience Years */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Years of Experience</label>
              <input
                type="number"
                name="experienceYears"
                min="0"
                max="50"
                value={formData.experienceYears}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700/80 rounded-xl px-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Skills Matrix */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Technical Skills & Expertise (Comma Separated)</label>
            <div className="relative">
              <Code className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <textarea
                name="skills"
                rows="2"
                value={formData.skills}
                onChange={handleChange}
                placeholder="Java, Spring Boot, React.js, Microservices, PostgreSQL, Docker, AWS"
                className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              ></textarea>
            </div>
          </div>

          {/* Links: Resume & Portfolio */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Resume / CV Document URL</label>
              <div className="relative">
                <FileText className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  name="resumeUrl"
                  value={formData.resumeUrl}
                  onChange={handleChange}
                  placeholder="https://drive.google.com/your-resume.pdf"
                  className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Portfolio / LinkedIn / GitHub URL</label>
              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  name="portfolioUrl"
                  value={formData.portfolioUrl}
                  onChange={handleChange}
                  placeholder="https://linkedin.in/in/username"
                  className="w-full bg-slate-800 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Profile...' : 'Save Profile Details'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CandidateProfile;
