import {Eye, EyeOff, Lock} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {hashAccessCode, persistGateUnlock} from '../utils/accessGate';

interface AccessGateProps {
  expectedHash: string;
  onUnlocked: () => void;
}

const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;

export const AccessGate: React.FC<AccessGateProps> = ({expectedHash, onUnlocked}) => {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || isChecking) return;

    const trimmed = code.trim();
    if (!trimmed) {
      setError('Введи код доступу.');
      return;
    }

    setIsChecking(true);
    setError(null);

    try {
      const digest = await hashAccessCode(trimmed);
      if (digest === expectedHash) {
        persistGateUnlock(expectedHash, rememberDevice);
        setCode('');
        onUnlocked();
        return;
      }

      const nextAttempts = failedAttempts + 1;
      if (nextAttempts >= MAX_ATTEMPTS) {
        setFailedAttempts(0);
        setCooldownLeft(COOLDOWN_SECONDS);
        setError(`Забагато невдалих спроб. Спробуй знову через ${COOLDOWN_SECONDS} с.`);
      } else {
        setFailedAttempts(nextAttempts);
        const remaining = MAX_ATTEMPTS - nextAttempts;
        setError(`Невірний код доступу. Залишилось спроб: ${remaining}.`);
      }
      setCode('');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8F5] px-4 py-10 text-[#18251E]">
      <div className="w-full max-w-sm rounded-2xl border border-[#E1E6DC] bg-white p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF1EC] text-[#24573E]">
            <Lock className="h-5 w-5" strokeWidth={1.9} />
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#18251E]">
            Квітник
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5B6B61]">
            Введи код доступу, щоб відкрити свій графік догляду за рослинами.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="access-code-input" className="block text-xs font-semibold text-[#3E4E45]">
              Код доступу або пароль
            </label>
            <div className="relative mt-1.5">
              <input
                id="access-code-input"
                type={showCode ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus
                disabled={cooldownLeft > 0 || isChecking}
                value={code}
                onChange={(e) => {
                  setError(null);
                  setCode(e.target.value);
                }}
                placeholder="Введи пароль"
                className="min-h-[44px] w-full rounded-xl border border-[#D4DBD0] bg-white py-2.5 pr-12 pl-3.5 text-sm text-[#18251E] placeholder:text-[#8C9991] focus:border-[#24573E] focus:outline-none disabled:bg-[#F7F8F5] disabled:text-[#8C9991]"
              />
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                aria-label={showCode ? 'Приховати пароль' : 'Показати пароль'}
                className="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#5B6B61] hover:bg-[#EEF1EB] hover:text-[#18251E]"
              >
                {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 select-none">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="h-4 w-4 rounded border-[#C2CCC0] accent-[#24573E]"
            />
            <span className="text-xs text-[#3E4E45]">Запам’ятати цей пристрій</span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#ECCAC6] bg-[#FDF5F4] px-3.5 py-2.5 text-xs leading-relaxed text-[#8F291E]"
            >
              {cooldownLeft > 0 ? (
                <span>
                  Забагато невдалих спроб. Повтор через{' '}
                  <span className="font-mono font-semibold tabular-nums">{cooldownLeft} с</span>.
                </span>
              ) : (
                error
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={cooldownLeft > 0 || isChecking}
            className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#24573E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1C4430] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {cooldownLeft > 0
              ? `Зачекай ${cooldownLeft} с`
              : isChecking
                ? 'Перевірка...'
                : 'Увійти'}
          </button>
        </form>
      </div>
    </div>
  );
};
