import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  ArrowRight,
  MapPin,
  Search,
  FileText,
  ShieldCheck,
  Navigation,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface AssistantMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  actions?: { label: string; to: string }[];
}

export const CivicAssistantWidget: React.FC = () => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [projectsCache, setProjectsCache] = useState<any[]>([]);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: isTA
        ? 'வணக்கம்! நான் மக்கள்சான்று உதவியாளர். பொதுப்பணிகளைத் தேட, புகார் எண் கண்காணிக்க அல்லது புதிய புகார் பதிவு செய்ய என்னிடம் கேளுங்கள்.'
        : 'Vanakkam! I am the MakkalSaantru Civic Helper. Ask me to find Tamil Nadu public works, track a case code, or guide you to report a civic issue.',
      actions: [
        { label: isTA ? 'புதிய புகார் பதிவு' : 'Report Civic Issue', to: '/citizen/report' },
        { label: isTA ? 'வெப்ப வரைபடம்' : 'Open Civic Map', to: '/authority/civic-map' },
        { label: isTA ? 'திறந்த லெட்ஜர்' : 'View Open Ledger', to: '/transparency' },
      ],
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (open && projectsCache.length === 0) {
      fetch('/api/projects')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const list = Array.isArray(data) ? data : data?.projects || [];
          setProjectsCache(list);
        })
        .catch(() => {});
    }
  }, [open, projectsCache.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const toggleVoiceInput = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: isTA
            ? 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. தயவுசெய்து தட்டச்சு செய்யவும்.'
            : 'Voice input is not supported in this browser. Please type your question below.',
        },
      ]);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = isTA ? 'ta-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput(transcript);
        handleSend(transcript);
      }
    };
    recognitionRef.current = rec;
    rec.start();
  };

  const buildReply = (query: string): AssistantMessage => {
    const q = query.toLowerCase();

    // 1. Direct tracking code lookup (e.g. MS-ROAD-001, MS-CIV-2026-...)
    const codeMatch = query.match(/MS-[A-Z0-9-]+/i);
    if (codeMatch) {
      const code = codeMatch[0].toUpperCase();
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: isTA
          ? `குறியீடு ${code}-க்கான நேரடி நிலை மற்றும் சரிபார்ப்பு சான்றுகளைக் காண கீழே சொடுக்கவும்.`
          : `I found tracking code ${code}. Open the live Case Tracker to view its timeline, photos, and official verification seal.`,
        actions: [{ label: `${isTA ? 'கண்காணி' : 'Track'} ${code}`, to: `/track?code=${encodeURIComponent(code)}` }],
      };
    }

    // 2. Reporting an issue
    if (q.includes('report') || q.includes('pothole') || q.includes('drain') || q.includes('water') || q.includes('garbage') || q.includes('புகார்')) {
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: isTA
          ? 'புதிய புகார் பதிவு செய்ய: புகைப்படம் எடுக்கவும், இடம் உறுதிப்படுத்தவும் — எங்கள் அமைப்பு தானாகவே சம்பந்தப்பட்ட துறைக்கு அனுப்பும்.'
          : 'You can report a civic issue in 60 seconds: snap a photo, confirm your GPS location, and MakkalSaantru automatically routes it to the right Tamil Nadu department.',
        actions: [
          { label: isTA ? 'இப்போது புகார் பதிவு செய்' : 'Start Civic Report', to: '/citizen/report' },
          { label: isTA ? 'எனது புகார்கள்' : 'My Civic Reports', to: '/citizen/reports' },
        ],
      };
    }

    // 3. Map / Hotspot queries
    if (q.includes('map') || q.includes('hotspot') || q.includes('heat') || q.includes('வரைபடம்')) {
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: isTA
          ? 'நகரப் புகார் வெப்ப வரைபடத்தில் தமிழ்நாடு வார்டு வாரியான புகார் செறிவு மற்றும் அவசர மண்டலங்களை நேரடியாகக் காணலாம்.'
          : 'The Civic Intelligence Map shows live Tamil Nadu works, 250m hotspot zones, and Dark/Street/Satellite views.',
        actions: [
          { label: isTA ? 'வெப்ப வரைபடம் திற' : 'Open Civic Map', to: '/authority/civic-map' },
          { label: isTA ? 'கள ஆய்வுப் பாதை' : 'Inspector Route Planner', to: '/authority/inspection-routes' },
        ],
      };
    }

    // 4. Budget / Ledger / District rankings
    if (q.includes('budget') || q.includes('spend') || q.includes('ledger') || q.includes('district') || q.includes('லெட்ஜர்') || q.includes('நிதி')) {
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: isTA
          ? 'திறந்த வெளிப்படை லெட்ஜரில் துறை வாரியான நிதி ஒதுக்கீடு, மாவட்ட செயல்திறன் தரவரிசை மற்றும் ஆவண உண்மைத்தன்மை சரிபார்ப்பைக் காணலாம்.'
          : 'Check the Open Ledger for sector-wise budget charts, the Tamil Nadu District Transparency Leaderboard, CSV exports, and document authenticity checks.',
        actions: [{ label: isTA ? 'திறந்த லெட்ஜர் காண்க' : 'Open Transparency Ledger', to: '/transparency' }],
      };
    }

    // 5. Search live projects by keyword / district
    const matchedProjects = projectsCache.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    );

    if (matchedProjects.length > 0) {
      const top = matchedProjects.slice(0, 3);
      return {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: isTA
          ? `"${query}" தொடர்பான ${matchedProjects.length} பொதுப்பணித் திட்டங்கள் கிடைத்துள்ளன:`
          : `Found ${matchedProjects.length} matching public works project(s) for "${query}":`,
        actions: top.map((p) => ({
          label: `${(p.title || 'Project').replace(/\s*\(DEMO\)\s*/gi, '')} (${p.reportedProgress}%)`,
          to: `/citizen/projects/${p.id}`,
        })),
      };
    }

    // 6. Default helpful guidance
    return {
      id: `a-${Date.now()}`,
      sender: 'assistant',
      text: isTA
        ? 'நீங்கள் "MS-ROAD-001 கண்காணி", "புகார் பதிவு", "வரைபடம்", அல்லது "சென்னை" எனக் கேட்டுப் பார்க்கலாம்.'
        : 'Try asking about a tracking code (e.g., "Track MS-ROAD-001"), a district (e.g., "Chennai" or "Thiruvallur"), reporting a pothole, or checking the district budget ledger.',
      actions: [
        { label: isTA ? 'பொதுப்பணிகள்' : 'Explore Public Works', to: '/citizen' },
        { label: isTA ? 'புகார் கண்காணி' : 'Track a Case', to: '/track' },
      ],
    };
  };

  const handleSend = (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text) return;
    const userMsg: AssistantMessage = { id: `u-${Date.now()}`, sender: 'user', text };
    const reply = buildReply(text);
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
  };

  const quickPrompts = isTA
    ? ['MS-ROAD-001 கண்காணி', 'புதிய புகார் பதிவு', 'மாவட்ட நிதி லெட்ஜர்']
    : ['Track MS-ROAD-001', 'How to report a pothole?', 'Show budget ledger'];

  return (
    <>
      {/* Floating Launch Pill */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open MakkalSaantru AI Helper"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 900,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.55rem',
            padding: '0.72rem 1.15rem',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #0B1224 0%, #172554 100%)',
            color: '#FBBF24',
            border: '1.5px solid rgba(251, 191, 36, 0.55)',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45), 0 0 22px rgba(251, 191, 36, 0.22)',
            fontWeight: 800,
            fontSize: '0.84rem',
            cursor: 'pointer',
          }}
        >
          <Sparkles size={16} />
          <span>{isTA ? 'AI உதவியாளர்' : 'AI Civic Helper'}</span>
        </button>
      )}

      {/* Drawer Panel */}
      {open && (
        <div
          className="glass-3d-card"
          style={{
            position: 'fixed',
            bottom: '22px',
            right: '22px',
            width: 'min(390px, calc(100vw - 28px))',
            height: 'min(540px, calc(100vh - 100px))',
            zIndex: 950,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            border: '1px solid rgba(251, 191, 36, 0.4)',
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.65)',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '0.95rem 1.1rem',
              background: 'linear-gradient(135deg, #060D1F 0%, #0F1E3D 100%)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  background: 'rgba(251, 191, 36, 0.16)',
                  border: '1px solid rgba(251, 191, 36, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FBBF24',
                }}
              >
                <Sparkles size={16} />
              </div>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {isTA ? 'மக்கள்சான்று AI உதவியாளர்' : 'MakkalSaantru AI Helper'}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#38BDF8', fontWeight: 600 }}>
                  {isTA ? 'தமிழ் & ஆங்கில குரல் ஆதரவு' : 'Tamil & English · Voice Ready'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Helper"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#CBD5E1',
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                }}
              >
                <div
                  style={{
                    padding: '0.7rem 0.9rem',
                    borderRadius: m.sender === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                    background:
                      m.sender === 'user'
                        ? 'linear-gradient(135deg, #F59E0B, #D97706)'
                        : 'var(--bg-surface)',
                    color: m.sender === 'user' ? '#030712' : 'var(--text-main)',
                    border: m.sender === 'user' ? 'none' : '1px solid var(--border-subtle)',
                    fontSize: '0.82rem',
                    fontWeight: m.sender === 'user' ? 700 : 500,
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>

                {m.actions && m.actions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.45rem' }}>
                    {m.actions.map((act) => (
                      <button
                        key={act.label + act.to}
                        type="button"
                        onClick={() => {
                          navigate(act.to);
                          setOpen(false);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.35rem 0.65rem',
                          borderRadius: '8px',
                          border: '1px solid rgba(56, 189, 248, 0.42)',
                          background: 'rgba(56, 189, 248, 0.14)',
                          color: 'var(--brand-primary)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <span>{act.label}</span>
                        <ArrowRight size={12} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Suggestion Chips */}
          <div style={{ padding: '0 0.85rem 0.5rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleSend(qp)}
                style={{
                  padding: '0.26rem 0.6rem',
                  borderRadius: '999px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-muted)',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            style={{
              padding: '0.7rem 0.85rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'var(--bg-card)',
            }}
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={isTA ? 'குரல் உள்ளீடு' : 'Voice Input'}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                border: listening ? '1.5px solid #EF4444' : '1px solid var(--border-subtle)',
                background: listening ? 'rgba(239, 68, 68, 0.18)' : 'var(--bg-surface)',
                color: listening ? '#EF4444' : '#38BDF8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {listening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isTA ? 'கேள்வி அல்லது புகார் எண்...' : 'Ask about works, districts, or codes...'}
              style={{
                flex: 1,
                padding: '0.5rem 0.75rem',
                borderRadius: '10px',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.82rem',
              }}
            />

            <button
              type="submit"
              aria-label="Send message"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #FBBF24, #D97706)',
                color: '#030712',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
