import { useState } from 'react';
import { Sparkles, PlusCircle, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import resumeService from '../../services/resume.service.js';
import Button from '../common/Button.jsx';

const formatDisplayDate = (dateString) => {
  if (!dateString) return '';
  if (!/^\d{4}-\d{2}$/.test(dateString)) return dateString;
  const [year, month] = dateString.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(
    new Date(year, month - 1, 1)
  );
};

const EMPTY_ENTRY = {
  title: '',
  organization: '',
  startDate: '',
  endDate: '',
  description: '',
  current: false,
};

export function EntryForm({ type, entries = [], onChange }) {
  const [isAdding, setIsAdding] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [draft, setDraft] = useState(EMPTY_ENTRY);
  const [errors, setErrors] = useState({});

  const getItemTitle = (item) => item.title || item.role || item.degree || item.name || 'Untitled';
  const getItemOrg = (item) => item.organization || item.company || item.institution || item.techStack || '';
  const getItemDesc = (item) =>
    item.description ||
    (Array.isArray(item.bullets)
      ? item.bullets.map((b) => (typeof b === 'string' ? b : b.rewritten || b.text)).filter(Boolean).join('\n')
      : '');

  const handleAdd = () => {
    const nextErrors = {};
    if (!draft.title.trim()) nextErrors.title = 'Title is required';
    if (!draft.organization.trim()) nextErrors.organization = 'Organization is required';
    if (!draft.startDate) nextErrors.startDate = 'Start date is required';
    if (!draft.current && !draft.endDate) nextErrors.endDate = 'End date is required';
    if (!draft.description.trim()) nextErrors.description = 'Description is required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const startFormatted = formatDisplayDate(draft.startDate);
    const endFormatted = draft.current ? '' : formatDisplayDate(draft.endDate);

    // Build item compatible with both EntryForm and MongoDB Resume.model.js schemas
    const lower = type.toLowerCase();
    let newItem;
    if (lower === 'experience') {
      newItem = {
        role: draft.title.trim(),
        company: draft.organization.trim(),
        startDate: startFormatted,
        endDate: endFormatted,
        current: draft.current,
        description: draft.description.trim(),
        bullets: [{ text: draft.description.trim(), rewritten: '' }],
      };
    } else if (lower === 'education') {
      newItem = {
        degree: draft.title.trim(),
        institution: draft.organization.trim(),
        startDate: startFormatted,
        endDate: endFormatted,
        current: draft.current,
        description: draft.description.trim(),
      };
    } else {
      newItem = {
        name: draft.title.trim(),
        techStack: draft.organization.trim(),
        startDate: startFormatted,
        endDate: endFormatted,
        current: draft.current,
        description: draft.description.trim(),
      };
    }

    onChange([...entries, newItem]);
    setDraft(EMPTY_ENTRY);
    setErrors({});
    setIsAdding(false);
  };

  const handleDelete = (index) => {
    onChange(entries.filter((_, i) => i !== index));
  };

  const handleImproveDescription = async () => {
    if (!draft.description.trim()) {
      toast.error('Please enter a description first');
      return;
    }

    try {
      setIsImproving(true);
      const res = await resumeService.improveDescription(
        draft.description.trim(),
        type.toLowerCase()
      );
      setDraft((prev) => ({ ...prev, description: res.data.improved }));
      toast.success('Description improved successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to improve description');
    } finally {
      setIsImproving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {entries.map((item, index) => {
          const org = getItemOrg(item);
          const desc = getItemDesc(item);
          return (
            <div
              key={index}
              className="rounded-xl bg-[#12151e] border border-white/8 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-medium text-white">
                  {getItemTitle(item)}
                  {org ? ` @ ${org}` : ''}
                </h4>
                <button
                  type="button"
                  onClick={() => handleDelete(index)}
                  className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-colors cursor-pointer"
                  aria-label={`Remove ${type}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {(item.startDate || item.endDate || item.current) && (
                <p className="text-xs font-mono text-slate-400">
                  {item.current
                    ? `${item.startDate} - Present`
                    : `${item.startDate} - ${item.endDate}`}
                </p>
              )}
              {desc && (
                <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {desc}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {isAdding ? (
        <div className="rounded-xl bg-[#12151e] border border-white/10 p-5 space-y-4">
          <h4 className="text-sm font-semibold text-white">Add {type}</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <input
                type="text"
                placeholder={type === 'Project' ? 'Project Name' : 'Title/Position'}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
              />
              {errors.title && <p className="text-xs text-rose-400">{errors.title}</p>}
            </div>

            <div className="space-y-1">
              <input
                type="text"
                placeholder={
                  type === 'Project'
                    ? 'Tech Stack / Organization'
                    : type === 'Education'
                    ? 'Institution / University'
                    : 'Organization/Company'
                }
                value={draft.organization}
                onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
                className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none"
              />
              {errors.organization && (
                <p className="text-xs text-rose-400">{errors.organization}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <input
                type="month"
                value={draft.startDate}
                onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-sky-400 outline-none"
              />
              {errors.startDate && <p className="text-xs text-rose-400">{errors.startDate}</p>}
            </div>

            <div className="space-y-1">
              <input
                type="month"
                value={draft.endDate}
                disabled={draft.current}
                onChange={(e) => setDraft({ ...draft, endDate: e.target.value })}
                className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white disabled:opacity-40 focus:border-sky-400 outline-none"
              />
              {errors.endDate && <p className="text-xs text-rose-400">{errors.endDate}</p>}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={draft.current}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  current: e.target.checked,
                  endDate: e.target.checked ? '' : draft.endDate,
                })
              }
              className="rounded border-white/20 bg-[#0c0e14] text-sky-400"
            />
            <span>Current {type}</span>
          </label>

          <div className="space-y-1">
            <textarea
              placeholder={`Description of your ${type.toLowerCase()}`}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              rows={4}
              className="w-full bg-[#0c0e14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 outline-none resize-none leading-relaxed"
            />
            {errors.description && (
              <p className="text-xs text-rose-400">{errors.description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleImproveDescription}
            disabled={isImproving || !draft.description.trim()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 disabled:opacity-40 cursor-pointer transition-colors"
          >
            {isImproving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Improving...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Improve with AI
              </>
            )}
          </button>

          <div className="flex justify-end gap-2 pt-2 border-t border-white/8">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setDraft(EMPTY_ENTRY);
                setErrors({});
                setIsAdding(false);
              }}
            >
              Cancel
            </Button>
            <Button type="button" variant="primary" size="sm" icon={PlusCircle} onClick={handleAdd}>
              Add Entry
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="w-full border-dashed"
          icon={PlusCircle}
          onClick={() => setIsAdding(true)}
        >
          Add {type}
        </Button>
      )}
    </div>
  );
}

export default EntryForm;

