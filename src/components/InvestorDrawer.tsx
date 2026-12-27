import { FormEvent, useEffect, useState } from 'react';
import {
  CaseMode,
  ScaleTier,
  computeScenario,
  formatCurrencyCompact,
} from '../data/investorData';

interface InvestorDrawerProps {
  open: boolean;
  onClose: () => void;
  caseMode: CaseMode;
  scaleTier: ScaleTier;
}

interface FormErrors {
  name?: string;
  email?: string;
}

export function InvestorDrawer({
  open,
  onClose,
  caseMode,
  scaleTier,
}: InvestorDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [firm, setFirm] = useState('');
  const [interest, setInterest] = useState('Pre-Seed / Seed Round');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const scenario = computeScenario(caseMode, scaleTier);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = 'Please enter a valid work email address.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setFullName('');
    setEmail('');
    setFirm('');
    setNote('');
    setErrors({});
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Metric', 'Value', 'Notes'],
      ['Scenario Case', scenario.model.label, 'Illustrative investor model'],
      ['Active Members', String(scenario.members), 'Selected scale horizon'],
      ['Blended Monthly ARPU', `$${scenario.model.arpu}`, 'Subscription + cohorts'],
      ['Projected ARR', formatCurrencyCompact(scenario.arr), 'Annualized recurring revenue'],
      ['Gross Margin Target', `${scenario.model.grossMarginPct}%`, 'Blended target'],
      ['Monthly Churn Target', `${scenario.model.monthlyChurnPct}%`, 'Cohort-assisted model'],
      ['Estimated LTV', `$${Math.round(scenario.ltv)}`, 'Gross margin adjusted'],
      ['Target CAC', `$${scenario.model.cac}`, 'Blended paid + organic'],
      ['LTV to CAC Ratio', `${scenario.ltvToCac.toFixed(1)}x`, 'Unit economics target'],
      ['Payback Period', `${scenario.paybackMonths.toFixed(1)} months`, 'Gross profit payback'],
      ['Seed Round Target', '$1.2M', '18-month operating runway'],
    ];

    const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `fit-by-biras-model-${caseMode}-${scaleTier}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div
        className="drawer-backdrop"
        hidden={!open}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="investor-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="investor-drawer-title"
        hidden={!open}
      >
        <div className="drawer-header">
          <h2 id="investor-drawer-title" className="drawer-title">
            Investor Deck & Call
          </h2>
          <button
            type="button"
            className="close-btn"
            aria-label="Close investor drawer"
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {submitted ? (
            <div className="confirmation-box">
              <h3 className="confirmation-title">Request Logged</h3>
              <p className="confirmation-text">
                Thank you, {fullName}. Your request for the Fit by Biras investor
                deck ({interest}) has been recorded for {email}. Our founding team
                will follow up with data room access and founder call times.
              </p>
              <p className="confirmation-text">
                Attached scenario: {scenario.model.label} ·{' '}
                {scenario.members.toLocaleString()} members ·{' '}
                {formatCurrencyCompact(scenario.arr)} illustrative ARR.
              </p>
              <div className="round-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  onClick={handleDownloadCsv}
                >
                  Download Model CSV
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-full"
                  onClick={() => {
                    handleReset();
                    onClose();
                  }}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="drawer-intro">
                Request the full pitch deck, financial workbook, and a direct
                25-minute walkthrough with the Fit by Biras founding team.
              </p>

              <div className="drawer-context-note">
                Selected projection: <strong>{scenario.model.label}</strong> ·{' '}
                <span className="tabular-nums">
                  {scenario.members.toLocaleString()} members
                </span>{' '}
                ·{' '}
                <span className="tabular-nums">
                  {formatCurrencyCompact(scenario.arr)} ARR
                </span>
              </div>

              <form className="form-stack" onSubmit={handleSubmit} noValidate>
                <div className="field-group">
                  <label htmlFor="inv-name" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="inv-name"
                    type="text"
                    className="field-input"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Jordan Patel"
                    autoComplete="name"
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="field-group">
                  <label htmlFor="inv-email" className="field-label">
                    Work Email
                  </label>
                  <input
                    id="inv-email"
                    type="email"
                    className="field-input"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="jordan@fundname.com"
                    autoComplete="email"
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>

                <div className="field-group">
                  <label htmlFor="inv-firm" className="field-label">
                    Fund or Organization
                  </label>
                  <input
                    id="inv-firm"
                    type="text"
                    className="field-input"
                    value={firm}
                    onChange={(e) => setFirm(e.target.value)}
                    placeholder="Optional"
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="inv-interest" className="field-label">
                    Participation Focus
                  </label>
                  <select
                    id="inv-interest"
                    className="field-select"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                  >
                    <option value="Pre-Seed / Seed Round">Pre-Seed / Seed Round</option>
                    <option value="Angel Syndicate">Angel Syndicate</option>
                    <option value="Strategic Brand Partner">Strategic Brand Partner</option>
                    <option value="Advisory Inquiry">Advisory Inquiry</option>
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="inv-note" className="field-label">
                    Message
                  </label>
                  <textarea
                    id="inv-note"
                    rows={3}
                    className="field-textarea"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Typical check size, thesis focus, or questions"
                  />
                </div>

                <button type="submit" className="btn btn-accent btn-full">
                  Request Deck & Call
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-full"
                  onClick={handleDownloadCsv}
                >
                  Download Model CSV
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
