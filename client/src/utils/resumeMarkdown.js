export const getContactMarkdown = (contactInfo = {}, fullName = '', targetRole = '') => {
  const parts = [];
  if (contactInfo.email) parts.push(contactInfo.email);
  if (contactInfo.phone) parts.push(contactInfo.phone);
  if (contactInfo.location) parts.push(contactInfo.location);
  if (contactInfo.linkedin) parts.push(`[LinkedIn](${contactInfo.linkedin})`);
  if (contactInfo.github) parts.push(`[GitHub](${contactInfo.github})`);
  if (contactInfo.portfolio) parts.push(`[Portfolio](${contactInfo.portfolio})`);

  const lines = [`# ${fullName?.trim() || 'Your Name'}`];
  if (targetRole?.trim()) lines.push(`**${targetRole.trim()}**`);
  if (parts.length > 0) lines.push(parts.join(' | '));

  return lines.join('\n\n');
};

export const entriesToMarkdown = (entries, title) => {
  if (!entries || entries.length === 0) return '';

  return (
    `## ${title}\n\n` +
    entries
      .map((entry) => {
        const headingTitle = entry.title || entry.role || entry.degree || entry.name || 'Entry';
        const org = entry.organization || entry.company || entry.institution || entry.techStack || '';
        const dateRange = entry.current
          ? `${entry.startDate} - Present`
          : [entry.startDate, entry.endDate].filter(Boolean).join(' - ');

        const desc =
          entry.description ||
          (Array.isArray(entry.bullets)
            ? entry.bullets
                .map((b) => `- ${typeof b === 'string' ? b : b.rewritten || b.text}`)
                .join('\n')
            : '');

        return [
          `### ${headingTitle}${org ? ` @ ${org}` : ''}`,
          dateRange || null,
          desc ? `\n${desc}` : null,
        ]
          .filter(Boolean)
          .join('\n');
      })
      .join('\n\n')
  );
};

export const generateResumeMarkdown = (data = {}) => {
  const {
    personalInfo,
    targetRole,
    summary,
    skills,
    experience,
    education,
    projects,
  } = data;

  const skillsText = Array.isArray(skills)
    ? skills.map((s) => `- ${s}`).join('\n')
    : typeof skills === 'string' && skills.trim()
    ? skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `- ${s}`)
        .join('\n')
    : '';

  return [
    getContactMarkdown(personalInfo, personalInfo?.fullName, targetRole),
    summary?.trim() && `## Professional Summary\n\n${summary.trim()}`,
    skillsText && `## Skills\n\n${skillsText}`,
    entriesToMarkdown(experience, 'Work Experience'),
    entriesToMarkdown(education, 'Education'),
    entriesToMarkdown(projects, 'Projects'),
  ]
    .filter(Boolean)
    .join('\n\n---\n\n');
};
