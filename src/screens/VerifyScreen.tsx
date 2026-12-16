import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, GraduationCap, Mail, ShieldCheck } from 'lucide-react';
import { TopBar } from '../components/TopBar';
import { COLLEGES, HOSTELS } from '../data/students';
import { useSwarmStore } from '../store/useSwarmStore';

const EDU_REGEX = /^[^\s@]+@[^\s@]+\.(edu|ac\.in|edu\.in)$/i;

export const VerifyScreen: React.FC = () => {
  const navigate = useNavigate();
  const { student, verifyStudent, showToast } = useSwarmStore();

  const [email, setEmail] = useState(student.email || '');
  const [name, setName] = useState(student.name || '');
  const [college, setCollege] = useState(student.college || COLLEGES[0]);
  const [hostel, setHostel] = useState(student.hostel || 'Hostel A');
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EDU_REGEX.test(email.trim())) {
      setError('Please enter a valid student email ending in .edu, .ac.in, or .edu.in');
      return;
    }
    setError('');
    setOtpSent(true);
    showToast('Demo OTP sent: enter 1234', 'info');
    window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    setError('');
    if (clean && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code !== '1234') {
      setError('Invalid OTP. Use demo code 1234.');
      return;
    }
    verifyStudent({ email: email.trim(), college, hostel, name });
    setVerifiedSuccess(true);
    showToast('Student ID verified!', 'success');
  };

  return (
    <div className="min-h-screen flex flex-col pb-8">
      <TopBar title="Student Verification" subtitle="Campus-only pricing protection" showBack />

      <div className="p-4 space-y-4 flex-1">
        {verifiedSuccess ? (
          <div
            className="rounded-2xl p-6 border text-center space-y-4"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-green-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white"
              style={{ backgroundColor: 'var(--color-green)' }}
            >
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <span
                className="inline-block text-xs font-extrabold px-3 py-1 rounded-full mb-2"
                style={{
                  backgroundColor: 'var(--color-green-soft)',
                  color: 'var(--color-green)',
                }}
              >
                Verified Student
              </span>
              <h2 className="text-xl font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                You are a verified student
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                {email} • {hostel}, {college}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/home')}
              className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white min-h-[48px]"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              Explore {hostel} Swarms
            </button>
          </div>
        ) : (
          <div
            className="rounded-2xl p-4 border space-y-4"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                }}
              >
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold font-display" style={{ color: 'var(--color-text)' }}>
                  Verify your campus email
                </h2>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Accepts any <code>.edu</code>, <code>.ac.in</code>, or <code>.edu.in</code> email.
                </p>
              </div>
            </div>

            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-3.5">
              <div>
                <label htmlFor="student-name" className="block text-xs font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                  Full Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Praveen N"
                  className="w-full px-3.5 py-3 rounded-xl border text-sm min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--color-surface-muted)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="college-email" className="block text-xs font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                  College Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                  <input
                    id="college-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="you@college.edu.in"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border text-sm min-h-[44px]"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: error ? 'var(--color-danger)' : 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label htmlFor="college-select" className="block text-xs font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                    College
                  </label>
                  <select
                    id="college-select"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border text-sm min-h-[44px]"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  >
                    {COLLEGES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="hostel-select" className="block text-xs font-bold mb-1" style={{ color: 'var(--color-text)' }}>
                    Hostel Drop Point
                  </label>
                  <select
                    id="hostel-select"
                    value={hostel}
                    onChange={(e) => setHostel(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border text-sm min-h-[44px]"
                    style={{
                      backgroundColor: 'var(--color-surface-muted)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  >
                    {HOSTELS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {otpSent && (
                <div
                  className="rounded-xl p-3.5 border space-y-2"
                  style={{
                    backgroundColor: 'var(--color-primary-soft)',
                    borderColor: 'var(--color-primary-border)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold" style={{ color: 'var(--color-text)' }}>
                      Enter 4-digit OTP
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpDigits(['1', '2', '3', '4'])}
                      className="text-[11px] font-extrabold underline"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      Auto-fill 1234
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpRefs.current[idx] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`OTP digit ${idx + 1}`}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        className="h-12 text-center text-lg font-extrabold rounded-xl border tabular-nums"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-bold" style={{ color: 'var(--color-danger)' }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl font-extrabold text-base text-white flex items-center justify-center gap-2 min-h-[48px] active:scale-[0.98] transition-transform"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                <ShieldCheck className="w-4 h-4" />
                {otpSent ? 'Verify & Continue' : 'Send OTP'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
