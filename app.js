// ============================================
// GOVERNMENT JOB GUIDANCE PORTAL — APP LOGIC
// ============================================

let currentPage = 'home';
let lastFilterParams = null;
let lastResults = [];
let previousPage = 'results';

// ---- INITIALIZATION ----
document.addEventListener('DOMContentLoaded', () => {
  populateFilters();
  renderTrendingJobs();
  renderStudyMaterials();
  renderPlatforms();
  startTypingAnimation();
  addChatMessage('bot', "Hello! 👋 Welcome to GovJob Guide!\n\nI can help you find government jobs. Try:\n• \"What jobs for B.Tech?\"\n• \"I am 10th pass\"\n• \"Tell me about SSC CGL\"\n• \"How to prepare for banking?\"");
});

// ---- NAVIGATION ----
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
  const el = document.getElementById('page-' + page);
  if (el) {
    el.classList.add('active');
    currentPage = page;
  }
  const navBtn = document.querySelector(`.nav-link[data-page="${page}"]`);
  if (navBtn) navBtn.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goBackFromDetail() {
  navigateTo(previousPage);
}

// ---- POPULATE FILTER DROPDOWNS ----
function populateFilters() {
  const qSel = document.getElementById('f-qualification');
  QUALIFICATIONS.forEach(q => {
    const opt = document.createElement('option');
    opt.value = q.value;
    opt.textContent = q.icon + ' ' + q.label;
    qSel.appendChild(opt);
  });

  const cSel = document.getElementById('f-category');
  CATEGORIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.value;
    opt.textContent = c.label;
    cSel.appendChild(opt);
  });

  const gSel = document.getElementById('f-gender');
  GENDERS.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g.value;
    opt.textContent = g.label;
    gSel.appendChild(opt);
  });
}

function onQualificationChange() {
  const qual = document.getElementById('f-qualification').value;
  const streamGroup = document.getElementById('stream-group');
  const streamSel = document.getElementById('f-stream');

  if (qual === '12th' && STREAMS['12th']) {
    streamGroup.style.display = 'flex';
    streamSel.innerHTML = '<option value="">— Select Stream —</option>';
    STREAMS['12th'].forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.value;
      opt.textContent = s.icon + ' ' + s.label;
      streamSel.appendChild(opt);
    });
  } else {
    streamGroup.style.display = 'none';
    streamSel.innerHTML = '<option value="">— Select —</option>';
  }
}

// ---- MAIN FILTER LOGIC ----
function findJobs() {
  const qualification = document.getElementById('f-qualification').value;
  const stream = document.getElementById('f-stream').value;
  const age = parseFloat(document.getElementById('f-age').value);
  const category = document.getElementById('f-category').value;
  const gender = document.getElementById('f-gender').value;

  if (!qualification) {
    alert('Please select your qualification!');
    return;
  }

  lastFilterParams = { qualification, stream, age, category, gender };

  const results = [];

  JOBS_DATA.forEach(job => {
    const conf = getConfidence(job, qualification, stream, age, category, gender);
    if (conf !== 'none') {
      results.push({ ...job, confidence: conf });
    }
  });

  // Sort: high > possible > low
  const order = { high: 0, possible: 1, low: 2 };
  results.sort((a, b) => order[a.confidence] - order[b.confidence]);

  lastResults = results;
  renderResults(results);
  renderRoadmap(qualification, stream, age);
  renderNextStep(results, qualification, age);
  navigateTo('results');
}

// ---- CONFIDENCE LEVEL CALCULATOR ----
function getConfidence(job, qualification, stream, age, category, gender) {
  // Check qualification match
  const qualMatch = job.qualification.includes(qualification) ||
    (qualification === '12th' && job.qualification.includes('inter')) ||
    (qualification === 'inter' && job.qualification.includes('12th'));

  // Higher qualifications can apply for lower qualification jobs
  const qualHierarchy = ['10th', '12th', 'inter', 'degree', 'b.tech', 'b.sc', 'b.com', 'bba', 'mba', 'diploma'];
  const userLevel = getQualLevel(qualification);
  const canApplyLower = job.qualification.some(jq => getQualLevel(jq) <= userLevel);

  if (!qualMatch && !canApplyLower) return 'none';

  // Check stream
  let streamOk = true;
  if (stream && !job.streams.includes('all') && !job.streams.includes(stream)) {
    streamOk = false;
  }

  // Check gender
  let genderOk = true;
  if (gender && !job.gender.includes(gender)) {
    genderOk = false;
  }

  if (!genderOk) return 'none';

  // Calculate age with relaxation
  const relaxation = (category && job.categoryRelaxation[category] !== undefined)
    ? job.categoryRelaxation[category] : 0;
  const effectiveMaxAge = job.ageMax + relaxation;

  let ageOk = true;
  let ageBorderline = false;
  if (age) {
    if (age < job.ageMin) ageOk = false;
    if (age > effectiveMaxAge) ageOk = false;
    if (age > job.ageMax && age <= effectiveMaxAge) ageBorderline = true;
    // Within 1 year of max age
    if (age >= effectiveMaxAge - 1 && age <= effectiveMaxAge) ageBorderline = true;
  }

  // Determine confidence
  if (qualMatch && streamOk && ageOk && !ageBorderline) return 'high';
  if (qualMatch && streamOk && ageBorderline) return 'possible';
  if (qualMatch && !streamOk) return 'possible';
  if (!qualMatch && canApplyLower && ageOk) return 'possible';
  if (!ageOk) return 'low';

  return 'possible';
}

function getQualLevel(q) {
  const levels = { '10th': 1, '12th': 2, 'inter': 2, 'diploma': 2, 'degree': 3, 'b.com': 3, 'bba': 3, 'b.sc': 3, 'b.tech': 4, 'mba': 5 };
  return levels[q] || 3;
}

// ---- RENDER RESULTS ----
function renderResults(results) {
  const grid = document.getElementById('results-grid');
  const countEl = document.getElementById('results-count');
  const summaryEl = document.getElementById('filter-summary');

  // Filter summary
  const p = lastFilterParams;
  let tags = `<span class="filter-summary-label">Showing results for:</span>`;
  if (p.qualification) tags += `<span class="filter-tag">🎓 ${p.qualification.toUpperCase()}</span>`;
  if (p.stream) tags += `<span class="filter-tag">📐 ${p.stream.toUpperCase()}</span>`;
  if (p.age) tags += `<span class="filter-tag">📅 Age: ${p.age}</span>`;
  if (p.category) tags += `<span class="filter-tag">🏷️ ${p.category}</span>`;
  if (p.gender) tags += `<span class="filter-tag">👤 ${p.gender}</span>`;
  tags += `<button class="btn-secondary" onclick="navigateTo('home')" style="margin-left:auto">🔄 Modify</button>`;
  summaryEl.innerHTML = tags;

  const highCount = results.filter(r => r.confidence === 'high').length;
  const possibleCount = results.filter(r => r.confidence === 'possible').length;
  countEl.textContent = `${highCount} eligible, ${possibleCount} possible`;

  if (results.length === 0) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-text">No matching jobs found. Try changing your filters.</div></div>`;
    return;
  }

  grid.innerHTML = results.map(job => createJobCard(job, true)).join('');
}

// ---- CREATE JOB CARD ----
function createJobCard(job, showConfidence) {
  const statusClass = job.status === 'Active' ? 'status-active' : job.status === 'Upcoming' ? 'status-upcoming' : 'status-closed';
  const confHtml = showConfidence && job.confidence ? getConfidenceBadge(job.confidence) : '';

  return `
    <div class="job-card" onclick="showJobDetail(${job.id})">
      <div class="job-card-header">
        <span class="job-icon">${job.icon}</span>
        <div style="display:flex;gap:0.4rem;align-items:center">
          ${confHtml}
          <span class="job-status ${statusClass}">${job.status}</span>
        </div>
      </div>
      <div class="job-name">${job.name}</div>
      <div class="job-fullname">${job.fullName}</div>
      <div class="job-meta">
        <span class="job-meta-tag">🎓 ${job.qualification.join(', ').toUpperCase()}</span>
        <span class="job-meta-tag">📅 ${job.ageMin}–${job.ageMax} yrs</span>
      </div>
      <div class="job-salary">💰 ${job.salary}</div>
      <div class="job-month">📆 ${job.month}</div>
    </div>
  `;
}

function getConfidenceBadge(level) {
  if (level === 'high') return '<span class="confidence-badge confidence-high">🟢 Eligible</span>';
  if (level === 'possible') return '<span class="confidence-badge confidence-possible">🟡 Possible</span>';
  return '<span class="confidence-badge confidence-low">🔴 Check</span>';
}

// ---- TRENDING JOBS ----
function renderTrendingJobs() {
  const grid = document.getElementById('trending-grid');
  const active = JOBS_DATA.filter(j => j.status === 'Active');
  document.getElementById('active-count').textContent = `${active.length} active now`;
  grid.innerHTML = active.slice(0, 6).map(job => createJobCard(job, false)).join('');
}

// ---- JOB DETAIL ----
function showJobDetail(jobId) {
  const job = JOBS_DATA.find(j => j.id === jobId) || lastResults.find(j => j.id === jobId);
  if (!job) return;

  previousPage = currentPage;
  const card = document.getElementById('detail-card');

  const statusClass = job.status === 'Active' ? 'status-active' : job.status === 'Upcoming' ? 'status-upcoming' : 'status-closed';

  card.innerHTML = `
    <div class="detail-header">
      <div class="detail-icon">${job.icon}</div>
      <div class="detail-title-group">
        <div class="detail-title">${job.name}</div>
        <div class="detail-org">${job.fullName} — ${job.organization}</div>
      </div>
      <span class="job-status ${statusClass}" style="font-size:0.8rem;padding:0.3rem 0.8rem">${job.status} • ${job.month}</span>
    </div>

    <div class="detail-grid">
      <div class="detail-item">
        <div class="detail-item-label">Qualification</div>
        <div class="detail-item-value">${job.qualification.join(', ').toUpperCase()}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Age Limit</div>
        <div class="detail-item-value">${job.ageMin} – ${job.ageMax} years</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Salary</div>
        <div class="detail-item-value" style="color:var(--accent-teal)">${job.salary}</div>
      </div>
      <div class="detail-item">
        <div class="detail-item-label">Pay Grade</div>
        <div class="detail-item-value">${job.salaryGrade}</div>
      </div>
    </div>

    <div class="detail-section">
      <div class="detail-section-title">📄 Description</div>
      <p style="font-size:0.9rem;color:var(--text-secondary)">${job.description}</p>
    </div>

    ${job.physicalRequirements ? `
    <div class="detail-section" style="border-color:rgba(245,158,11,0.3);background:rgba(245,158,11,0.05)">
      <div class="detail-section-title">💪 Physical Requirements</div>
      <p style="font-size:0.9rem;color:var(--accent-amber)">${job.physicalRequirements}</p>
    </div>` : ''}

    <div class="detail-section">
      <div class="detail-section-title">📋 Selection Process</div>
      <ul class="detail-list">
        ${job.selectionProcess.map((s, i) => `<li>Step ${i + 1}: ${s}</li>`).join('')}
      </ul>
    </div>

    <div class="detail-section">
      <div class="detail-section-title">📖 Syllabus Topics</div>
      <ul class="detail-list">
        ${job.syllabus.map(s => `<li>${s}</li>`).join('')}
      </ul>
    </div>

    <div class="detail-section">
      <div class="detail-section-title">🏷️ Category-wise Age Relaxation</div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem">
        ${Object.entries(job.categoryRelaxation).map(([cat, years]) =>
          `<span class="job-meta-tag" style="font-size:0.8rem">${cat}: +${years} yrs</span>`
        ).join('')}
      </div>
    </div>

    <div class="detail-tip">
      <strong>💡 Preparation Tip:</strong> ${job.tips}
    </div>

    <div style="display:flex;gap:1rem;flex-wrap:wrap">
      <a href="${job.officialLink}" target="_blank" rel="noopener" class="btn-apply">
        🔗 Apply on Official Website
      </a>
      <button class="btn-secondary" onclick="goBackFromDetail()">← Back</button>
    </div>
  `;

  navigateTo('detail');
}

// ---- ROADMAP ----
function renderRoadmap(qualification, stream, age) {
  const timeline = document.getElementById('roadmap-timeline');
  let key = qualification;

  if (qualification === '12th' || qualification === 'inter') {
    if (stream === 'mpc') key = 'inter_mpc';
    else if (stream === 'bipc') key = 'inter_bipc';
    else if (stream === 'mec' || stream === 'cec') key = 'inter_mec';
    else key = 'inter_mpc';
  }

  const roadmap = ROADMAP_TEMPLATES[key] || ROADMAP_TEMPLATES['degree'];

  timeline.innerHTML = roadmap.map(step => `
    <div class="roadmap-step">
      <div class="roadmap-step-header">
        <span class="roadmap-step-icon">${step.icon}</span>
        <span class="roadmap-step-title">Step ${step.step}: ${step.title}</span>
        <span class="roadmap-step-age">Age ${step.age}</span>
      </div>
      <div class="roadmap-step-action">${step.action}</div>
    </div>
  `).join('');
}

// ---- NEXT STEP RECOMMENDATION ----
function renderNextStep(results, qualification, age) {
  const textEl = document.getElementById('next-step-text');
  const highlightEl = document.getElementById('next-step-highlight');

  const highJobs = results.filter(r => r.confidence === 'high');
  let advice = '';
  let highlight = '';

  if (qualification === '10th') {
    if (!age || age < 18) {
      advice = 'You are young! Focus on completing 12th (Inter) to unlock many more job options. Meanwhile, prepare for Railway Group D.';
      highlight = '📖 Complete 12th + Prepare for Railway Group D';
    } else {
      advice = 'Apply for SSC MTS and Railway Group D immediately. Also consider completing 12th for better opportunities.';
      highlight = '📝 Apply SSC MTS & Railway Group D NOW';
    }
  } else if (qualification === '12th' || qualification === 'inter') {
    if (age && age <= 19.5) {
      advice = 'CRITICAL: Apply for NDA immediately if you have MPC! The age window is very narrow. Also prepare for SSC CHSL.';
      highlight = '🎖️ Apply NDA NOW + Prepare SSC CHSL';
    } else {
      advice = 'Start preparing for SSC CHSL and Railway NTPC. Consider pursuing a degree for many more high-paying jobs.';
      highlight = '📝 SSC CHSL + Railway NTPC + Pursue Degree';
    }
  } else if (qualification === 'b.tech') {
    advice = 'B.Tech opens the most doors! Apply for SSC JE & Railway JE. Write GATE for PSU jobs (ISRO, DRDO, NTPC). SSC CGL is also excellent.';
    highlight = '⚙️ SSC JE + GATE for PSUs + SSC CGL';
  } else if (qualification === 'b.sc') {
    advice = 'Start with SSC CGL and Banking exams immediately. If interested in teaching, pursue B.Ed + CTET. UPSC with Science optional is very scoring!';
    highlight = '🎯 SSC CGL + Banking + CTET';
  } else {
    if (highJobs.length > 0) {
      const topJob = highJobs[0];
      advice = `You have ${highJobs.length} eligible jobs! Focus on ${topJob.name} first — it matches your profile perfectly. Start preparation today!`;
      highlight = `🎯 Start preparing for ${topJob.name}`;
    } else {
      advice = 'Start with SSC CGL and Banking (IBPS PO) — these are the best exams for graduates. Read newspapers daily for Current Affairs.';
      highlight = '📝 SSC CGL + IBPS PO + Daily Newspaper';
    }
  }

  textEl.textContent = advice;
  highlightEl.textContent = highlight;
}

// ---- STUDY MATERIALS ----
function renderStudyMaterials() {
  const grid = document.getElementById('materials-grid');
  grid.innerHTML = Object.entries(STUDY_MATERIALS).map(([name, data]) => `
    <div class="material-card">
      <div class="material-icon">${data.icon}</div>
      <div class="material-name">${name}</div>
      <div class="material-topics">
        ${data.topics.map(t => `<span class="topic-tag">${t}</span>`).join('')}
      </div>
      <ul class="resource-list">
        ${data.resources.map(r => `
          <li class="resource-item">
            <span class="resource-type ${r.type}">${r.type}</span>
            <a href="${r.link}" target="_blank" rel="noopener" class="resource-link">${r.name}</a>
          </li>
        `).join('')}
      </ul>
    </div>
  `).join('');
}

function renderPlatforms() {
  const grid = document.getElementById('platforms-grid');
  grid.innerHTML = PLATFORMS.map(p => `
    <a href="${p.link}" target="_blank" rel="noopener" class="platform-card">
      <span class="platform-icon">${p.icon}</span>
      <div>
        <div class="platform-name">${p.name}</div>
        <div class="platform-desc">${p.description}</div>
      </div>
    </a>
  `).join('');
}

// ---- TYPING ANIMATION ----
function startTypingAnimation() {
  const phrases = ['eligible jobs ✅', 'exam details 📋', 'salary information 💰', 'preparation tips 📖', 'your career roadmap 🗺️'];
  const el = document.getElementById('typing-text');
  let phraseIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const current = phrases[phraseIdx];
    if (!deleting) {
      el.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(type, 2000);
        return;
      }
      setTimeout(type, 80);
    } else {
      el.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, 40);
    }
  }
  type();
}

// ---- CHATBOT ----
function toggleChat() {
  const win = document.getElementById('chatbot-window');
  win.classList.toggle('open');
}

function addChatMessage(type, text) {
  const container = document.getElementById('chat-messages');
  const msg = document.createElement('div');
  msg.className = `chat-msg ${type}`;
  msg.textContent = text;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function sendChat() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  addChatMessage('user', text);
  input.value = '';

  const response = processChat(text);
  setTimeout(() => addChatMessage('bot', response), 400);
}

function processChat(userText) {
  const lower = userText.toLowerCase();

  // Check for specific job names
  const jobMatch = JOBS_DATA.find(j =>
    lower.includes(j.name.toLowerCase()) ||
    lower.includes(j.fullName.toLowerCase())
  );
  if (jobMatch) {
    return `${jobMatch.icon} **${jobMatch.name}**\n${jobMatch.fullName}\n\n` +
      `📋 Qualification: ${jobMatch.qualification.join(', ').toUpperCase()}\n` +
      `📅 Age: ${jobMatch.ageMin}–${jobMatch.ageMax} years\n` +
      `💰 Salary: ${jobMatch.salary}\n` +
      `📌 Status: ${jobMatch.status} (${jobMatch.month})\n\n` +
      `💡 ${jobMatch.tips}\n\n` +
      `🔗 Apply: ${jobMatch.officialLink}`;
  }

  // Check intents
  for (const intent of CHATBOT_INTENTS) {
    const matched = intent.patterns.some(p => lower.includes(p));
    if (matched) {
      if (intent.action === 'filter') {
        const qual = intent.filterParams.qualification;
        const jobs = JOBS_DATA.filter(j => j.qualification.includes(qual));
        let resp = `📋 Jobs for ${qual.toUpperCase()} pass:\n\n`;
        jobs.forEach(j => {
          resp += `${j.icon} ${j.name} — ${j.salary}\n   Age: ${j.ageMin}-${j.ageMax} | ${j.status}\n\n`;
        });
        resp += `Found ${jobs.length} jobs! Use the Smart Filter on homepage for detailed results with confidence levels. 🎯`;
        return resp;
      }
      return intent.response;
    }
  }

  // Default
  return "I'm not sure about that. Try asking:\n• Your qualification (10th, Inter, Degree, B.Tech)\n• Specific exam (SSC CGL, IBPS PO, NDA)\n• Topics (banking, railway, defence, salary)\n• Preparation tips\n\nOr use the Smart Filter on the homepage for personalized results! 🎯";
}
