import React, { useState } from 'react';
import {
  Smartphone,
  CheckCircle2,
  X,
  Share,
  Copy,
  Check,
  Users,
  Loader2,
  UploadCloud,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getApiUrl } from '../utils/apiUrl';
import { ScallopedBadge } from './ExpressiveShapes';

interface PWAInstallControlProps {
  memberName: string;
  onChangeMemberName: (name: string) => void;
}

export const PWAInstallControl: React.FC<PWAInstallControlProps> = ({
  memberName,
  onChangeMemberName,
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Direct GitHub Push State
  const [repoInput, setRepoInput] = useState(() => localStorage.getItem('vn_gh_repo') || '');
  const [githubToken, setGithubToken] = useState('');
  const [isPushing, setIsPushing] = useState(false);
  const [pushResult, setPushResult] = useState<{
    ok?: boolean;
    message?: string;
    actionsUrl?: string;
  } | null>(null);

  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyOrShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Hem — Familjeapp (iOS & Android)',
          text: 'Öppna och lägg till vår gemensamma Hem-app på hemskärmen!',
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  const handleDirectGitHubPush = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoInput.trim() || !githubToken.trim()) return;
    setIsPushing(true);
    setPushResult(null);
    localStorage.setItem('vn_gh_repo', repoInput.trim());

    try {
      const res = await fetch(getApiUrl('/api/github/push'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repoInput: repoInput.trim(),
          githubToken: githubToken.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPushResult({
          ok: false,
          message: data.error || 'Kunde inte skicka filer till GitHub.',
        });
      } else {
        setPushResult({
          ok: true,
          message: `Alla ${data.filesCount} filer (och ${
            data.workflowIncluded ? 'Android .aab-workflow' : 'projektfiler'
          }) har nu pushats till branchen "${data.branch}"!`,
          actionsUrl: data.actionsUrl,
        });
      }
    } catch (err: any) {
      setPushResult({
        ok: false,
        message: err?.message || 'Nätverksfel vid GitHub-uppladdning.',
      });
    } finally {
      setIsPushing(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="m3-topbar-pill min-h-[46px] rounded-full px-4 py-2 text-xs font-bold flex items-center gap-3 whitespace-nowrap shrink-0"
        title="Intern testning för Android & iOS samt familjesynk"
      >
        <span>Intern testning: iOS & Android ({memberName})</span>
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--m3-cta-tonal-bg)',
            color: 'var(--m3-cta-tonal-text)',
          }}
        >
          <Smartphone className="h-4 w-4" />
        </span>
      </button>

      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="m3-modal-panel w-full max-w-lg max-h-[88vh] flex flex-col rounded-[28px] overflow-hidden"
          >
            {/* Sticky Header */}
            <div
              className="flex items-center justify-between px-6 py-4 border-b shrink-0"
              style={{ borderColor: 'var(--m3-card-border)' }}
            >
              <div className="flex items-center gap-3">
                <ScallopedBadge color="var(--m3-scallop-calendar)" size={44}>
                  <Users className="h-5 w-5 text-white" />
                </ScallopedBadge>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[var(--m3-text)]">
                    Intern testning: Android & iOS
                  </h3>
                  <p className="text-xs text-[var(--m3-text-muted)]">
                    Realtidssynk, GitHub-uppladdning & .aab-generering
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="m3-pill-secondary flex h-10 w-10 items-center justify-center rounded-full"
                aria-label="Stäng"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-sm text-[var(--m3-text)]">
              {/* Ready-to-Download Signed Android .aab Card */}
              <div className="m3-hero-surface rounded-[24px] text-white p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-extrabold text-white">
                    Signerade .aab-filer för Google Play Console
                  </span>
                  <span className="m3-hero-weather-glass rounded-full px-2.5 py-0.5 text-[10px] font-mono">
                    Telefon + Wear OS
                  </span>
                </div>
                <p className="text-xs text-white/90 leading-relaxed">
                  Välj <strong>Telefon/Surfplatta (.aab)</strong> för vanliga spåret i Google Play Console (utan <code>android.hardware.type.watch</code>), eller <strong>Wear OS Klocka (.aab)</strong> för klockspåret (med <code>required=&quot;true&quot;</code>):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <a
                    href="https://filipcarlberg91.github.io/hem-app/Hem-Google-Play-Signed.aab"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] rounded-full bg-white px-4 py-2 text-xs font-bold text-[var(--m3-primary-hover)] hover:bg-white/90 flex items-center justify-center gap-2 text-center shadow-sm transition-all"
                  >
                    Ladda ner .aab (Telefon)
                  </a>
                  <a
                    href="https://filipcarlberg91.github.io/hem-app/Hem-WearOS-Google-Play-Signed.aab"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="m3-hero-weather-glass min-h-[42px] rounded-full px-4 py-2 text-xs font-bold text-white hover:bg-white/20 flex items-center justify-center gap-2 text-center transition-all"
                  >
                    Ladda ner .aab (Wear OS)
                  </a>
                </div>
                <a
                  href="/play-store/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="m3-hero-weather-glass w-full min-h-[40px] rounded-full px-4 py-2 text-xs font-bold text-white hover:bg-white/20 flex items-center justify-center gap-2 text-center transition-all"
                >
                  Öppna & ladda ner Play Console-bilder (Wear OS, Mobil & Surfplatta) →
                </a>
              </div>

              {/* Direct GitHub Push Card */}
              <form
                onSubmit={handleDirectGitHubPush}
                className="m3-tactile-card rounded-[24px] p-4.5 space-y-3"
              >
                <div className="flex items-center gap-2 font-display text-xs font-extrabold text-[var(--m3-text)]">
                  <UploadCloud className="h-4 w-4 text-[var(--m3-primary)]" />
                  <span>Tvinga uppladdning av alla nya filer direkt till GitHub</span>
                </div>
                <p className="text-xs text-[var(--m3-text-muted)]">
                  Om AI Studios inbyggda GitHub-knapp inte skickar upp de senaste ändringarna kan du skicka upp hela koden (inklusive automatisk <code>.aab</code>-byggare) direkt härifrån:
                </p>
                <input
                  type="text"
                  value={repoInput}
                  onChange={(e) => setRepoInput(e.target.value)}
                  placeholder="Ditt GitHub-repo, t.ex. filipcarlberg/hem"
                  className="m3-input w-full min-h-[42px] rounded-2xl px-3.5 py-2 text-xs font-semibold"
                />
                <input
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="GitHub Personal Access Token (ghp_...)"
                  className="m3-input w-full min-h-[42px] rounded-2xl px-3.5 py-2 text-xs font-semibold"
                />
                <p className="text-[11px] text-[var(--m3-text-muted)]">
                  Skapa en token på{' '}
                  <a
                    href="https://github.com/settings/tokens/new?scopes=repo,workflow&description=HemApp"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold text-[var(--m3-primary)]"
                  >
                    github.com/settings/tokens/new
                  </a>{' '}
                  (med <strong>repo</strong> och <strong>workflow</strong> ikryssade).
                </p>
                <button
                  type="submit"
                  disabled={isPushing || !repoInput.trim() || !githubToken.trim()}
                  className="m3-pill-primary w-full min-h-[44px] rounded-full px-4 py-2 text-xs font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isPushing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Laddar upp alla filer till GitHub...
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-4 w-4" />
                      Skicka upp alla nya filer + bygg .aab på GitHub
                    </>
                  )}
                </button>

                {pushResult && (
                  <div
                    className={`rounded-2xl p-3.5 text-xs font-semibold border ${
                      pushResult.ok
                        ? 'bg-[#D8F3E3] border-[#B6E2C8] text-[#0F291E]'
                        : 'bg-[#FADAD8] border-[#E8B2AE] text-[#9E2A2B]'
                    }`}
                  >
                    <div>{pushResult.message}</div>
                    {pushResult.actionsUrl && (
                      <a
                        href={pushResult.actionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block underline font-bold"
                      >
                        Öppna GitHub Actions för att ladda ner din .aab-fil →
                      </a>
                    )}
                  </div>
                )}
              </form>

              {/* Active Device / Member Profile Selector */}
              <div className="m3-tactile-card rounded-[24px] p-4.5 space-y-2.5">
                <div className="font-display text-xs font-extrabold text-[var(--m3-text)]">
                  Vem använder denna telefon/enhet?
                </div>
                <p className="text-xs text-[var(--m3-text-muted)]">
                  Alla ändringar i kalender, inköpslista, uppgifter, anteckningar, recept och budget synkas automatiskt mellan era enheter och skickar notis till den andra.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onChangeMemberName('Filip')}
                    className={`min-h-[42px] rounded-full text-xs font-bold transition-all ${
                      memberName === 'Filip' ? 'm3-pill-primary' : 'm3-pill-secondary'
                    }`}
                  >
                    Filip (Android)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMemberName('Min fru')}
                    className={`min-h-[42px] rounded-full text-xs font-bold transition-all ${
                      memberName === 'Min fru' ? 'm3-pill-primary' : 'm3-pill-secondary'
                    }`}
                  >
                    Min fru (iOS)
                  </button>
                </div>
                <input
                  type="text"
                  value={memberName}
                  onChange={(e) => onChangeMemberName(e.target.value)}
                  placeholder="Eller skriv valfritt namn..."
                  className="m3-input w-full min-h-[42px] rounded-2xl px-3.5 py-2 text-xs font-semibold"
                />
              </div>

              {/* Share Link */}
              <div className="m3-tactile-card rounded-[24px] p-4.5 space-y-2.5">
                <div className="font-display text-xs font-extrabold text-[var(--m3-text)]">
                  Dela appen för intern testning
                </div>
                <p className="text-xs text-[var(--m3-text-muted)]">
                  Skicka länken till din fru så att hon kan öppna den i Safari på sin iPhone.
                </p>
                <button
                  type="button"
                  onClick={handleCopyOrShare}
                  className="m3-pill-primary w-full min-h-[44px] rounded-full px-4 py-2 text-xs font-bold flex items-center justify-center gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Länk kopierad!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Dela / Kopiera testlänk
                    </>
                  )}
                </button>
              </div>

              {/* iOS Instructions */}
              <div className="m3-tactile-card rounded-[24px] p-4.5">
                <div className="flex items-center gap-2 font-display text-xs font-extrabold text-[var(--m3-text)]">
                  <Share className="h-4 w-4 text-[var(--m3-primary)]" />
                  För din fru på iPhone (iOS)
                </div>
                <ol className="mt-2 space-y-1 text-xs leading-relaxed text-[var(--m3-text-muted)] list-decimal pl-4">
                  <li>Öppna länken i <strong>Safari</strong> på iPhone.</li>
                  <li>Tryck på <strong>Dela-knappen</strong> längst ner i Safari.</li>
                  <li>Välj <strong>Lägg till på hemskärmen</strong>.</li>
                  <li>
                    Öppna appen <strong>Hem</strong> från hemskärmen och välj <em>Min fru (iOS)</em> ovan – då körs den i fullskärm med iOS safe-area-stöd och webbläsarnotiser (iOS 16.4+).
                  </li>
                </ol>
              </div>

              {/* Android Instructions */}
              <div className="m3-tactile-card rounded-[24px] p-4.5">
                <div className="flex items-center gap-2 font-display text-xs font-extrabold text-[var(--m3-text)]">
                  <CheckCircle2 className="h-4 w-4 text-[var(--m3-secondary)]" />
                  För dig på Android
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--m3-text-muted)]">
                  {isInstalled
                    ? 'Appen körs redan installerad i helskärmsläge på din enhet.'
                    : 'Klicka på knappen nedan eller välj "Installera app" i Chrome-menyn för att installera Hem på hemskärmen.'}
                </p>
                {isInstallable && !isInstalled && (
                  <button
                    onClick={install}
                    className="m3-pill-primary mt-3 min-h-[42px] rounded-full px-5 py-2 text-xs font-bold"
                  >
                    Installera på Android nu
                  </button>
                )}
              </div>
            </div>

            {/* Sticky Footer */}
            <div
              className="px-6 py-4 border-t flex justify-end shrink-0"
              style={{ borderColor: 'var(--m3-card-border)' }}
            >
              <button
                onClick={() => setShowModal(false)}
                className="m3-pill-primary min-h-[44px] rounded-full px-6 py-2 text-xs font-bold"
              >
                Klar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
