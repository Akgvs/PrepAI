import { Target, CheckCircle2, AlertTriangle, Lightbulb, Zap } from 'lucide-react';
import Button from '../common/Button.jsx';
import Badge from '../common/Badge.jsx';

const ATSScoreCard = ({ atsScore, onScore, loading }) => {
  if (!atsScore || atsScore.overall === null || atsScore.overall === undefined) {
    return (
      <div className="rounded-xl p-5 sm:p-6 bg-[#12151e] border border-white/8 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#181c28] border border-white/10 flex items-center justify-center mx-auto mb-3 text-sky-400">
          <Target className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-semibold text-white mb-1">Unscored Resume</h3>
        <p className="text-xs text-slate-400 mb-5 max-w-xs mx-auto leading-relaxed">
          Run the ATS audit to evaluate keyword density, bullet structure, and formatting compatibility.
        </p>
        <Button onClick={onScore} loading={loading} variant="primary" size="sm" icon={Zap} className="w-full">
          Analyze & Score
        </Button>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/40';
    if (score >= 60) return 'text-amber-400 border-amber-500/40';
    return 'text-rose-400 border-rose-500/40';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-emerald-500/10';
    if (score >= 60) return 'bg-amber-500/10';
    return 'bg-rose-500/10';
  };

  const getSectionIcon = (score) => {
    if (score >= 80) return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />;
    return <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />;
  };

  return (
    <div className="rounded-xl p-5 sm:p-6 bg-[#12151e] border border-white/8">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Target className="h-4 w-4 text-sky-400" />
          ATS Diagnostic Audit
        </h3>
        <Button onClick={onScore} loading={loading} variant="secondary" size="xs" icon={Zap}>
          Re-score
        </Button>
      </div>

      <div className="flex flex-col items-center mb-6 p-4 rounded-xl bg-[#0c0e14] border border-white/5">
        <div
          className={`w-24 h-24 rounded-full border-2 flex items-center justify-center ${getScoreColor(
            atsScore.overall
          )} ${getScoreBg(atsScore.overall)} mb-2.5`}
        >
          <span className="text-3xl font-semibold font-mono tracking-tight">{atsScore.overall}</span>
          <span className="text-xs font-mono ml-0.5">%</span>
        </div>
        <p className="text-xs font-mono text-slate-300">
          {atsScore.overall >= 80
            ? 'Optimal ATS format & keyword match'
            : atsScore.overall >= 60
            ? 'Acceptable structure, requires optimization'
            : 'Poor ATS readability detected'}
        </p>
      </div>

      <div className="space-y-3 mb-5">
        <h4 className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
          Section Breakdown
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(atsScore.sections || {}).map(([key, value]) => (
            <div key={key} className="bg-[#0c0e14] border border-white/5 rounded-lg p-2.5 flex items-center justify-between">
              <span className="text-[11px] text-slate-300 capitalize font-medium">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <div className="flex items-center gap-1.5 font-mono">
                <span className={`text-xs font-semibold ${getScoreColor(value).split(' ')[0]}`}>
                  {value}%
                </span>
                {getSectionIcon(value)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {atsScore.suggestions?.length > 0 && (
        <div className="mb-5">
          <h4 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
            Optimization Suggestions
          </h4>
          <ul className="space-y-1.5">
            {atsScore.suggestions.map((s, idx) => (
              <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 bg-[#0c0e14] p-2.5 rounded-lg border border-white/5">
                <span className="text-sky-400 font-mono mt-0.5">•</span>
                <span className="leading-relaxed">{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {atsScore.keywords?.length > 0 && (
        <div>
          <h4 className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Target Keywords
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {atsScore.keywords.map((kw, idx) => (
              <Badge key={idx} variant="sky" size="sm">
                {kw}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ATSScoreCard;
