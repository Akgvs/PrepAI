import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  Download,
  Edit,
  Loader2,
  Monitor,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import html2pdf from 'html2pdf.js';
import MDEditor from '@uiw/react-md-editor';

import resumeService from '../services/resume.service.js';
import Button from '../components/common/Button.jsx';
import EntryForm from '../components/resume/EntryForm.jsx';
import ATSScoreCard from '../components/resume/ATSScoreCard.jsx';
import { generateResumeMarkdown } from '../utils/resumeMarkdown.js';

const ResumeBuilderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [skillsText, setSkillsText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [activeTab, setActiveTab] = useState('edit'); // 'edit' | 'preview'
  const [resumeMode, setResumeMode] = useState('preview'); // 'preview' | 'edit'
  const [previewContent, setPreviewContent] = useState('');

  useEffect(() => {
    const fetchResume = async () => {
      try {
        setLoading(true);
        const res = await resumeService.getById(id);
        const data = res.data;
        setResume(data);
        setSkillsText((data.skills || []).join(', '));
        setPreviewContent(data.content || generateResumeMarkdown(data));
      } catch (err) {
        toast.error('Failed to load resume');
        navigate('/dashboard/resumes');
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [id, navigate]);

  // Sync previewContent live whenever form data changes while on Form tab
  useEffect(() => {
    if (resume && activeTab === 'edit') {
      setPreviewContent(generateResumeMarkdown(resume));
    }
  }, [resume, activeTab]);

  const updatePersonalInfo = (field, value) => {
    setResume((prev) => ({
      ...prev,
      personalInfo: { ...(prev.personalInfo || {}), [field]: value },
    }));
  };

  const handleSkillsChange = (value) => {
    setSkillsText(value);
    const parsed = value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setResume((prev) => ({ ...prev, skills: parsed }));
  };

  const handleSave = async (showToast = true) => {
    try {
      setSaving(true);
      const payload = { ...resume, content: previewContent };
      const res = await resumeService.update(id, payload);
      setResume(res.data);
      if (showToast) toast.success('Resume saved successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const handleScoreATS = async () => {
    try {
      setScoring(true);
      await handleSave(false);
      const res = await resumeService.scoreATS(id);
      setResume((prev) => ({
        ...prev,
        atsScore: res.data.atsScore,
        status: 'scored',
      }));
      toast.success('ATS analysis complete!');
    } catch (err) {
      toast.error(err.message || 'Failed to score resume');
    } finally {
      setScoring(false);
    }
  };

  const generatePDF = async () => {
    const element = document.getElementById('resume-pdf');
    if (!element) return;

    try {
      setIsGenerating(true);
      const opt = {
        margin: [15, 15],
        filename: `${(resume.title || 'resume').replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };
      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      toast.error('Failed to generate PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading || !resume) {
    return (
      <div className="flex items-center justify-center h-[60vh] text-slate-400">
        <Loader2 className="h-7 w-7 text-sky-400 animate-spin mr-2" />
        <span className="text-xs font-mono">Loading resume builder...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard/resumes')}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-md transition-colors cursor-pointer"
            aria-label="Back to resumes"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Resume Builder
            </h1>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              {resume.title || 'Untitled Resume'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" icon={Save} loading={saving} onClick={() => handleSave(true)}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
          <Button
            variant="primary"
            icon={Download}
            loading={isGenerating}
            onClick={generatePDF}
          >
            {isGenerating ? 'Generating PDF...' : 'Download PDF'}
          </Button>
        </div>
      </div>

      {/* Form / Markdown Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#12151e] border border-white/8 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('edit')}
          className={`px-4 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
            activeTab === 'edit'
              ? 'bg-white text-slate-950 font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Form
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preview')}
          className={`px-4 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
            activeTab === 'preview'
              ? 'bg-white text-slate-950 font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Markdown
        </button>
      </div>

      {activeTab === 'edit' ? (
        <div className="space-y-8">
          {/* ATS Score Card */}
          <ATSScoreCard
            atsScore={resume.atsScore}
            onScore={handleScoreATS}
            loading={scoring}
          />

          {/* Contact Information */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-xl bg-[#12151e] border border-white/8">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Full Name</label>
                <input
                  type="text"
                  value={resume.personalInfo?.fullName || ''}
                  onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                  placeholder="Aditya Kumar Gupta"
                  className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Email</label>
                <input
                  type="email"
                  value={resume.personalInfo?.email || ''}
                  onChange={(e) => updatePersonalInfo('email', e.target.value)}
                  placeholder="your@email.com"
                  className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Mobile Number</label>
                <input
                  type="tel"
                  value={resume.personalInfo?.phone || ''}
                  onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                  placeholder="+1 234 567 8900"
                  className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Location</label>
                <input
                  type="text"
                  value={resume.personalInfo?.location || ''}
                  onChange={(e) => updatePersonalInfo('location', e.target.value)}
                  placeholder="Bengaluru, India"
                  className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">LinkedIn URL</label>
                <input
                  type="url"
                  value={resume.personalInfo?.linkedin || ''}
                  onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                  placeholder="https://linkedin.com/in/your-profile"
                  className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">GitHub / Portfolio URL</label>
                <input
                  type="url"
                  value={resume.personalInfo?.github || ''}
                  onChange={(e) => updatePersonalInfo('github', e.target.value)}
                  placeholder="https://github.com/your-handle"
                  className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Professional Summary */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">Professional Summary</h3>
            <textarea
              value={resume.summary || ''}
              onChange={(e) => setResume((prev) => ({ ...prev, summary: e.target.value }))}
              rows={4}
              placeholder="Write a compelling professional summary..."
              className="w-full bg-[#12151e] border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Skills */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">Skills</h3>
            <textarea
              value={skillsText}
              onChange={(e) => handleSkillsChange(e.target.value)}
              rows={3}
              placeholder="List your key skills separated by commas (e.g. React, Node.js, MongoDB, Docker)..."
              className="w-full bg-[#12151e] border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Work Experience */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">Work Experience</h3>
            <EntryForm
              type="Experience"
              entries={resume.experience || []}
              onChange={(experience) => setResume((prev) => ({ ...prev, experience }))}
            />
          </div>

          {/* Education */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">Education</h3>
            <EntryForm
              type="Education"
              entries={resume.education || []}
              onChange={(education) => setResume((prev) => ({ ...prev, education }))}
            />
          </div>

          {/* Projects */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">Projects</h3>
            <EntryForm
              type="Project"
              entries={resume.projects || []}
              onChange={(projects) => setResume((prev) => ({ ...prev, projects }))}
            />
          </div>
        </div>
      ) : (
        <div data-color-mode="light" className="space-y-3">
          <Button
            variant="secondary"
            size="sm"
            icon={resumeMode === 'preview' ? Edit : Monitor}
            onClick={() => setResumeMode(resumeMode === 'preview' ? 'edit' : 'preview')}
          >
            {resumeMode === 'preview' ? 'Edit Resume' : 'Show Preview'}
          </Button>

          {resumeMode !== 'preview' && (
            <div className="flex p-3 gap-2 items-center border border-amber-500/40 bg-amber-500/10 text-amber-300 rounded-lg">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span className="text-xs">
                You will lose edited markdown if you update the form data.
              </span>
            </div>
          )}

          <div className="rounded-xl overflow-hidden border border-white/10 bg-white">
            <MDEditor
              value={previewContent}
              onChange={(val) => setPreviewContent(val || '')}
              height={750}
              preview={resumeMode}
            />
          </div>
        </div>
      )}

      {/* Hidden PDF Container */}
      <div className="hidden">
        <div
          id="resume-pdf"
          className="p-8 bg-white text-black"
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          <MDEditor.Markdown
            source={previewContent}
            style={{ background: 'white', color: 'black' }}
          />
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilderPage;
