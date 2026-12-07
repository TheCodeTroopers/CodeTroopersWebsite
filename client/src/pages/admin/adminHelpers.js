// Pure helper functions for AdminDashboard filtering, normalization, sorting, and form mapping.

export const MEMBER_CATEGORIES = [
  { value: 'club-head', label: 'Club Head' },
  { value: 'workbench-head', label: 'Workbench Head' },
  { value: 'faculty-coordinator', label: 'Faculty Coordinator' },
  { value: 'team-lead', label: 'Team Lead' },
  { value: 'co-lead', label: 'Co-Lead' },
  { value: 'member', label: 'Member' }
];

export const STANDARD_APP_DOMAINS = [
  'General Track',
  'Web Development',
  'App Development',
  'AI / Machine Learning',
  'Python & Data Science',
  'Cloud / DevOps',
  'UI/UX Design',
  'Competitive Programming'
];

export const GALLERY_CATEGORIES = [
  { value: 'workshops', label: 'Workshops' },
  { value: 'hackathons', label: 'Hackathons' },
  { value: 'technical-talks', label: 'Technical Talks' },
  { value: 'competitions', label: 'Competitions' }
];

export const ACHIEVEMENT_CATEGORIES = [
  { value: 'community-impact', label: 'Community Impact' },
  { value: 'hackathon-wins', label: 'Hackathon Wins' },
  { value: 'projects', label: 'Projects' }
];

export const normalizeSearch = (query) => String(query ?? '').trim().toLowerCase();

export const normalizeExternalUrl = (url) => {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const displayUrl = (url) => String(url ?? '').trim().replace(/^https?:\/\//i, '');

export const normalizeAppStatus = (app) => String(app?.status || 'pending').trim().toLowerCase();

export const getCandidateName = (app) => app?.name || app?.fullName || app?.full_name || 'Candidate';
export const getCandidateEmail = (app) => app?.email || app?.collegeEmail || app?.college_email || '—';
export const getCandidatePhone = (app) => app?.phone || app?.phone_number || '';
export const getCandidateUsn = (app) => app?.usn || '—';
export const getCandidateBranch = (app) => app?.branch || app?.department || '—';
export const getCandidateSemester = (app) => {
  if (app?.semester) {
    return String(app.semester).toLowerCase().includes('sem') ? app.semester : `Sem ${app.semester}`;
  }
  return app?.year || '—';
};
export const getCandidateSkills = (app) => app?.skills || app?.skillsExperience || app?.skills_experience || '';
export const getCandidateMotivation = (app) => app?.whyJoin || app?.motivation || app?.why_join || '';
export const getCandidateResume = (app) =>
  app?.resumeUrl ||
  app?.resume_url ||
  app?.resume?.driveViewLink ||
  app?.resume?.webViewLink ||
  (typeof app?.resume === 'string' ? app.resume : null);
export const getCandidateDomains = (app) => {
  if (Array.isArray(app?.domains) && app.domains.length > 0) return app.domains;
  if (typeof app?.domain === 'string' && app.domain.trim()) return [app.domain.trim()];
  return ['General Track'];
};
export const getCandidateDate = (app) => app?.appliedAt || app?.created_at || app?.createdAt || null;
export const getCandidateId = (app) => app?.id || app?._id || app?.application_id || '';

export const getAvailableDomains = (applications = []) => {
  const seen = new Map();
  STANDARD_APP_DOMAINS.forEach((d) => seen.set(d.toLowerCase(), d));
  applications.forEach((app) => {
    getCandidateDomains(app).forEach((d) => {
      const clean = String(d || '').trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.set(clean.toLowerCase(), clean);
      }
    });
  });
  return Array.from(seen.values());
};

export const getAvailableAchievementCategories = (achievements = []) => {
  const seen = new Map();
  ACHIEVEMENT_CATEGORIES.forEach((c) => seen.set(c.value.toLowerCase(), c));
  achievements.forEach((a) => {
    const clean = String(a?.category || '').trim();
    if (clean && !seen.has(clean.toLowerCase())) {
      const label = clean
        .split('-')
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
        .join(' ');
      seen.set(clean.toLowerCase(), { value: clean, label });
    }
  });
  return Array.from(seen.values());
};

export const filterApplications = (applications = [], { searchQuery = '', statusFilter = 'all', domainFilter = 'all' } = {}) => {
  const q = normalizeSearch(searchQuery);
  const targetStatus = String(statusFilter || 'all').toLowerCase();
  const targetDomain = String(domainFilter || 'all').trim().toLowerCase();

  return applications.filter((app) => {
    const matchStatus = targetStatus === 'all' || normalizeAppStatus(app) === targetStatus;
    const domains = getCandidateDomains(app);
    const matchDomain =
      targetDomain === 'all' ||
      domains.some((d) => String(d || '').trim().toLowerCase() === targetDomain);

    if (!matchStatus || !matchDomain) return false;
    if (!q) return true;

    const searchable = [
      getCandidateName(app),
      getCandidateEmail(app),
      getCandidatePhone(app),
      getCandidateUsn(app),
      getCandidateBranch(app),
      getCandidateSkills(app),
      ...domains
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(q);
  });
};

export const filterMembers = (members = [], { searchQuery = '', categoryFilter = 'all' } = {}) => {
  const q = normalizeSearch(searchQuery);
  return members.filter((m) => {
    const matchCat = categoryFilter === 'all' || m?.category === categoryFilter;
    if (!matchCat) return false;
    if (!q) return true;

    const positionText = Array.isArray(m?.position) ? m.position.join(' ') : (m?.position || '');
    const teamText = Array.isArray(m?.team) ? m.team.join(' ') : (m?.team || '');
    const searchable = [
      m?.name || '',
      positionText,
      m?.department || '',
      teamText,
      m?.email || '',
      m?.category || ''
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(q);
  });
};

export const filterEvents = (events = [], { searchQuery = '', typeFilter = 'all' } = {}) => {
  const q = normalizeSearch(searchQuery);
  return events.filter((e) => {
    const matchType = typeFilter === 'all' || e?.type === typeFilter;
    if (!matchType) return false;
    if (!q) return true;

    const searchable = [
      e?.title || '',
      e?.organizer || '',
      e?.venue || '',
      e?.type || '',
      e?.description || ''
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(q);
  });
};

export const filterAchievements = (achievements = [], { searchQuery = '', categoryFilter = 'all' } = {}) => {
  const q = normalizeSearch(searchQuery);
  return achievements.filter((a) => {
    const matchCat = categoryFilter === 'all' || a?.category === categoryFilter;
    if (!matchCat) return false;
    if (!q) return true;

    const tagsText = Array.isArray(a?.tags) ? a.tags.join(' ') : (a?.tags || '');
    const searchable = [
      a?.title || '',
      a?.category || '',
      tagsText,
      a?.description || ''
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(q);
  });
};

export const filterBlogs = (blogs = [], { searchQuery = '', statusFilter = 'all' } = {}) => {
  const q = normalizeSearch(searchQuery);
  return blogs.filter((b) => {
    const status = String(b?.status || 'published').toLowerCase();
    const matchStatus = statusFilter === 'all' || status === statusFilter.toLowerCase();
    if (!matchStatus) return false;
    if (!q) return true;

    const tagsText = Array.isArray(b?.tags) ? b.tags.join(' ') : (b?.tags || '');
    const searchable = [
      b?.title || '',
      b?.author || '',
      b?.category || '',
      tagsText
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(q);
  });
};

export const filterGallery = (gallery = [], { searchQuery = '', categoryFilter = 'all' } = {}) => {
  const q = normalizeSearch(searchQuery);
  return gallery.filter((g) => {
    const matchCat = categoryFilter === 'all' || g?.category === categoryFilter;
    if (!matchCat) return false;
    if (!q) return true;

    const searchable = [g?.title || '', g?.category || ''].join(' ').toLowerCase();
    return searchable.includes(q);
  });
};

export const filterInquiries = (submissions = [], searchQuery = '') => {
  const q = normalizeSearch(searchQuery);
  if (!q) return submissions;
  return submissions.filter((sub) => {
    const searchable = [
      sub?.name || '',
      sub?.email || '',
      sub?.subject || '',
      sub?.message || ''
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(q);
  });
};

export const filterUsers = (usersList = [], searchQuery = '') => {
  const q = normalizeSearch(searchQuery);
  if (!q) return usersList;
  return usersList.filter((u) => {
    const searchable = [u?.name || '', u?.email || '', u?.role || ''].join(' ').toLowerCase();
    return searchable.includes(q);
  });
};

export const sortByDateDesc = (items = [], getDate = (x) => x?.date) => {
  return [...items].sort((a, b) => {
    const ta = Date.parse(getDate(a) || '') || 0;
    const tb = Date.parse(getDate(b) || '') || 0;
    return tb - ta;
  });
};

export const parseCommaList = (value) => {
  const parts = String(value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return parts;
};

export const mapAchievementToFormData = (item) => {
  const primaryImage = Array.isArray(item?.image) ? (item.image[0] || '') : (item?.image || '');
  let extra = [];
  if (Array.isArray(item?.image) && item.image.length > 1) {
    extra = item.image.slice(1);
  } else if (Array.isArray(item?.images) && item.images.length > 0) {
    extra = item.images.filter((u) => u && u !== primaryImage);
  }
  return {
    title: item?.title || '',
    category: item?.category || 'community-impact',
    date: item?.date || '',
    description: item?.description || '',
    image: primaryImage,
    extraImages: extra.join('\n'),
    tags: Array.isArray(item?.tags) ? item.tags.join(', ') : (item?.tags || ''),
    highlights: Array.isArray(item?.highlights) ? item.highlights.join('\n') : (item?.highlights || '')
  };
};

export const buildAchievementPayload = (formData, editItem = null) => {
  const tagsArr = formData.tags
    ? String(formData.tags).split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const highlightsArr = formData.highlights
    ? String(formData.highlights).split('\n').map((s) => s.trim()).filter(Boolean)
    : [];
  const primaryImg = String(formData.image || '').trim();
  const extraImgs = formData.extraImages
    ? String(formData.extraImages).split('\n').map((s) => s.trim()).filter(Boolean)
    : [];

  const allImages = [primaryImg, ...extraImgs].filter(Boolean);
  const uniqueImages = [...new Set(allImages)];

  const payload = {
    title: formData.title,
    category: formData.category,
    date: formData.date,
    description: formData.description,
    tags: tagsArr,
    highlights: highlightsArr
  };

  if (editItem && Array.isArray(editItem.image)) {
    payload.image = uniqueImages.length > 1 ? uniqueImages : (uniqueImages[0] || '');
  } else {
    payload.image = uniqueImages[0] || '';
    if (uniqueImages.length > 1 || (editItem && Array.isArray(editItem.images))) {
      payload.images = uniqueImages;
    }
  }

  return payload;
};
