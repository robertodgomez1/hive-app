import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft, Plus, MapPin, Camera, Calendar, Sparkles, Wind, Sun,
  Droplets, TrendingUp, AlertCircle, Crown, Flower2, ThermometerSun,
  Hexagon, Settings, BookOpen, Mic, MessageCircle, Send, Shield, Trash2, Download,
  Image as ImageIcon, Pencil, Check, X
} from 'lucide-react';

/* ---------------- Storage helpers ---------------- */
const STORAGE_KEYS = {
  hives: 'hive_hives_v1',
  visits: 'hive_visits_v1',
  feedback: 'hive_feedback_v1',
  settings: 'hive_settings_v1'
};

const loadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};
const saveJSON = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };

/* ---------------- Sample seed (only on first run) ---------------- */
const SEED_HIVES = [
  {
    id: 'seed-1',
    name: 'Marigold',
    location: 'Backyard, East Fence',
    coords: null,
    established: 'Apr 2024',
    health: 92,
    population: 'Strong',
    queen: 'Marked Blue (2024)',
    variety: 'Italian',
    color: '#d97706',
    activity: 'High',
    temperament: 'Calm',
    photo: null
  }
];

/* ---------------- Main App ---------------- */
export default function App() {
  const [screen, setScreen] = useState('home');
  const [selectedHiveId, setSelectedHiveId] = useState(null);
  const [hives, setHives] = useState(() => loadJSON(STORAGE_KEYS.hives, SEED_HIVES));
  const [visits, setVisits] = useState(() => loadJSON(STORAGE_KEYS.visits, []));
  const [feedback, setFeedback] = useState(() => loadJSON(STORAGE_KEYS.feedback, []));
  const [settings, setSettings] = useState(() => loadJSON(STORAGE_KEYS.settings, { beginnerMode: true }));
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);

  useEffect(() => saveJSON(STORAGE_KEYS.hives, hives), [hives]);
  useEffect(() => saveJSON(STORAGE_KEYS.visits, visits), [visits]);
  useEffect(() => saveJSON(STORAGE_KEYS.feedback, feedback), [feedback]);
  useEffect(() => saveJSON(STORAGE_KEYS.settings, settings), [settings]);

  const selectedHive = hives.find(h => h.id === selectedHiveId);
  const hiveVisits = visits.filter(v => v.hiveId === selectedHiveId).sort((a, b) => b.timestamp - a.timestamp);

  const addHive = (hive) => setHives(prev => [...prev, { ...hive, id: `hive-${Date.now()}` }]);
  const updateHive = (hiveId, patch) => setHives(prev => prev.map(h => h.id === hiveId ? { ...h, ...patch } : h));
  const deleteHive = (hiveId) => {
    setHives(prev => prev.filter(h => h.id !== hiveId));
    setVisits(prev => prev.filter(v => v.hiveId !== hiveId));
  };
  const addVisit = (visit) => setVisits(prev => [...prev, {
    ...visit,
    id: `visit-${Date.now()}`,
    timestamp: visit.timestamp || Date.now()
  }]);
  const submitFeedback = (message, screenContext) => {
    setFeedback(prev => [...prev, {
      id: `fb-${Date.now()}`,
      message,
      screen: screenContext,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
      version: '0.4.0'
    }]);
  };

  const handleLogoTap = () => {
    const next = logoTaps + 1;
    setLogoTaps(next);
    if (next >= 5) { setScreen('admin'); setLogoTaps(0); }
    setTimeout(() => setLogoTaps(0), 2000);
  };

  return (
    <div className="min-h-screen w-full" style={{
      background: 'radial-gradient(ellipse at top, #fef3c7 0%, #fde68a 40%, #fbbf24 100%)',
      fontFamily: "'Fraunces', Georgia, serif"
    }}>
      <GlobalStyles />

      <div className="max-w-md mx-auto min-h-screen hex-pattern relative overflow-hidden">

        {/* HEADER */}
        <header className="px-6 pt-12 pb-4 flex items-center justify-between relative z-10">
          {screen !== 'home' ? (
            <button onClick={() => setScreen('home')} className="w-10 h-10 rounded-full comb-card flex items-center justify-center">
              <ChevronLeft size={20} color="#92400e" />
            </button>
          ) : (
            <button onClick={handleLogoTap} className="flex items-center gap-2">
              <Hexagon size={28} color="#92400e" fill="#d97706" strokeWidth={1.5} />
              <h1 style={{ fontSize: 28, fontWeight: 600, color: '#451a03', letterSpacing: '-0.02em' }}>Hive</h1>
            </button>
          )}
          <div className="flex gap-2">
            <button onClick={() => setFeedbackOpen(true)} className="w-10 h-10 rounded-full comb-card flex items-center justify-center">
              <MessageCircle size={18} color="#92400e" />
            </button>
            <button onClick={() => setScreen('settings')} className="w-10 h-10 rounded-full comb-card flex items-center justify-center">
              <Settings size={18} color="#92400e" />
            </button>
          </div>
        </header>

        {screen === 'home' && (
          <HomeScreen
            hives={hives}
            onSelectHive={(h) => { setSelectedHiveId(h.id); setScreen('hive'); }}
            onAdd={() => setScreen('add')}
            onReport={() => setScreen('report')}
          />
        )}
        {screen === 'hive' && selectedHive && (
          <HiveDetail
            hive={selectedHive}
            visits={hiveVisits}
            onAddVisit={addVisit}
            onUpdateHive={(patch) => updateHive(selectedHive.id, patch)}
            onDeleteHive={() => { deleteHive(selectedHive.id); setScreen('home'); }}
          />
        )}
        {screen === 'report' && (
          <WeeklyReport hives={hives} beginnerMode={settings.beginnerMode} />
        )}
        {screen === 'add' && (
          <AddHive onSave={(h) => { addHive(h); setScreen('home'); }} />
        )}
        {screen === 'settings' && (
          <SettingsScreen settings={settings} setSettings={setSettings} />
        )}
        {screen === 'admin' && (
          <AdminPanel feedback={feedback} hives={hives} visits={visits} onClearFeedback={() => setFeedback([])} />
        )}

        {screen === 'home' && (
          <button
            onClick={() => setScreen('add')}
            className="honey-button fixed bottom-6 right-6 w-16 h-16 rounded-full flex items-center justify-center z-20"
            style={{ color: '#fffbeb' }}
          >
            <Plus size={28} strokeWidth={2.5} />
          </button>
        )}

        {feedbackOpen && (
          <FeedbackModal
            currentScreen={screen}
            onClose={() => setFeedbackOpen(false)}
            onSubmit={(msg) => { submitFeedback(msg, screen); setFeedbackOpen(false); }}
          />
        )}
      </div>
    </div>
  );
}

/* ---------------- Home Screen ---------------- */
function HomeScreen({ hives, onSelectHive, onAdd, onReport }) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const weather = { temp: 72, condition: 'Partly Cloudy', humidity: 58, wind: 6, forecast: 'Good foraging weather through Saturday' };
  const blooming = ['Clover', 'Black Locust', 'Tulip Poplar', 'Wild Blackberry'];

  return (
    <div className="px-6 pb-32">
      <div className="mb-6">
        <p className="mono text-xs uppercase tracking-widest mb-1" style={{ color: '#92400e' }}>{today}</p>
        <h2 style={{ fontSize: 32, fontWeight: 400, color: '#451a03', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
          Good morning.<br />
          <span style={{ fontStyle: 'italic', fontWeight: 300 }}>Your bees are busy.</span>
        </h2>
      </div>

      <div className="comb-card rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Sun size={32} color="#d97706" />
            <div>
              <div style={{ fontSize: 24, fontWeight: 500, color: '#451a03' }}>{weather.temp}°F</div>
              <div className="mono text-xs" style={{ color: '#92400e' }}>{weather.condition}</div>
            </div>
          </div>
          <div className="flex gap-4 text-right">
            <div><Droplets size={14} color="#92400e" className="inline" /><div className="mono text-xs mt-1" style={{ color: '#451a03' }}>{weather.humidity}%</div></div>
            <div><Wind size={14} color="#92400e" className="inline" /><div className="mono text-xs mt-1" style={{ color: '#451a03' }}>{weather.wind}mph</div></div>
          </div>
        </div>
        <p style={{ fontSize: 13, color: '#78350f', fontStyle: 'italic' }}>{weather.forecast}</p>
      </div>

      <button onClick={onReport} className="w-full comb-card rounded-2xl p-5 mb-6 text-left relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 opacity-10"><Hexagon size={128} color="#92400e" /></div>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={16} color="#d97706" />
          <span className="mono text-xs uppercase tracking-widest" style={{ color: '#92400e' }}>This Week's Report</span>
        </div>
        <h3 style={{ fontSize: 20, fontWeight: 500, color: '#451a03', marginBottom: 8 }}>3 things to check on</h3>
        <p style={{ fontSize: 13, color: '#78350f' }}>Black locust is blooming — expect a nectar flow. Time for a varroa check.</p>
        <div className="mt-3 mono text-xs" style={{ color: '#d97706' }}>Read full report →</div>
      </button>

      <div className="flex items-center justify-between mb-3">
        <h3 className="mono text-xs uppercase tracking-widest" style={{ color: '#92400e' }}>Your Hives ({hives.length})</h3>
        <button onClick={onAdd} className="flex items-center gap-1 text-xs mono" style={{ color: '#d97706' }}>
          <Plus size={14} /> Add
        </button>
      </div>

      {hives.length === 0 ? (
        <div className="comb-card rounded-2xl p-6 text-center">
          <Hexagon size={40} color="#d97706" className="mx-auto mb-3" />
          <p style={{ color: '#78350f' }}>No hives yet. Tap + to add your first.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {hives.map((hive) => <HiveCard key={hive.id} hive={hive} onClick={() => onSelectHive(hive)} />)}
        </div>
      )}

      <div className="mt-6 comb-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Flower2 size={16} color="#d97706" />
          <span className="mono text-xs uppercase tracking-widest" style={{ color: '#92400e' }}>Blooming Near You</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {blooming.map((b) => (
            <span key={b} className="text-xs px-3 py-1 rounded-full" style={{ background: 'rgba(217, 119, 6, 0.12)', color: '#78350f', fontStyle: 'italic' }}>{b}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function HiveCard({ hive, onClick }) {
  return (
    <button onClick={onClick} className="w-full comb-card rounded-2xl p-4 text-left flex items-center gap-4">
      <div className="relative">
        {hive.photo ? (
          <img src={hive.photo} alt={hive.name} className="w-14 h-14 rounded-2xl object-cover" />
        ) : (
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: hive.color }}>
            <Hexagon size={28} color="#fffbeb" fill="#fffbeb" />
          </div>
        )}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white flex items-center justify-center text-[10px] mono font-bold" style={{ color: hive.color, border: `2px solid ${hive.color}` }}>
          {hive.health}
        </div>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 style={{ fontSize: 18, fontWeight: 500, color: '#451a03' }}>{hive.name}</h4>
          <span className="mono text-[10px] uppercase px-2 py-0.5 rounded-full" style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#92400e' }}>
            {hive.population}
          </span>
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <MapPin size={11} color="#92400e" />
          <span className="text-xs" style={{ color: '#78350f' }}>{hive.location}</span>
        </div>
      </div>
    </button>
  );
}

/* ---------------- Inspection schema (single source of truth) ---------------- */
// "yes" always = the answer to the question is yes
const INSPECTION_FIELDS = [
  // QUEEN & BROOD
  { key: 'queen', section: 'Queen & Brood', question: 'Queen seen?',
    yesText: 'Queen confirmed', noText: 'Queen not seen',
    yesScore: 18, noScore: -35,
    posRe: /queen (spotted|seen|present|laying|marked)|spotted (the |a )?queen|saw (the |a )?queen/i,
    negRe: /no queen|queenless|queen cells?|without (a )?queen|missing queen|queen (gone|dead|failing)/i },

  { key: 'eggs', section: 'Queen & Brood', question: 'Fresh eggs visible?',
    yesText: 'Eggs present', noText: 'No eggs',
    yesScore: 10, noScore: -10,
    posRe: /eggs/i, negRe: /no eggs/i },

  { key: 'brood', section: 'Queen & Brood', question: 'Brood present?',
    yesText: 'Brood present', noText: 'No brood',
    yesScore: 8, noScore: -15,
    posRe: /brood|larvae|capped cells/i, negRe: /no brood|broodless/i },

  { key: 'broodPattern', section: 'Queen & Brood', question: 'Brood pattern looks solid?',
    yesText: 'Solid brood pattern', noText: 'Spotty brood pattern',
    yesScore: 5, noScore: -10,
    posRe: /solid (brood )?pattern|tight pattern/i, negRe: /spotty|patchy|shotgun pattern/i },

  { key: 'swarmCells', section: 'Queen & Brood', question: 'Swarm or supersedure cells?',
    yesText: 'Swarm/supersedure cells', noText: 'No swarm cells',
    yesScore: -12, noScore: 3,
    posRe: /swarm cells?|supersedure cells?/i, negRe: null },

  // POPULATION & BEHAVIOR
  { key: 'population', section: 'Population & Behavior', question: 'Strong population?',
    yesText: 'Strong population', noText: 'Weak / dwindling population',
    yesScore: 8, noScore: -15,
    posRe: /strong|booming|populous|covering frames/i, negRe: /weak|dwindling|sparse population/i },

  { key: 'calm', section: 'Population & Behavior', question: 'Calm temperament?',
    yesText: 'Calm temperament', noText: 'Defensive behavior',
    yesScore: 3, noScore: -8,
    posRe: /calm|gentle|docile/i, negRe: /defensive|aggressive|angry|stung|stings|hot hive|mean/i },

  // STORES & STRUCTURE
  { key: 'progress', section: 'Stores & Structure', question: 'Comb or honey progress?',
    yesText: 'Comb / honey progress', noText: 'No visible progress',
    yesScore: 8, noScore: -5,
    posRe: /comb (build ?out|building|drawing)|honey|capped honey|drawn (out )?comb|building out/i, negRe: null },

  { key: 'foodStores', section: 'Stores & Structure', question: 'Adequate food stores?',
    yesText: 'Adequate food stores', noText: 'Low on food',
    yesScore: 6, noScore: -12,
    posRe: /full of honey|heavy with stores|plenty of (honey|food)/i, negRe: /low (on )?(food|stores)|light|empty/i },

  { key: 'needSpace', section: 'Stores & Structure', question: 'Need more space?',
    yesText: 'Needs more space', noText: 'Space adequate',
    yesScore: -3, noScore: 3,
    posRe: /add (super|box)|need (more )?space|backfilling|honey bound/i, negRe: null },

  // HEALTH
  { key: 'pests', section: 'Health', question: 'Pests or disease signs?',
    yesText: 'Pest or disease signs', noText: 'No pest signs',
    yesScore: -25, noScore: 5,
    posRe: /mites|varroa|hive beetle|wax moth|foulbrood|chalkbrood|nosema|robbing|absconded/i, negRe: null },

  { key: 'mites', section: 'Health', question: 'Mite count under threshold?',
    yesText: 'Mite count under threshold', noText: 'Mite count concerning',
    yesScore: 5, noScore: -15,
    posRe: /low mite|mites low|under threshold/i, negRe: /high mite|mite (count )?(high|over)/i }
];

/* ---------------- Health computation ---------------- */
// Kim's rule: scores can go high, but don't *assume* perfection from limited data.
// We score what we know. Confidence is reported separately so the score has context.
function computeHealth(visits) {
  if (!visits || visits.length === 0) {
    return { score: null, label: 'No data yet', detail: 'Log a few visits and a health trend will appear here.', signals: [], confidence: 0, knownFields: 0, totalFields: INSPECTION_FIELDS.length };
  }

  const now = Date.now();
  const day = 86400000;
  const sorted = [...visits].sort((a, b) => b.timestamp - a.timestamp);
  const recentVisits = sorted.filter(v => now - v.timestamp < 60 * day);

  const checkSignal = (visit, field) => {
    if (visit.checks && visit.checks[field.key] !== undefined && visit.checks[field.key] !== null && visit.checks[field.key] !== 'unsure') {
      return visit.checks[field.key];
    }
    const note = visit.note || '';
    if (field.negRe && field.negRe.test(note)) return 'no';
    if (field.posRe && field.posRe.test(note)) return 'yes';
    return null;
  };

  const latest = sorted[0];
  const signals = [];
  let positiveSum = 0;
  let negativeSum = 0;
  let positiveMax = 0;  // sum of yesScore where yesScore > 0
  let negativeMax = 0;  // sum of |noScore| where noScore < 0 (the max possible negative)
  let knownFields = 0;

  INSPECTION_FIELDS.forEach(field => {
    const ans = checkSignal(latest, field);
    if (ans === 'yes') {
      knownFields++;
      if (field.yesScore > 0) {
        positiveSum += field.yesScore;
        positiveMax += field.yesScore;
        signals.push({ kind: 'good', text: field.yesText });
      } else if (field.yesScore < 0) {
        negativeSum += -field.yesScore;
        negativeMax += -field.yesScore;
        signals.push({ kind: 'bad', text: field.yesText });
      }
    } else if (ans === 'no') {
      knownFields++;
      if (field.noScore > 0) {
        positiveSum += field.noScore;
        positiveMax += field.noScore;
        signals.push({ kind: 'good', text: field.noText });
      } else if (field.noScore < 0) {
        negativeSum += -field.noScore;
        negativeMax += -field.noScore;
        signals.push({ kind: 'bad', text: field.noText });
      }
    }
  });

  // Each side proportionally: positives raise score, negatives lower it.
  // But positives are also scaled by coverage — answering 3 fields all-positive
  // shouldn't earn a perfect score, because we haven't checked the other 9.
  // Negatives aren't scaled down — a bad sign is a bad sign regardless of coverage.
  let score = 50;
  const coverage = knownFields / INSPECTION_FIELDS.length;
  if (positiveMax > 0) score += (positiveSum / positiveMax) * 50 * coverage;
  if (negativeMax > 0) score -= (negativeSum / negativeMax) * 50;

  // Visit recency
  const daysSinceLast = (now - latest.timestamp) / day;
  if (daysSinceLast > 30) { score -= 8; signals.push({ kind: 'neutral', text: `Last visit ${Math.round(daysSinceLast)} days ago` }); }
  else if (daysSinceLast > 14) score -= 4;

  // Consistency bonus
  const inspections = recentVisits.filter(v => v.type === 'inspection').length;
  if (inspections >= 3) score += 3;

  score = Math.max(10, Math.min(100, Math.round(score)));
  const confidence = knownFields / INSPECTION_FIELDS.length;

  let label, detail;
  if (score >= 85) { label = 'Looking strong'; detail = 'Strong positive signals across the board.'; }
  else if (score >= 70) { label = 'Doing well'; detail = 'Good signs overall, with some areas to watch.'; }
  else if (score >= 50) { label = 'Worth a closer look'; detail = 'Mixed signals — some concerns to address.'; }
  else { label = 'Needs attention'; detail = 'Multiple flags in the recent inspection. Plan to intervene.'; }

  return { score, label, detail, signals, confidence, knownFields, totalFields: INSPECTION_FIELDS.length };
}

/* ---------------- Hive Detail ---------------- */
function HiveDetail({ hive, visits, onAddVisit, onUpdateHive, onDeleteHive }) {
  const [showAddVisit, setShowAddVisit] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const health = computeHealth(visits);

  return (
    <div className="px-6 pb-32">
      <div className="flex items-start gap-4 mb-6">
        {hive.photo ? (
          <img src={hive.photo} alt={hive.name} className="w-20 h-20 rounded-3xl object-cover float-anim" />
        ) : (
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center float-anim" style={{ background: hive.color }}>
            <Hexagon size={44} color="#fffbeb" fill="#fffbeb" />
          </div>
        )}
        <div className="flex-1 pt-2">
          <h2 style={{ fontSize: 32, fontWeight: 500, color: '#451a03', letterSpacing: '-0.02em' }}>{hive.name}</h2>
          <p className="mono text-xs" style={{ color: '#92400e' }}>Est. {hive.established}</p>
        </div>
      </div>

      <div className="comb-card rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-5">
          {health.score !== null ? (
            <div className="w-20 h-20 rounded-full flex items-center justify-center health-ring shrink-0" style={{ '--p': `${health.score * 3.6}deg` }}>
              <div className="w-16 h-16 rounded-full bg-amber-50 flex flex-col items-center justify-center">
                <span style={{ fontSize: 22, fontWeight: 600, color: '#451a03' }}>{health.score}</span>
                <span className="mono text-[9px]" style={{ color: '#92400e' }}>HEALTH</span>
              </div>
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(180, 83, 9, 0.12)' }}>
              <div className="w-16 h-16 rounded-full bg-amber-50 flex flex-col items-center justify-center">
                <span style={{ fontSize: 22, fontWeight: 400, color: '#92400e' }}>—</span>
                <span className="mono text-[9px]" style={{ color: '#92400e' }}>HEALTH</span>
              </div>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h4 style={{ fontSize: 16, fontWeight: 500, color: '#451a03' }}>{health.label}</h4>
            <p className="text-xs mt-1" style={{ color: '#78350f' }}>{health.detail}</p>
            {health.knownFields > 0 && (
              <p className="mono text-[10px] mt-1.5" style={{ color: '#a16207' }}>
                Based on {health.knownFields} of {health.totalFields} checks
              </p>
            )}
          </div>
        </div>

        {health.signals && health.signals.length > 0 && (
          <div className="mt-4 pt-4 border-t flex flex-wrap gap-1.5" style={{ borderColor: 'rgba(180, 83, 9, 0.15)' }}>
            {health.signals.map((s, i) => (
              <span key={i} className="text-[11px] px-2 py-1 rounded-full inline-flex items-center gap-1"
                style={{
                  background: s.kind === 'good' ? 'rgba(22, 163, 74, 0.12)' : s.kind === 'bad' ? 'rgba(220, 38, 38, 0.12)' : 'rgba(180, 83, 9, 0.1)',
                  color: s.kind === 'good' ? '#15803d' : s.kind === 'bad' ? '#b91c1c' : '#92400e'
                }}>
                {s.kind === 'good' ? '✓' : s.kind === 'bad' ? '!' : '·'} {s.text}
              </span>
            ))}
          </div>
        )}
      </div>

      {visits.length > 0 && <AdvisorCard hive={hive} visits={visits} health={health} />}

      <div className="grid grid-cols-2 gap-3 mb-4">
        <EditableStat
          icon={Crown} label="Queen" value={hive.queen} editing={editingField === 'queen'}
          onEdit={() => setEditingField('queen')} onCancel={() => setEditingField(null)}
          onSave={(v) => { onUpdateHive({ queen: v }); setEditingField(null); }}
          placeholder="e.g. Marked Blue (2024)"
        />
        <EditableStat
          icon={ThermometerSun} label="Temperament" value={hive.temperament} editing={editingField === 'temperament'}
          onEdit={() => setEditingField('temperament')} onCancel={() => setEditingField(null)}
          onSave={(v) => { onUpdateHive({ temperament: v }); setEditingField(null); }}
          placeholder="e.g. Calm, Defensive..."
        />
        <EditableStat
          icon={Hexagon} label="Variety" value={hive.variety} editing={editingField === 'variety'}
          onEdit={() => setEditingField('variety')} onCancel={() => setEditingField(null)}
          onSave={(v) => { onUpdateHive({ variety: v }); setEditingField(null); }}
          placeholder="e.g. Italian, Russian mix..."
        />
        <StatCard icon={MapPin} label="Location" value={hive.location} />
      </div>

      <div className="mb-4">
        <h3 className="mono text-xs uppercase tracking-widest mb-3" style={{ color: '#92400e' }}>Recent Visits ({visits.length})</h3>
        {visits.length === 0 ? (
          <div className="comb-card rounded-2xl p-4 text-center text-sm" style={{ color: '#78350f' }}>
            No visits logged yet. Tap below to log your first.
          </div>
        ) : (
          <div className="space-y-2">
            {visits.map((v) => (
              <div key={v.id} className="comb-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: 'rgba(217, 119, 6, 0.15)', color: '#92400e' }}>
                    {v.type}
                  </span>
                  <div className="text-right">
                    <div className="mono text-[10px]" style={{ color: '#451a03' }}>{new Date(v.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    <div className="mono text-[9px]" style={{ color: '#a16207' }}>{relativeTime(v.timestamp)}</div>
                  </div>
                </div>
                {v.note && <p className="text-sm mt-1" style={{ color: '#451a03' }}>{v.note}</p>}
                {v.checks && Object.values(v.checks).some(x => x && x !== 'unsure') && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {INSPECTION_FIELDS.map(f => {
                      const ans = v.checks[f.key];
                      if (!ans || ans === 'unsure') return null;
                      const text = ans === 'yes' ? f.yesText : f.noText;
                      const score = ans === 'yes' ? f.yesScore : f.noScore;
                      const kind = score > 0 ? 'good' : score < 0 ? 'bad' : 'good';
                      return <CheckChip key={f.key} color={kind}>{text}</CheckChip>;
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddVisit ? (
        <VisitForm
          onSave={(visit) => { onAddVisit({ ...visit, hiveId: hive.id }); setShowAddVisit(false); }}
          onCancel={() => setShowAddVisit(false)}
        />
      ) : (
        <button onClick={() => setShowAddVisit(true)} className="honey-button w-full rounded-2xl py-4 mono text-sm uppercase tracking-widest" style={{ color: '#fffbeb' }}>
          Log a Visit
        </button>
      )}

      {/* Delete zone */}
      <div className="mt-12 pt-6 border-t" style={{ borderColor: 'rgba(180, 83, 9, 0.15)' }}>
        {confirmDelete ? (
          <div className="comb-card rounded-2xl p-5">
            <h4 style={{ fontSize: 15, fontWeight: 500, color: '#451a03', marginBottom: 6 }}>Delete {hive.name}?</h4>
            <p className="text-xs mb-4" style={{ color: '#78350f' }}>
              This will permanently remove the hive and all {visits.length} of its visit logs. This can't be undone.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmDelete(false)} className="flex-1 rounded-2xl py-3 mono text-xs uppercase tracking-widest" style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#92400e' }}>
                Cancel
              </button>
              <button onClick={onDeleteHive} className="flex-1 rounded-2xl py-3 mono text-xs uppercase tracking-widest" style={{ background: '#dc2626', color: '#fffbeb' }}>
                Delete
              </button>
            </div>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="w-full rounded-2xl py-3 flex items-center justify-center gap-2 mono text-xs uppercase tracking-widest" style={{ background: 'rgba(220, 38, 38, 0.08)', color: '#dc2626' }}>
            <Trash2 size={14} /> Delete Hive
          </button>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="comb-card rounded-2xl p-4">
      <Icon size={16} color="#d97706" className="mb-2" />
      <div className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>{label}</div>
      <div style={{ fontSize: 14, color: '#451a03', fontWeight: 500, marginTop: 4 }}>{value}</div>
    </div>
  );
}

function AdvisorCard({ hive, visits, health }) {
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [generatedAt, setGeneratedAt] = useState(null);

  const fetchAdvice = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hive, visits: visits.slice(0, 5), health })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setAdvice(data.advice);
      setGeneratedAt(data.generatedAt);
    } catch (e) {
      setError(e.message || 'Could not get advice');
    } finally {
      setLoading(false);
    }
  };

  // Don't auto-fetch — let Kim decide. Each call is a real API cost.
  if (!advice && !loading && !error) {
    return (
      <button onClick={fetchAdvice}
        className="w-full comb-card rounded-2xl p-5 mb-4 text-left flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
          <Sparkles size={24} color="#fffbeb" />
        </div>
        <div className="flex-1">
          <h4 style={{ fontSize: 15, fontWeight: 500, color: '#451a03' }}>Get an expert read</h4>
          <p className="text-xs mt-0.5" style={{ color: '#78350f' }}>
            AI-generated assessment and next moves based on your visit notes.
          </p>
        </div>
      </button>
    );
  }

  if (loading) {
    return (
      <div className="comb-card rounded-2xl p-5 mb-4 flex items-center gap-3">
        <Sparkles size={20} color="#d97706" className="animate-pulse" />
        <p className="text-sm italic" style={{ color: '#78350f' }}>Thinking through your hive...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="comb-card rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle size={16} color="#dc2626" />
          <span className="mono text-[10px] uppercase tracking-wider" style={{ color: '#dc2626' }}>Advisor unavailable</span>
        </div>
        <p className="text-xs mb-3" style={{ color: '#78350f' }}>{error}</p>
        <button onClick={fetchAdvice}
          className="text-xs mono uppercase tracking-wider px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(217, 119, 6, 0.15)', color: '#92400e' }}>
          Try again
        </button>
      </div>
    );
  }

  const priorityColor = { high: '#dc2626', medium: '#d97706', low: '#16a34a' };

  return (
    <div className="comb-card rounded-2xl p-5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} color="#d97706" />
          <span className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>Advisor</span>
        </div>
        <button onClick={fetchAdvice} className="mono text-[10px] uppercase tracking-wider" style={{ color: '#a16207' }}>
          Refresh
        </button>
      </div>

      {advice.assessment && (
        <p className="text-sm mb-4" style={{ color: '#451a03', lineHeight: 1.5 }}>{advice.assessment}</p>
      )}

      {advice.recommendations && advice.recommendations.length > 0 && (
        <div className="mb-4">
          <p className="mono text-[10px] uppercase tracking-wider mb-2" style={{ color: '#92400e' }}>Next moves</p>
          <div className="space-y-2">
            {advice.recommendations.map((r, i) => (
              <div key={i} className="rounded-xl p-3" style={{ background: 'rgba(254, 243, 199, 0.6)', borderLeft: `3px solid ${priorityColor[r.priority] || '#d97706'}` }}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded"
                    style={{ background: priorityColor[r.priority] || '#d97706', color: '#fffbeb' }}>
                    {r.priority || 'medium'}
                  </span>
                  {r.when && <span className="mono text-[10px]" style={{ color: '#a16207' }}>{r.when}</span>}
                </div>
                <p className="text-sm font-medium" style={{ color: '#451a03' }}>{r.action}</p>
                {r.why && <p className="text-xs mt-1" style={{ color: '#78350f' }}>{r.why}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {advice.concerns && advice.concerns.length > 0 && (
        <div>
          <p className="mono text-[10px] uppercase tracking-wider mb-2" style={{ color: '#92400e' }}>Watch for</p>
          <ul className="text-xs space-y-1" style={{ color: '#78350f' }}>
            {advice.concerns.map((c, i) => (
              <li key={i} className="flex gap-2"><span style={{ color: '#d97706' }}>·</span><span>{c}</span></li>
            ))}
          </ul>
        </div>
      )}

      {generatedAt && (
        <p className="mono text-[9px] mt-3 pt-3 border-t italic" style={{ color: '#a16207', borderColor: 'rgba(180, 83, 9, 0.15)' }}>
          Generated by AI from your visit data · {new Date(generatedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
        </p>
      )}
    </div>
  );
}

function CheckChip({ color, children }) {
  const styles = {
    good: { bg: 'rgba(22, 163, 74, 0.12)', fg: '#15803d' },
    bad: { bg: 'rgba(220, 38, 38, 0.12)', fg: '#b91c1c' }
  };
  const s = styles[color] || styles.good;
  return (
    <span className="text-[10px] mono uppercase tracking-wider px-2 py-0.5 rounded-full"
      style={{ background: s.bg, color: s.fg }}>{children}</span>
  );
}

function EditableStat({ icon: Icon, label, value, editing, onEdit, onCancel, onSave, placeholder }) {
  const [draft, setDraft] = useState(value || '');
  useEffect(() => { setDraft(value || ''); }, [value, editing]);

  if (editing) {
    return (
      <div className="comb-card rounded-2xl p-4 col-span-2">
        <div className="flex items-center gap-2 mb-2">
          <Icon size={16} color="#d97706" />
          <div className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>{label}</div>
        </div>
        <input
          autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder}
          className="w-full bg-transparent outline-none border-b text-sm pb-1 mb-3"
          style={{ borderColor: 'rgba(180, 83, 9, 0.3)', color: '#451a03' }}
        />
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 rounded-xl py-2 mono text-[10px] uppercase tracking-wider" style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#92400e' }}>
            Cancel
          </button>
          <button onClick={() => onSave(draft.trim() || '—')} className="flex-1 rounded-xl py-2 mono text-[10px] uppercase tracking-wider" style={{ background: '#d97706', color: '#fffbeb' }}>
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <button onClick={onEdit} className="comb-card rounded-2xl p-4 text-left relative group">
      <Icon size={16} color="#d97706" className="mb-2" />
      <div className="mono text-[10px] uppercase tracking-wider flex items-center justify-between" style={{ color: '#92400e' }}>
        <span>{label}</span>
        <Pencil size={10} style={{ opacity: 0.5 }} />
      </div>
      <div style={{ fontSize: 14, color: value && value !== '—' ? '#451a03' : '#a16207', fontWeight: 500, marginTop: 4, fontStyle: value && value !== '—' ? 'normal' : 'italic' }}>
        {value && value !== '—' ? value : 'Tap to add'}
      </div>
    </button>
  );
}

function VisitForm({ onSave, onCancel }) {
  const [type, setType] = useState('inspection');
  const [note, setNote] = useState('');
  const localNow = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };
  const [when, setWhen] = useState(localNow());
  // Initialize all 12 fields to null
  const [checks, setChecks] = useState(() =>
    INSPECTION_FIELDS.reduce((acc, f) => { acc[f.key] = null; return acc; }, {})
  );

  const setCheck = (field, value) => {
    setChecks(c => ({ ...c, [field]: c[field] === value ? null : value }));
  };

  const handleSave = () => {
    if (!note.trim() && Object.values(checks).every(v => v === null)) return;
    const timestamp = when ? new Date(when).getTime() : Date.now();
    onSave({ type, note: note.trim(), timestamp, checks });
  };

  // Confidence preview so Kim sees the answered count grow
  const answered = Object.values(checks).filter(v => v !== null && v !== 'unsure').length;

  // Group fields by section
  const sections = {};
  INSPECTION_FIELDS.forEach(f => {
    if (!sections[f.section]) sections[f.section] = [];
    sections[f.section].push(f);
  });

  const checkRow = (field) => (
    <div key={field.key} className="flex items-center justify-between py-1.5 gap-2">
      <span className="text-xs flex-1" style={{ color: '#451a03' }}>{field.question}</span>
      <div className="flex gap-1 shrink-0">
        {[
          { v: 'yes', text: 'Yes', c: '#16a34a' },
          { v: 'no', text: 'No', c: '#dc2626' },
          { v: 'unsure', text: '?', c: '#92400e' }
        ].map(({ v, text, c }) => (
          <button key={v} onClick={() => setCheck(field.key, v)}
            className="text-[10px] mono uppercase px-2.5 py-1 rounded-full tracking-wider"
            style={{
              background: checks[field.key] === v ? c : 'rgba(180, 83, 9, 0.08)',
              color: checks[field.key] === v ? '#fffbeb' : '#92400e'
            }}>{text}</button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="comb-card rounded-2xl p-5">
      <h4 className="mono text-xs uppercase tracking-widest mb-3" style={{ color: '#92400e' }}>New Visit</h4>

      {/* Date picker */}
      <div className="mb-3">
        <label className="mono text-[10px] uppercase tracking-wider block mb-1" style={{ color: '#92400e' }}>When</label>
        <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)}
          className="w-full bg-amber-50 rounded-lg px-3 py-2 outline-none border text-sm"
          style={{ borderColor: 'rgba(180, 83, 9, 0.2)', color: '#451a03' }} />
      </div>

      {/* Type chips */}
      <div className="flex flex-wrap gap-2 mb-3">
        {['inspection', 'observation', 'treatment', 'harvest'].map((t) => (
          <button key={t} onClick={() => setType(t)}
            className="text-xs px-3 py-1.5 rounded-full mono uppercase tracking-wider"
            style={{
              background: type === t ? '#d97706' : 'rgba(217, 119, 6, 0.15)',
              color: type === t ? '#fffbeb' : '#92400e'
            }}>{t}</button>
        ))}
      </div>

      {type === 'inspection' && (
        <div className="mb-3 pb-3 border-b" style={{ borderColor: 'rgba(180, 83, 9, 0.15)' }}>
          <div className="flex items-center justify-between mb-2">
            <p className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>Inspection checks</p>
            <p className="mono text-[10px]" style={{ color: '#a16207' }}>{answered} / {INSPECTION_FIELDS.length} answered</p>
          </div>
          {Object.entries(sections).map(([sectionName, fields]) => (
            <div key={sectionName} className="mb-3 last:mb-0">
              <p className="mono text-[9px] uppercase tracking-widest mb-1 mt-2" style={{ color: '#a16207' }}>{sectionName}</p>
              {fields.map(checkRow)}
            </div>
          ))}
          <p className="text-[10px] mt-2 italic" style={{ color: '#a16207' }}>
            All optional. The more you answer, the more confident the score.
          </p>
        </div>
      )}

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Notes about this visit..."
        rows={3}
        className="w-full bg-transparent outline-none border rounded-xl p-3 text-sm"
        style={{ borderColor: 'rgba(180, 83, 9, 0.2)', color: '#451a03' }}
      />
      <div className="flex gap-2 mt-3">
        <button onClick={onCancel} className="flex-1 rounded-2xl py-3 mono text-xs uppercase tracking-widest" style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#92400e' }}>
          Cancel
        </button>
        <button onClick={handleSave} className="honey-button flex-1 rounded-2xl py-3 mono text-xs uppercase tracking-widest" style={{ color: '#fffbeb' }}>
          Save
        </button>
      </div>
    </div>
  );
}

/* ---------------- Weekly Report ---------------- */
function WeeklyReport({ hives, beginnerMode }) {
  const weekOf = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return (
    <div className="px-6 pb-32">
      <div className="mb-6">
        <p className="mono text-xs uppercase tracking-widest mb-1" style={{ color: '#92400e' }}>Week of {weekOf}</p>
        <h2 style={{ fontSize: 28, fontWeight: 400, color: '#451a03', lineHeight: 1.15, letterSpacing: '-0.02em' }}>
          Your weekly<br /><span style={{ fontStyle: 'italic' }}>hive report</span>
        </h2>
      </div>
      <div className="space-y-4">
        <ReportCard
          tone="warn" icon={AlertCircle} label="Needs Attention"
          title="Check defensive behavior"
          body="If any hive has shown increased defensiveness, it can indicate a queenless hive or pest pressure. A frame-by-frame inspection within 5–7 days is wise."
        />
        <ReportCard
          tone="good" icon={Flower2} label="Opportunity"
          title="Black locust is blooming"
          body="A major nectar flow is expected. Make sure all hives have super space — strong hives should be ready to expand."
        />
        <ReportCard
          tone="info" icon={Calendar} label="Schedule"
          title="Varroa check due"
          body="A monthly mite count keeps things in check before the main honey flow. A sugar roll or alcohol wash is the gold standard."
        />
        {beginnerMode && (
          <div className="rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fcd34d 100%)', border: '1px dashed #92400e' }}>
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={16} color="#92400e" />
              <span className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>Beginner Tip</span>
            </div>
            <h4 style={{ fontSize: 16, fontWeight: 500, color: '#451a03', marginBottom: 6 }}>What's a nectar flow?</h4>
            <p className="text-sm" style={{ color: '#78350f' }}>
              When local flowers produce lots of nectar at once, bees collect it rapidly and convert it to honey. Give them room to store it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ReportCard({ tone, icon: Icon, label, title, body }) {
  const colors = {
    warn: '#dc2626', good: '#16a34a', info: '#d97706'
  };
  return (
    <div className="comb-card rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} color={colors[tone]} />
        <span className="mono text-[10px] uppercase tracking-wider" style={{ color: colors[tone] }}>{label}</span>
      </div>
      <h4 style={{ fontSize: 17, fontWeight: 500, color: '#451a03', marginBottom: 6 }}>{title}</h4>
      <p className="text-sm" style={{ color: '#78350f' }}>{body}</p>
    </div>
  );
}

/* ---------------- Add Hive ---------------- */
function AddHive({ onSave }) {
  const [name, setName] = useState('');
  const [variety, setVariety] = useState('');
  const [location, setLocation] = useState('');
  const [coords, setCoords] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');
  const [showManualCoords, setShowManualCoords] = useState(false);
  const cameraInputRef = useRef(null);
  const libraryInputRef = useRef(null);

  const handlePhotoFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhoto(ev.target.result);
    reader.readAsDataURL(file);
  };

  const getCurrentLocation = () => {
    if (!('geolocation' in navigator)) return;
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGettingLocation(false);
      },
      () => setGettingLocation(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const applyManualCoords = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      setCoords({ lat, lng });
      setShowManualCoords(false);
    }
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const colors = ['#d97706', '#b45309', '#92400e', '#a16207', '#854d0e'];
    onSave({
      name: name.trim(),
      location: location.trim() || (coords ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : 'Location TBD'),
      coords,
      established: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      population: 'New',
      queen: '',
      variety: variety.trim() || 'Not sure',
      color: colors[Math.floor(Math.random() * colors.length)],
      activity: 'Establishing',
      temperament: '',
      photo
    });
  };

  return (
    <div className="px-6 pb-32">
      <h2 style={{ fontSize: 28, fontWeight: 400, color: '#451a03', letterSpacing: '-0.02em', marginBottom: 4 }}>
        New <span style={{ fontStyle: 'italic' }}>hive</span>
      </h2>
      <p className="text-sm mb-6" style={{ color: '#78350f' }}>Add a photo, name, and location.</p>

      {/* Hidden inputs — camera vs library */}
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment"
        onChange={(e) => handlePhotoFile(e.target.files?.[0])} className="hidden" />
      <input ref={libraryInputRef} type="file" accept="image/*"
        onChange={(e) => handlePhotoFile(e.target.files?.[0])} className="hidden" />

      {/* Photo area */}
      <div className="mb-4">
        {photo ? (
          <div className="relative">
            <img src={photo} alt="Hive" className="w-full aspect-square rounded-3xl object-cover" />
            <button onClick={() => setPhoto(null)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(69, 26, 3, 0.7)', backdropFilter: 'blur(8px)' }}>
              <X size={18} color="#fef3c7" />
            </button>
          </div>
        ) : (
          <div className="comb-card rounded-3xl border-2 border-dashed p-6 flex flex-col items-center gap-4" style={{ borderColor: '#d97706' }}>
            <Camera size={40} color="#d97706" strokeWidth={1.5} />
            <p className="text-xs text-center" style={{ color: '#78350f' }}>Add a photo of your hive</p>
            <div className="flex gap-2 w-full">
              <button onClick={() => cameraInputRef.current?.click()}
                className="flex-1 rounded-2xl py-3 flex items-center justify-center gap-2 mono text-[10px] uppercase tracking-wider"
                style={{ background: '#d97706', color: '#fffbeb' }}>
                <Camera size={14} /> Camera
              </button>
              <button onClick={() => libraryInputRef.current?.click()}
                className="flex-1 rounded-2xl py-3 flex items-center justify-center gap-2 mono text-[10px] uppercase tracking-wider"
                style={{ background: 'rgba(217, 119, 6, 0.15)', color: '#92400e' }}>
                <ImageIcon size={14} /> Library
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="comb-card rounded-2xl p-4">
          <label className="mono text-[10px] uppercase tracking-wider block mb-1" style={{ color: '#92400e' }}>Hive Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lavender, Hive #4..."
            className="w-full bg-transparent outline-none" style={{ fontSize: 16, color: '#451a03' }} />
        </div>

        <div className="comb-card rounded-2xl p-4">
          <label className="mono text-[10px] uppercase tracking-wider block mb-1" style={{ color: '#92400e' }}>Bee Variety</label>
          <input value={variety} onChange={(e) => setVariety(e.target.value)} placeholder="e.g. Italian, Russian, mutt..."
            className="w-full bg-transparent outline-none" style={{ fontSize: 16, color: '#451a03' }} />
          <p className="text-[10px] mt-1" style={{ color: '#a16207' }}>Free text — write whatever fits your bees.</p>
        </div>

        <div className="comb-card rounded-2xl p-4">
          <label className="mono text-[10px] uppercase tracking-wider block mb-1" style={{ color: '#92400e' }}>Location Label</label>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Backyard, East Fence"
            className="w-full bg-transparent outline-none" style={{ fontSize: 16, color: '#451a03' }} />
        </div>

        {/* Location picker */}
        <div className="comb-card rounded-2xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <MapPin size={20} color="#d97706" />
            <div className="flex-1 min-w-0">
              <div className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>GPS Coordinates</div>
              <div style={{ fontSize: 13, color: coords ? '#451a03' : '#a16207', fontStyle: coords ? 'normal' : 'italic' }}>
                {gettingLocation ? 'Locating...' : coords ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}` : 'Not set'}
              </div>
            </div>
            {coords && (
              <button onClick={() => setCoords(null)} className="text-xs px-2 py-1 rounded-full" style={{ color: '#92400e' }}>
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={getCurrentLocation} disabled={gettingLocation}
              className="flex-1 rounded-xl py-2.5 mono text-[10px] uppercase tracking-wider"
              style={{ background: '#d97706', color: '#fffbeb' }}>
              {gettingLocation ? 'Locating...' : 'Use Current GPS'}
            </button>
            <button onClick={() => setShowManualCoords(!showManualCoords)}
              className="flex-1 rounded-xl py-2.5 mono text-[10px] uppercase tracking-wider"
              style={{ background: 'rgba(217, 119, 6, 0.15)', color: '#92400e' }}>
              Enter Manually
            </button>
          </div>

          {showManualCoords && (
            <div className="mt-3 pt-3 border-t" style={{ borderColor: 'rgba(180, 83, 9, 0.15)' }}>
              <p className="text-[10px] mb-2" style={{ color: '#78350f' }}>
                Open Google Maps, long-press the hive's spot, and copy the coordinates that appear.
              </p>
              <div className="flex gap-2 mb-2">
                <input value={manualLat} onChange={(e) => setManualLat(e.target.value)} placeholder="Latitude"
                  className="flex-1 bg-amber-50 rounded-lg px-3 py-2 outline-none border text-sm"
                  style={{ borderColor: 'rgba(180, 83, 9, 0.2)', color: '#451a03' }} />
                <input value={manualLng} onChange={(e) => setManualLng(e.target.value)} placeholder="Longitude"
                  className="flex-1 bg-amber-50 rounded-lg px-3 py-2 outline-none border text-sm"
                  style={{ borderColor: 'rgba(180, 83, 9, 0.2)', color: '#451a03' }} />
              </div>
              <button onClick={applyManualCoords}
                className="w-full rounded-lg py-2 mono text-[10px] uppercase tracking-wider"
                style={{ background: '#d97706', color: '#fffbeb' }}>
                Apply
              </button>
            </div>
          )}
        </div>
      </div>

      <button onClick={handleSave} disabled={!name.trim()}
        className="honey-button w-full rounded-2xl py-4 mt-6 mono text-sm uppercase tracking-widest disabled:opacity-50"
        style={{ color: '#fffbeb' }}>
        Save Hive
      </button>
    </div>
  );
}

/* ---------------- Settings ---------------- */
function SettingsScreen({ settings, setSettings }) {
  return (
    <div className="px-6 pb-32">
      <h2 style={{ fontSize: 28, fontWeight: 400, color: '#451a03', letterSpacing: '-0.02em', marginBottom: 24 }}>Settings</h2>

      <div className="comb-card rounded-2xl p-5 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 style={{ fontSize: 16, fontWeight: 500, color: '#451a03' }}>Beginner Mode</h4>
            <p className="text-xs mt-1" style={{ color: '#78350f' }}>Show explanations and tips throughout the app</p>
          </div>
          <Toggle on={settings.beginnerMode} onClick={() => setSettings({ ...settings, beginnerMode: !settings.beginnerMode })} />
        </div>
      </div>

      <div className="comb-card rounded-2xl p-5 mb-4">
        <h4 style={{ fontSize: 16, fontWeight: 500, color: '#451a03', marginBottom: 4 }}>About</h4>
        <p className="text-xs" style={{ color: '#78350f' }}>Hive v0.4.0 · Built for Kim</p>
        <p className="text-xs mt-2" style={{ color: '#a16207' }}>Updates arrive automatically when you open the app on Wi-Fi.</p>
      </div>

      <div className="comb-card rounded-2xl p-5">
        <h4 style={{ fontSize: 16, fontWeight: 500, color: '#451a03', marginBottom: 4 }}>Send Feedback</h4>
        <p className="text-xs" style={{ color: '#78350f' }}>Tap the message icon at the top of any screen to share thoughts or report a problem.</p>
      </div>
    </div>
  );
}

function Toggle({ on, onClick }) {
  return (
    <button onClick={onClick} className="w-12 h-7 rounded-full relative transition-colors"
      style={{ background: on ? '#d97706' : 'rgba(180, 83, 9, 0.2)' }}>
      <div className="absolute top-1 w-5 h-5 rounded-full bg-white transition-all" style={{ left: on ? 24 : 4 }} />
    </button>
  );
}

/* ---------------- Feedback Modal ---------------- */
function FeedbackModal({ currentScreen, onClose, onSubmit }) {
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!message.trim()) return;
    onSubmit(message.trim());
    setSubmitted(true);
    setTimeout(onClose, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4" style={{ background: 'rgba(69, 26, 3, 0.5)', backdropFilter: 'blur(4px)' }} onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl p-6" style={{ background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)' }} onClick={(e) => e.stopPropagation()}>
        {submitted ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: '#d97706' }}>
              <Send size={28} color="#fffbeb" />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 500, color: '#451a03' }}>Thank you!</h3>
            <p className="text-sm mt-1" style={{ color: '#78350f' }}>Your feedback is saved.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle size={20} color="#d97706" />
              <h3 style={{ fontSize: 20, fontWeight: 500, color: '#451a03' }}>Share feedback</h3>
            </div>
            <p className="text-sm mb-4" style={{ color: '#78350f' }}>
              What's working, what's confusing, what's missing? Anything.
            </p>
            <textarea
              value={message} onChange={(e) => setMessage(e.target.value)} autoFocus
              placeholder="Type your feedback..." rows={5}
              className="w-full bg-white outline-none border rounded-xl p-3 text-sm"
              style={{ borderColor: 'rgba(180, 83, 9, 0.2)', color: '#451a03' }}
            />
            <p className="mono text-[10px] mt-2" style={{ color: '#a16207' }}>
              Screen: {currentScreen} · Will be saved on this device
            </p>
            <div className="flex gap-2 mt-4">
              <button onClick={onClose} className="flex-1 rounded-2xl py-3 mono text-xs uppercase tracking-widest" style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#92400e' }}>
                Cancel
              </button>
              <button onClick={handleSubmit} className="honey-button flex-1 rounded-2xl py-3 mono text-xs uppercase tracking-widest" style={{ color: '#fffbeb' }}>
                Send
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- Admin Panel (tap logo 5x) ---------------- */
function AdminPanel({ feedback, hives, visits, onClearFeedback }) {
  const exportData = () => {
    const data = { feedback, hives, visits, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hive-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-6 pb-32">
      <div className="flex items-center gap-2 mb-1">
        <Shield size={20} color="#92400e" />
        <h2 style={{ fontSize: 28, fontWeight: 400, color: '#451a03', letterSpacing: '-0.02em' }}>Admin</h2>
      </div>
      <p className="text-sm mb-6" style={{ color: '#78350f' }}>Hidden screen — feedback log and data export.</p>

      <div className="grid grid-cols-3 gap-2 mb-6">
        <div className="comb-card rounded-2xl p-3 text-center">
          <div style={{ fontSize: 24, fontWeight: 600, color: '#451a03' }}>{hives.length}</div>
          <div className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>Hives</div>
        </div>
        <div className="comb-card rounded-2xl p-3 text-center">
          <div style={{ fontSize: 24, fontWeight: 600, color: '#451a03' }}>{visits.length}</div>
          <div className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>Visits</div>
        </div>
        <div className="comb-card rounded-2xl p-3 text-center">
          <div style={{ fontSize: 24, fontWeight: 600, color: '#451a03' }}>{feedback.length}</div>
          <div className="mono text-[10px] uppercase tracking-wider" style={{ color: '#92400e' }}>Feedback</div>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={exportData} className="flex-1 comb-card rounded-2xl py-3 flex items-center justify-center gap-2">
          <Download size={16} color="#92400e" />
          <span className="mono text-xs uppercase tracking-wider" style={{ color: '#92400e' }}>Export All</span>
        </button>
        {feedback.length > 0 && (
          <button onClick={() => { if (confirm('Clear all feedback?')) onClearFeedback(); }}
            className="comb-card rounded-2xl py-3 px-4 flex items-center justify-center gap-2">
            <Trash2 size={16} color="#dc2626" />
          </button>
        )}
      </div>

      <h3 className="mono text-xs uppercase tracking-widest mb-3" style={{ color: '#92400e' }}>Feedback Log</h3>
      {feedback.length === 0 ? (
        <div className="comb-card rounded-2xl p-6 text-center text-sm" style={{ color: '#78350f' }}>
          No feedback yet.
        </div>
      ) : (
        <div className="space-y-3">
          {[...feedback].reverse().map((fb) => (
            <div key={fb.id} className="comb-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ background: 'rgba(217, 119, 6, 0.15)', color: '#92400e' }}>
                  {fb.screen}
                </span>
                <span className="mono text-[10px]" style={{ color: '#a16207' }}>
                  {new Date(fb.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-sm" style={{ color: '#451a03' }}>{fb.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- Helpers ---------------- */
function relativeTime(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500&display=swap');
      .mono { font-family: 'JetBrains Mono', monospace; }
      .hex-pattern {
        background-image:
          radial-gradient(circle at 20px 20px, rgba(180, 83, 9, 0.06) 2px, transparent 2px),
          radial-gradient(circle at 60px 60px, rgba(180, 83, 9, 0.04) 2px, transparent 2px);
        background-size: 80px 80px;
      }
      .comb-card {
        background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
        border: 1px solid rgba(180, 83, 9, 0.15);
        box-shadow: 0 4px 20px rgba(180, 83, 9, 0.08), inset 0 1px 0 rgba(255,255,255,0.6);
      }
      .honey-button {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        box-shadow: 0 4px 12px rgba(217, 119, 6, 0.35), inset 0 1px 0 rgba(255,255,255,0.3);
      }
      .honey-button:active { transform: translateY(1px); }
      @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
      .float-anim { animation: float 3s ease-in-out infinite; }
      .health-ring { background: conic-gradient(#d97706 var(--p), rgba(180, 83, 9, 0.15) 0); }
    `}</style>
  );
}
