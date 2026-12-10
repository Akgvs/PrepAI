import { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import Button from '../common/Button.jsx';

const Input = ({ label, value, onChange, placeholder, type = 'text', required = false }) => (
  <div className="flex flex-col gap-1.5 mb-4 w-full">
    <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
      {label} {required && <span className="text-rose-400">*</span>}
    </label>
    <input
      type={type}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 outline-none transition-colors"
    />
  </div>
);

const ResumeForm = ({ data, onChange }) => {
  const [activeSection, setActiveSection] = useState('personalInfo');
  const [skillsText, setSkillsText] = useState((data.skills || []).join(', '));

  useEffect(() => {
    const incoming = data.skills || [];
    const parsedLocal = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
    if (incoming.join('|') !== parsedLocal.join('|')) {
      setSkillsText(incoming.join(', '));
    }
  }, [data.skills]);

  const updateField = (section, field, value) => {
    onChange({
      ...data,
      [section]: {
        ...data[section],
        [field]: value,
      },
    });
  };

  const updateSummary = (value) => {
    onChange({ ...data, summary: value });
  };

  const updateSkills = (value) => {
    setSkillsText(value);
    const skillsArray = value.split(',').map((s) => s.trim()).filter(Boolean);
    onChange({ ...data, skills: skillsArray });
  };

  const updateArrayField = (section, index, field, value) => {
    const newArray = [...(data[section] || [])];
    newArray[index] = { ...newArray[index], [field]: value };
    onChange({ ...data, [section]: newArray });
  };

  const addArrayItem = (section, emptyItem) => {
    onChange({ ...data, [section]: [...(data[section] || []), emptyItem] });
  };

  const removeArrayItem = (section, index) => {
    const newArray = [...(data[section] || [])];
    newArray.splice(index, 1);
    onChange({ ...data, [section]: newArray });
  };

  const updateBullet = (expIndex, bulletIndex, text) => {
    const newExp = [...(data.experience || [])];
    newExp[expIndex].bullets[bulletIndex] = { text, rewritten: '' };
    onChange({ ...data, experience: newExp });
  };

  const addBullet = (expIndex) => {
    const newExp = [...(data.experience || [])];
    if (!newExp[expIndex].bullets) newExp[expIndex].bullets = [];
    newExp[expIndex].bullets.push({ text: '', rewritten: '' });
    onChange({ ...data, experience: newExp });
  };

  const removeBullet = (expIndex, bulletIndex) => {
    const newExp = [...(data.experience || [])];
    newExp[expIndex].bullets.splice(bulletIndex, 1);
    onChange({ ...data, experience: newExp });
  };

  const renderSectionHeader = (id, title) => (
    <div
      className="flex items-center justify-between p-4 cursor-pointer bg-[#161a24] hover:bg-[#1c2130] transition-colors border-b border-white/8"
      onClick={() => setActiveSection(activeSection === id ? '' : id)}
    >
      <h3 className="text-xs font-semibold text-white uppercase tracking-wider font-mono">{title}</h3>
      {activeSection === id ? (
        <ChevronUp className="h-4 w-4 text-slate-400" />
      ) : (
        <ChevronDown className="h-4 w-4 text-slate-400" />
      )}
    </div>
  );

  return (
    <div className="rounded-xl bg-[#12151e] border border-white/8 overflow-hidden divide-y divide-white/8">
      {/* Personal Info */}
      <div>
        {renderSectionHeader('personalInfo', 'Personal Information')}
        {activeSection === 'personalInfo' && (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <Input
              label="Full Name"
              value={data.personalInfo?.fullName}
              onChange={(val) => updateField('personalInfo', 'fullName', val)}
              required
            />
            <Input
              label="Email"
              type="email"
              value={data.personalInfo?.email}
              onChange={(val) => updateField('personalInfo', 'email', val)}
              required
            />
            <Input
              label="Phone"
              value={data.personalInfo?.phone}
              onChange={(val) => updateField('personalInfo', 'phone', val)}
            />
            <Input
              label="Location"
              value={data.personalInfo?.location}
              onChange={(val) => updateField('personalInfo', 'location', val)}
            />
            <Input
              label="LinkedIn URL"
              value={data.personalInfo?.linkedin}
              onChange={(val) => updateField('personalInfo', 'linkedin', val)}
            />
            <Input
              label="GitHub/Portfolio URL"
              value={data.personalInfo?.github}
              onChange={(val) => updateField('personalInfo', 'github', val)}
            />
          </div>
        )}
      </div>

      {/* Summary */}
      <div>
        {renderSectionHeader('summary', 'Professional Summary')}
        {activeSection === 'summary' && (
          <div className="p-5">
            <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
              Summary
            </label>
            <textarea
              value={data.summary || ''}
              onChange={(e) => updateSummary(e.target.value)}
              rows={4}
              placeholder="A brief summary of your professional background and engineering competencies..."
              className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 outline-none transition-colors resize-none leading-relaxed"
            />
          </div>
        )}
      </div>

      {/* Experience */}
      <div>
        {renderSectionHeader('experience', 'Experience')}
        {activeSection === 'experience' && (
          <div className="p-5 space-y-5">
            {(data.experience || []).map((exp, idx) => (
              <div key={idx} className="bg-[#0c0e14] p-4 rounded-xl border border-white/8 relative">
                <button
                  onClick={() => removeArrayItem('experience', idx)}
                  className="absolute top-4 right-4 p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                  title="Remove experience"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 pr-8">
                  <Input
                    label="Role/Title"
                    value={exp.role}
                    onChange={(val) => updateArrayField('experience', idx, 'role', val)}
                    required
                  />
                  <Input
                    label="Company"
                    value={exp.company}
                    onChange={(val) => updateArrayField('experience', idx, 'company', val)}
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="Start Date"
                      placeholder="e.g. Jan 2022"
                      value={exp.startDate}
                      onChange={(val) => updateArrayField('experience', idx, 'startDate', val)}
                    />
                    <Input
                      label="End Date"
                      placeholder="e.g. Present"
                      value={exp.endDate}
                      onChange={(val) => updateArrayField('experience', idx, 'endDate', val)}
                    />
                  </div>
                  <div className="flex items-center mt-5">
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exp.current || false}
                        onChange={(e) => updateArrayField('experience', idx, 'current', e.target.checked)}
                        className="rounded border-white/20 bg-[#12151e] text-sky-400 focus:ring-sky-400"
                      />
                      I currently work here
                    </label>
                  </div>
                </div>

                {/* Bullets */}
                <div className="mt-4">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-2">
                    STAR Bullet Points
                  </label>
                  <div className="space-y-2.5">
                    {(exp.bullets || []).map((bullet, bIdx) => {
                      return (
                        <div key={bIdx} className="space-y-1.5">
                          <div className="flex gap-2 items-start">
                            <span className="text-slate-500 font-mono mt-1.5">•</span>
                            <textarea
                              value={bullet.text || (typeof bullet === 'string' ? bullet : '')}
                              onChange={(e) => updateBullet(idx, bIdx, e.target.value)}
                              rows={2}
                              className="flex-1 bg-[#12151e] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-sky-400 outline-none transition-colors resize-none leading-relaxed"
                              placeholder="Action verb + technical task + quantified impact..."
                            />
                            <button
                              onClick={() => removeBullet(idx, bIdx)}
                              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors cursor-pointer"
                              title="Remove bullet"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      icon={Plus}
                      onClick={() => addBullet(idx)}
                    >
                      Add Bullet Point
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              icon={Plus}
              className="w-full border-dashed"
              onClick={() => addArrayItem('experience', { role: '', company: '', startDate: '', endDate: '', current: false, bullets: [] })}
            >
              Add Experience
            </Button>
          </div>
        )}
      </div>

      {/* Education */}
      <div>
        {renderSectionHeader('education', 'Education')}
        {activeSection === 'education' && (
          <div className="p-5 space-y-4">
            {(data.education || []).map((edu, idx) => (
              <div key={idx} className="bg-[#0c0e14] p-4 rounded-xl border border-white/8 relative">
                <button
                  onClick={() => removeArrayItem('education', idx)}
                  className="absolute top-4 right-4 p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 pr-8">
                  <Input
                    label="Institution"
                    value={edu.institution}
                    onChange={(val) => updateArrayField('education', idx, 'institution', val)}
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="Degree"
                      placeholder="e.g. B.Tech"
                      value={edu.degree}
                      onChange={(val) => updateArrayField('education', idx, 'degree', val)}
                    />
                    <Input
                      label="Field of Study"
                      placeholder="e.g. Computer Science"
                      value={edu.field}
                      onChange={(val) => updateArrayField('education', idx, 'field', val)}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 col-span-1 md:col-span-2">
                    <Input
                      label="Start Date"
                      value={edu.startDate}
                      onChange={(val) => updateArrayField('education', idx, 'startDate', val)}
                    />
                    <Input
                      label="End Date"
                      value={edu.endDate}
                      onChange={(val) => updateArrayField('education', idx, 'endDate', val)}
                    />
                    <Input
                      label="GPA (Optional)"
                      value={edu.gpa}
                      onChange={(val) => updateArrayField('education', idx, 'gpa', val)}
                    />
                  </div>
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              icon={Plus}
              className="w-full border-dashed"
              onClick={() => addArrayItem('education', { institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' })}
            >
              Add Education
            </Button>
          </div>
        )}
      </div>

      {/* Skills */}
      <div>
        {renderSectionHeader('skills', 'Skills')}
        {activeSection === 'skills' && (
          <div className="p-5">
            <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
              Technical & Architecture Skills (Comma Separated)
            </label>
            <textarea
              value={skillsText}
              onChange={(e) => updateSkills(e.target.value)}
              rows={3}
              placeholder="TypeScript, React, PostgreSQL, Docker, AWS, Redis..."
              className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-sky-400 outline-none transition-colors resize-none leading-relaxed"
            />
          </div>
        )}
      </div>

      {/* Projects */}
      <div>
        {renderSectionHeader('projects', 'Projects')}
        {activeSection === 'projects' && (
          <div className="p-5 space-y-4">
            {(data.projects || []).map((proj, idx) => (
              <div key={idx} className="bg-[#0c0e14] p-4 rounded-xl border border-white/8 relative">
                <button
                  onClick={() => removeArrayItem('projects', idx)}
                  className="absolute top-4 right-4 p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 pr-8 mb-2">
                  <Input
                    label="Project Name"
                    value={proj.name}
                    onChange={(val) => updateArrayField('projects', idx, 'name', val)}
                    required
                  />
                  <Input
                    label="Tech Stack"
                    placeholder="e.g. Next.js, Go, Kafka"
                    value={proj.techStack}
                    onChange={(val) => updateArrayField('projects', idx, 'techStack', val)}
                  />
                </div>
                <div className="pr-8">
                  <Input
                    label="Project Link (Optional)"
                    value={proj.link}
                    onChange={(val) => updateArrayField('projects', idx, 'link', val)}
                  />
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5 mt-2">
                    Description & Highlights
                  </label>
                  <textarea
                    value={proj.description || ''}
                    onChange={(e) => updateArrayField('projects', idx, 'description', e.target.value)}
                    rows={2}
                    className="w-full bg-[#12151e] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-sky-400 outline-none transition-colors resize-none leading-relaxed"
                  />
                </div>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              icon={Plus}
              className="w-full border-dashed"
              onClick={() => addArrayItem('projects', { name: '', description: '', techStack: '', link: '' })}
            >
              Add Project
            </Button>
          </div>
        )}
      </div>

    </div>
  );
};

export default ResumeForm;
