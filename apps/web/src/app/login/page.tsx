'use client';

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import {
  ArchitecturalBlueprintOverlay,
  CircleRevealButton,
  FannedStudioCards,
  FlutedGlassSunlight,
} from '@/components/architectural-login-art';
import { BrandMark } from '@/components/brand-mark';
import { Alert, Button, Field, Input, Select, Spinner } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { LoginResponse } from '@/lib/types';

type Step =
  | { kind: 'credentials' }
  | { kind: 'company'; companies: { id: string; name: string }[] }
  | { kind: 'mfa_verify'; mfaToken: string }
  | { kind: 'mfa_setup'; mfaToken: string; otpauthUrl?: string; secret?: string };

const EASE = [0.22, 1, 0.36, 1] as const;

function LoginForm() {
  const { status, startSession } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState<Step>({ kind: 'credentials' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === 'authenticated') router.replace('/');
  }, [status, router]);

  async function handleLoginResult(res: LoginResponse) {
    switch (res.status) {
      case 'ok':
        await startSession(res.accessToken);
        router.replace('/');
        return;
      case 'company_selection_required':
        setStep({ kind: 'company', companies: res.companies });
        return;
      case 'mfa_required':
        setStep({ kind: 'mfa_verify', mfaToken: res.mfaToken });
        return;
      case 'mfa_setup_required': {
        setStep({ kind: 'mfa_setup', mfaToken: res.mfaToken });
        const setup = await api.post<{ otpauthUrl: string; secret: string }>('/auth/mfa/setup', { mfaToken: res.mfaToken });
        setStep({ kind: 'mfa_setup', mfaToken: res.mfaToken, ...setup });
        return;
      }
    }
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const submitCredentials = (e: FormEvent, companyId?: string) => {
    e.preventDefault();
    void run(async () => {
      const res = await api.post<LoginResponse>('/auth/login', { email, password, ...(companyId ? { companyId } : {}) });
      await handleLoginResult(res);
    });
  };

  const submitCode = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step.kind !== 'mfa_verify' && step.kind !== 'mfa_setup') return;
    const code = String(new FormData(e.currentTarget).get('code') ?? '').replace(/\s/g, '');
    const path = step.kind === 'mfa_setup' ? '/auth/mfa/enable' : '/auth/mfa/verify';
    void run(async () => {
      const res = await api.post<{ accessToken: string }>(path, { mfaToken: step.mfaToken, code });
      await startSession(res.accessToken);
      router.replace('/');
    });
  };

  const backToStart = () => {
    setStep({ kind: 'credentials' });
    setError(null);
  };

  const headingByStep: Record<Step['kind'], { title: string; subtitle?: string }> = {
    credentials: { title: 'Masuk ke TeduhHR' },
    company: { title: 'Pilih perusahaan', subtitle: 'Akun Anda memiliki akses ke lebih dari satu entitas.' },
    mfa_setup: { title: 'Aktifkan verifikasi 2 langkah', subtitle: 'Wajib untuk peran dengan akses data sensitif.' },
    mfa_verify: { title: 'Verifikasi dua langkah', subtitle: 'Masukkan kode 6 digit dari aplikasi authenticator Anda.' },
  };

  const heading = headingByStep[step.kind];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="relative w-full max-w-[420px]"
    >
      {/* Mobile brand header */}
      <div className="mb-6 flex items-center gap-2.5 lg:hidden">
        <BrandMark />
        <div>
          <p className="text-sm font-semibold leading-tight text-ink">TeduhHR</p>
          <p className="text-[11px] leading-tight text-ink-muted">PT Ruang Teduh Karya</p>
        </div>
      </div>

      {/* Swiss-style elevated login card */}
      <div className="rounded-2xl border border-line bg-surface/95 p-7 shadow-[0_24px_60px_-24px_rgba(24,23,21,0.18)] backdrop-blur-md sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-line pb-5">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-brand-700">
              Portal Karyawan
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{heading.title}</h1>
            {heading.subtitle && <p className="mt-1 text-sm text-ink-muted">{heading.subtitle}</p>}
          </div>
          <div className="hidden lg:block">
            <BrandMark />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {params.get('expired') && step.kind === 'credentials' && (
            <motion.div
              key="expired-alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5"
            >
              <Alert tone="amber">Sesi Anda berakhir. Silakan masuk kembali.</Alert>
            </motion.div>
          )}
          {error && (
            <motion.div
              key="error-alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mb-5"
            >
              <Alert>{error}</Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {step.kind === 'credentials' && (
            <motion.form
              key="step-credentials"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.22, ease: EASE }}
              onSubmit={(e) => submitCredentials(e)}
              className="space-y-4"
            >
              <Field label="Email">
                {(id) => (
                  <Input
                    id={id}
                    type="email"
                    autoComplete="username"
                    placeholder="nama@ruangteduh.test"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10"
                  />
                )}
              </Field>
              <Field label="Password">
                {(id) => (
                  <div className="relative">
                    <Input
                      id={id}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1.5 text-ink-subtle transition-colors hover:bg-rail hover:text-ink"
                    >
                      {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                    </button>
                  </div>
                )}
              </Field>
              <div className="pt-2">
                <CircleRevealButton label="Masuk" loading={busy} />
              </div>
            </motion.form>
          )}

          {step.kind === 'company' && (
            <motion.form
              key="step-company"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22, ease: EASE }}
              onSubmit={(e) => submitCredentials(e, String(new FormData(e.currentTarget).get('companyId')))}
              className="space-y-4"
            >
              <Field label="Perusahaan">
                {(id) => (
                  <Select id={id} name="companyId" required>
                    {step.companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <div className="space-y-2 pt-1">
                <CircleRevealButton label="Lanjut" loading={busy} />
                <Button variant="ghost" className="w-full" onClick={backToStart}>
                  Kembali
                </Button>
              </div>
            </motion.form>
          )}

          {step.kind === 'mfa_setup' && (
            <motion.form
              key="step-mfa-setup"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22, ease: EASE }}
              onSubmit={submitCode}
              className="space-y-4"
            >
              <div className="flex items-start gap-2.5 rounded-md border border-line bg-canvas/70 p-3.5 text-xs leading-relaxed text-ink-muted">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                <p>
                  Pindai kode QR menggunakan Google Authenticator, Microsoft Authenticator, atau 1Password, lalu masukkan kode 6 digitnya.
                </p>
              </div>
              {step.otpauthUrl ? (
                <>
                  <div className="flex justify-center rounded-lg border border-line bg-white p-4">
                    <QRCode value={step.otpauthUrl} size={172} />
                  </div>
                  <details className="text-xs text-ink-muted">
                    <summary className="cursor-pointer hover:text-ink">Tidak bisa memindai? Masukkan kode manual</summary>
                    <code className="mt-2 block break-all rounded-md border border-line bg-canvas p-2.5 font-mono text-ink">
                      {step.secret}
                    </code>
                  </details>
                </>
              ) : (
                <Spinner label="Menyiapkan kode QR…" />
              )}
              <CodeField />
              <div className="space-y-2 pt-1">
                <CircleRevealButton label="Aktifkan & masuk" loading={busy} disabled={!step.otpauthUrl} />
                <Button variant="ghost" className="w-full" onClick={backToStart}>
                  Batal
                </Button>
              </div>
            </motion.form>
          )}

          {step.kind === 'mfa_verify' && (
            <motion.form
              key="step-mfa-verify"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22, ease: EASE }}
              onSubmit={submitCode}
              className="space-y-4"
            >
              <CodeField />
              <div className="space-y-2 pt-1">
                <CircleRevealButton label="Verifikasi" loading={busy} />
                <Button variant="ghost" className="w-full" onClick={backToStart}>
                  Batal
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function CodeField() {
  return (
    <Field label="Kode verifikasi (6 digit)">
      {(id) => (
        <Input
          id={id}
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          placeholder="000000"
          required
          autoFocus
          className="h-11 text-center font-mono text-lg tracking-[0.4em]"
        />
      )}
    </Field>
  );
}

export default function LoginPage() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="grid min-h-screen lg:grid-cols-12">
        {/* Left Living Architectural Studio Panel */}
        <section className="relative hidden overflow-hidden bg-[#161412] lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
          {/* Studio photograph with gentle entrance zoom */}
          <motion.div
            initial={{ scale: 1.07, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.3, ease: EASE }}
            className="absolute inset-0"
          >
            <Image
              src="/images/studio-interior.png"
              alt="Interior studio PT Ruang Teduh Karya"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 0px"
              className="object-cover object-center opacity-75"
            />
          </motion.div>

          {/* Warm editorial scrim + Living Fluted-Glass Sunlight + Animated Blueprint SVG */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-[#141210]/70 via-[#141210]/35 to-[#141210]/95"
          />
          <FlutedGlassSunlight />
          <ArchitecturalBlueprintOverlay />

          {/* Top Bar: Brand + Live Compass Coordinate Pill */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="relative z-10 flex items-center justify-between gap-4 p-10 xl:p-12"
          >
            <div className="flex items-center gap-2.5">
              <BrandMark />
              <div>
                <p className="text-sm font-semibold leading-tight tracking-tight text-white">TeduhHR</p>
                <p className="text-[11px] leading-tight text-stone-200/85">PT Ruang Teduh Karya</p>
              </div>
            </div>
          </motion.div>

          {/* Bottom Editorial Headline + Interactive Fanned Studio Cards */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
            className="relative z-10 space-y-6 p-10 xl:p-12"
          >
            <div className="max-w-lg space-y-2.5">
              <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-white xl:text-[34px]">
                Catatan kepegawaian dan kompensasi dalam satu sistem yang tertib.
              </h2>
              <p className="text-sm text-stone-200/80">
                Studio Arsitektur & Design-Build
              </p>
            </div>

            <FannedStudioCards />
          </motion.div>
        </section>

        {/* Right Form Surface with subtle drifting warm ambient glow */}
        <section className="bg-architectural relative flex items-center justify-center overflow-hidden px-6 py-12 lg:col-span-6">
          <div
            aria-hidden
            className="animate-orb-float pointer-events-none absolute -right-24 top-1/4 size-96 rounded-full bg-brand-200/45 blur-3xl"
          />
          <div
            aria-hidden
            className="animate-orb-reverse pointer-events-none absolute -left-20 bottom-10 size-72 rounded-full bg-amber-200/30 blur-3xl"
          />
          <Suspense fallback={<Spinner />}>
            <LoginForm />
          </Suspense>
        </section>
      </main>
    </MotionConfig>
  );
}
