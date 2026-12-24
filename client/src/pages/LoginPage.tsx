import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  ArrowRight,
  AlertCircle,
  Users,
  Mail,
  Eye,
  EyeOff,
  HardHat,
  CheckCircle2,
  KeyRound,
  LucideIcon,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useLanguage } from '../context/LanguageContext';
import { CivicMeshBackground } from '../components/CivicMeshBackground';

interface LoginPageProps {
  onLoginSuccess: (user: any, token: string) => void;
}

type RoleOption = 'CITIZEN' | 'INSPECTOR' | 'CONTRACTOR' | 'ADMIN';

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const { language } = useLanguage();
  const isTA = language === 'TA';
  const navigate = useNavigate();

  const [role, setRole] = useState<RoleOption>('INSPECTOR');
  const [email, setEmail] = useState('inspector@makkalsaantru.gov.in');
  const [password, setPassword] = useState('inspector123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const roles: {
    id: RoleOption;
    label: string;
    desc: string;
    email: string;
    pass: string;
    color: string;
    icon: LucideIcon;
  }[] = [
    {
      id: 'CITIZEN',
      label: isTA ? 'பொதுமக்கள்' : 'Citizen',
      desc: isTA ? 'களச் சரிபார்ப்பு & புகாரளிப்பு' : 'Verify works & report issues',
      email: 'citizen@makkalsaantru.gov.in',
      pass: 'citizen123',
      color: '#0d9488',
      icon: Users,
    },
    {
      id: 'INSPECTOR',
      label: isTA ? 'கள ஆய்வாளர்' : 'Inspector',
      desc: isTA ? 'மூன்று ஆதார ஆய்வு & பாதை' : 'Evidence triage & field sign-off',
      email: 'inspector@makkalsaantru.gov.in',
      pass: 'inspector123',
      color: '#2563eb',
      icon: UserCheck,
    },
    {
      id: 'CONTRACTOR',
      label: isTA ? 'ஒப்பந்ததாரர்' : 'Contractor',
      desc: isTA ? 'பணி நிலைப் புகைப்படம்' : 'Upload stage progress proof',
      email: 'contractor@makkalsaantru.gov.in',
      pass: 'contractor123',
      color: '#ea580c',
      icon: HardHat,
    },
    {
      id: 'ADMIN',
      label: isTA ? 'நிர்வாகி' : 'Admin',
      desc: isTA ? 'நிர்வாகம் & தணிக்கை மையம்' : 'Audit & portal oversight',
      email: 'admin@makkalsaantru.gov.in',
      pass: 'admin123',
      color: '#d97706',
      icon: ShieldCheck,
    },
  ];

  const activeRole = roles.find((r) => r.id === role) || roles[1];

  const handleRoleSelect = (selected: RoleOption) => {
    const found = roles.find((r) => r.id === selected);
    if (!found) return;
    setRole(found.id);
    setEmail(found.email);
    setPassword(found.pass);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      onLoginSuccess(data.user, data.token);

      if (data.user.role === 'CITIZEN') navigate('/citizen');
      else if (data.user.role === 'CONTRACTOR') navigate('/contractor');
      else if (data.user.role === 'INSPECTOR') navigate('/authority');
      else if (data.user.role === 'ADMIN') navigate('/admin');
      else navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="main-content" style={{ minHeight: 'calc(100vh - 100px)', padding: '3rem 1rem 4rem' }}>
      <div className="container" style={{ maxWidth: '1040px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
            gap: '2rem',
            alignItems: 'stretch',
          }}
        >
          {/* Left Panel: Clean DPI Auth Info */}
          <div
            style={{
              background: '#050B1A',
              color: '#FFFFFF',
              borderRadius: '20px',
              padding: '2.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '2rem',
              border: '1px solid rgba(56, 189, 248, 0.2)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <CivicMeshBackground variant="compact" />
            <div style={{ position: 'relative', zIndex: 2 }}>
              <Logo size={42} theme="dark" />
              <h1 style={{ fontSize: '2.1rem', fontWeight: 900, lineHeight: 1.15, marginTop: '1.75rem', marginBottom: '0.85rem' }}>
                {isTA ? 'பாதுகாப்பான பங்கு-அடிப்படை உள்நுழைவு' : 'Role-Based Civic Workspace Access'}
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '0.94rem', lineHeight: 1.65 }}>
                {isTA
                  ? 'உங்கள் பயனர் பிரிவைத் தேர்ந்தெடுத்து உங்கள் பணியிடத்தில் பாதுகாப்பாக உள்நுழையவும்.'
                  : 'Select your role on the right to sign in to your dedicated public works workspace.'}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {[
                isTA ? 'பாதுகாப்பான அதிகாரப்பூர்வ உள்நுழைவு' : 'Protected role-based sign-in',
                isTA ? 'ஒவ்வொரு பணி நிலைக்கும் தனிப்பட்ட சரிபார்ப்பு' : 'Independent verification for every project stage',
                isTA ? 'முழுமையான தணிக்கைப் பதிவுகள்' : 'Complete accountability & activity logs',
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    fontSize: '0.84rem',
                    color: '#e2e8f0',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={15} color="#2dd4bf" style={{ flexShrink: 0 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Persona Picker + Form */}
          <div className="civic-card" style={{ padding: '2rem', borderRadius: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: `${activeRole.color}1a`,
                  color: activeRole.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <KeyRound size={20} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900 }}>
                  {isTA ? 'உங்கள் பணியிடத்தைத் தேர்ந்தெடுக்கவும்' : 'Choose Demo Persona'}
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {isTA ? 'ஒரு கிளிக்கில் சான்றுகள் தானாக நிரப்பப்படும்' : 'Click a role to autofill demo credentials'}
                </p>
              </div>
            </div>

            {/* 2x2 Role Selector Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '1.5rem' }}>
              {roles.map((r) => {
                const Icon = r.icon;
                const selected = r.id === role;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleSelect(r.id)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '14px',
                      textAlign: 'left',
                      border: selected ? `2px solid ${r.color}` : '1px solid var(--border-subtle)',
                      background: selected ? `${r.color}14` : 'var(--bg-card-secondary)',
                      color: 'var(--text-main)',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <span style={{ color: r.color, display: 'inline-flex' }}><Icon size={17} /></span>
                      {selected && <CheckCircle2 size={14} color={r.color} />}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{r.label}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{r.desc}</div>
                  </button>
                );
              })}
            </div>

            {error && (
              <div
                style={{
                  background: 'var(--color-red-light)',
                  border: '1px solid var(--color-red-border)',
                  color: 'var(--color-red)',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '10px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  marginBottom: '1.1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={17} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  {isTA ? 'அதிகாரப்பூர்வ மின்னஞ்சல்' : 'Official Email'}
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.72rem 0.9rem 0.72rem 2.5rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-card)',
                      color: 'var(--text-main)',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.4rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                  {isTA ? 'கடவுச்சொல்' : 'Password'}
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '0.72rem 2.6rem 0.72rem 2.5rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-card)',
                      color: 'var(--text-main)',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-subtle)',
                    }}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-100 btn-lg"
                style={{
                  background: activeRole.color,
                  boxShadow: `0 6px 20px ${activeRole.color}44`,
                }}
              >
                <span>
                  {loading
                    ? isTA ? 'சரிபார்க்கப்படுகிறது...' : 'Authenticating...'
                    : isTA ? `${activeRole.label} ஆக உள்நுழைக` : `Sign In as ${activeRole.label}`}
                </span>
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
