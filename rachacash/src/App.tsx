/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Check, Crown, Flame, Plus, Trash2, X } from 'lucide-react';
import { CloudSyncCard } from './components/CloudSyncCard';
import { CounterForm } from './components/CounterForm';
import { FiveYearProjection } from './components/FiveYearProjection';
import { GoalsSection } from './components/GoalsSection';
import { HabitIcon } from './components/HabitIcons';
import { Header } from './components/Header';
import { HeroCounter } from './components/HeroCounter';
import { MedalsSection } from './components/MedalsSection';
import { ProModal } from './components/ProModal';
import { RecordsSection, RelapseModal } from './components/RelapseSection';
import { ShareCardModal } from './components/ShareCardModal';
import { ThemeStyleBar } from './components/ThemeStyleBar';
import { auth } from './firebase';
import {
  deleteCounterFromCloud,
  loadOrCreateUserCloudData,
  recordRelapseInCloud,
  saveCounterToCloud,
  saveRelapseOnlyToCloud,
  signInWithGoogle,
  signOutUser,
  updateCounterInCloud,
  updateUserProInCloud,
  updateUserThemeInCloud,
} from './services/cloudSync';
import type { AppState, HabitCounter, HabitPresetKey, ThemeStyle } from './types';
import { calculateSavedCLP, formatCLP, splitDuration } from './utils/format';
import { createId, loadAppState, saveAppState } from './utils/storage';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [now, setNow] = useState<number>(() => Date.now());
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Modals
  const [counterModal, setCounterModal] = useState<'create' | 'edit' | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showRelapseModal, setShowRelapseModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [proModal, setProModal] = useState<{ open: boolean; reason?: string }>({ open: false });
  const [showProWelcome, setShowProWelcome] = useState(false);

  // Transient feedback toast
  const [toast, setToast] = useState<string | null>(null);

  const triggerToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Sync helper: pull cloud snapshot (and migrate local data once if cloud is empty)
  const syncWithCloud = async (firebaseUser: User, showSuccessToast = false) => {
    setSyncing(true);
    try {
      const localSnapshot = stateRef.current;
      const cloud = await loadOrCreateUserCloudData(firebaseUser, localSnapshot);
      let finalCounters = cloud.counters;

      if (cloud.counters.length === 0 && localSnapshot.counters.length > 0) {
        for (const counter of localSnapshot.counters) {
          await saveCounterToCloud(firebaseUser.uid, counter);
          for (const rec of counter.relapseHistory) {
            await saveRelapseOnlyToCloud(firebaseUser.uid, counter.id, rec);
          }
        }
        finalCounters = localSnapshot.counters;
      }

      setState((prev) => ({
        ...prev,
        counters: finalCounters,
        activeCounterId: finalCounters.some((c) => c.id === prev.activeCounterId)
          ? prev.activeCounterId
          : finalCounters[0]?.id ?? null,
        themeMode: cloud.profile.themeMode,
        themeStyle: cloud.profile.themeStyle,
        isPro: cloud.profile.isPro,
        proActivatedAt: cloud.profile.proActivatedAt,
      }));
      if (showSuccessToast) {
        triggerToast('Datos sincronizados con Firebase.');
      }
    } catch {
      triggerToast('No se pudo sincronizar con la nube ahora.');
    } finally {
      setSyncing(false);
    }
  };

  // Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void syncWithCloud(nextUser, false);
      }
    });
    return unsubscribe;
  }, []);

  // Auto-activate Pro when returning from Creem.io checkout (?pro=true)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('pro') === 'true') {
      const activatedAt = new Date().toISOString();
      setState((prev) => {
        const next: AppState = {
          ...prev,
          isPro: true,
          proActivatedAt: prev.proActivatedAt ?? activatedAt,
        };
        saveAppState(next);
        return next;
      });
      if (auth.currentUser) {
        void updateUserProInCloud(auth.currentUser.uid, true, activatedAt);
      }
      setShowProWelcome(true);
      triggerToast('¡Bienvenido a RachaCash Pro! Plan activado.');
      params.delete('pro');
      const query = params.toString();
      const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, []);

  // Sync Dark/Light mode and Theme Style on root element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.themeMode === 'dark');
    root.setAttribute('data-theme-style', state.themeStyle);
  }, [state.themeMode, state.themeStyle]);

  // Smooth live clock ticker (100ms for smooth cent increments)
  useEffect(() => {
    if (state.counters.length === 0) return;
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 100);
    return () => window.clearInterval(id);
  }, [state.counters.length]);

  // Close open modals with Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showProWelcome) setShowProWelcome(false);
      else if (proModal.open) setProModal({ open: false });
      else if (showShareModal) setShowShareModal(false);
      else if (showRelapseModal) setShowRelapseModal(false);
      else if (showDeleteConfirm) setShowDeleteConfirm(false);
      else if (counterModal) setCounterModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showProWelcome, proModal.open, showShareModal, showRelapseModal, showDeleteConfirm, counterModal]);

  const activeCounter: HabitCounter | null = useMemo(() => {
    if (state.counters.length === 0) return null;
    return (
      state.counters.find((c) => c.id === state.activeCounterId) ?? state.counters[0]
    );
  }, [state.counters, state.activeCounterId]);

  const activeElapsedMs = activeCounter
    ? Math.max(0, now - new Date(activeCounter.startedAt).getTime())
    : 0;

  const activeSavedCLP = activeCounter
    ? calculateSavedCLP(activeCounter.weeklySpendCLP, activeElapsedMs)
    : 0;

  const totalCombinedSavedCLP = useMemo(() => {
    return state.counters.reduce((sum, c) => {
      const elapsed = Math.max(0, now - new Date(c.startedAt).getTime());
      return sum + calculateSavedCLP(c.weeklySpendCLP, elapsed);
    }, 0);
  }, [state.counters, now]);

  const handleToggleTheme = () => {
    const nextMode = state.themeMode === 'dark' ? 'light' : 'dark';
    setState((prev) => ({
      ...prev,
      themeMode: nextMode,
    }));
    if (user) {
      void updateUserThemeInCloud(user.uid, { themeMode: nextMode });
    }
  };

  const handleOpenNewCounter = () => {
    if (!state.isPro && state.counters.length >= 1) {
      setProModal({
        open: true,
        reason:
          'El plan gratuito incluye 1 contador activo. Pasa a Pro para seguir varios hábitos al mismo tiempo.',
      });
      return;
    }
    setCounterModal('create');
  };

  const handleSelectThemeStyle = (style: ThemeStyle) => {
    if ((style === 'gold' || style === 'cyber') && !state.isPro) {
      setProModal({
        open: true,
        reason:
          'Los temas Modo Lujo Dorado y Modo Cyberpunk son exclusivos del Plan Pro.',
      });
      return;
    }
    setState((prev) => ({ ...prev, themeStyle: style }));
    if (user) {
      void updateUserThemeInCloud(user.uid, { themeStyle: style });
    }
  };

  const handleCreateCounter = (data: {
    name: string;
    presetKey: HabitPresetKey;
    weeklySpendCLP: number;
    startedAt: string;
  }) => {
    const newCounter: HabitCounter = {
      id: createId(),
      name: data.name,
      presetKey: data.presetKey,
      weeklySpendCLP: data.weeklySpendCLP,
      startedAt: data.startedAt,
      bestStreakMs: 0,
      relapseHistory: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      counters: [...prev.counters, newCounter],
      activeCounterId: newCounter.id,
    }));
    setNow(Date.now());
    setCounterModal(null);
    triggerToast(`Racha "${data.name}" iniciada.`);
    if (user) {
      void saveCounterToCloud(user.uid, newCounter);
    }
  };

  const handleEditCounter = (data: {
    name: string;
    presetKey: HabitPresetKey;
    weeklySpendCLP: number;
    startedAt: string;
  }) => {
    if (!activeCounter) return;
    setState((prev) => ({
      ...prev,
      counters: prev.counters.map((c) =>
        c.id === activeCounter.id ? { ...c, ...data } : c
      ),
    }));
    setNow(Date.now());
    setCounterModal(null);
    triggerToast('Cambios guardados.');
    if (user) {
      void updateCounterInCloud(user.uid, activeCounter.id, data);
    }
  };

  const handleConfirmRelapse = (note: string) => {
    if (!activeCounter) return;
    const endedAtIso = new Date().toISOString();
    const record = {
      id: createId(),
      habitName: activeCounter.name,
      startedAt: activeCounter.startedAt,
      endedAt: endedAtIso,
      durationMs: activeElapsedMs,
      savedCLP: activeSavedCLP,
      note: note || undefined,
    };
    const nextBest = Math.max(activeCounter.bestStreakMs, activeElapsedMs);
    setState((prev) => ({
      ...prev,
      counters: prev.counters.map((c) =>
        c.id === activeCounter.id
          ? {
              ...c,
              startedAt: endedAtIso,
              bestStreakMs: nextBest,
              relapseHistory: [record, ...c.relapseHistory].slice(0, 20),
            }
          : c
      ),
    }));
    setNow(Date.now());
    setShowRelapseModal(false);
    triggerToast('Racha guardada en tu historial. Reloj reiniciado.');
    if (user) {
      void recordRelapseInCloud(user.uid, activeCounter.id, endedAtIso, nextBest, record);
    }
  };

  const handleConfirmDelete = () => {
    if (!activeCounter) return;
    const deletedId = activeCounter.id;
    setState((prev) => {
      const remaining = prev.counters.filter((c) => c.id !== deletedId);
      return {
        ...prev,
        counters: remaining,
        activeCounterId: remaining[0]?.id ?? null,
      };
    });
    setShowDeleteConfirm(false);
    triggerToast(`"${activeCounter.name}" eliminado.`);
    if (user) {
      void deleteCounterFromCloud(user.uid, deletedId);
    }
  };

  const handleUnlockPro = (source: 'code' | 'test') => {
    const activatedAt = new Date().toISOString();
    setState((prev) => {
      const next: AppState = {
        ...prev,
        isPro: true,
        proActivatedAt: activatedAt,
      };
      saveAppState(next);
      return next;
    });
    if (user) {
      void updateUserProInCloud(user.uid, true, activatedAt);
    }
    setProModal({ open: false });
    if (source === 'code') {
      setShowProWelcome(true);
      triggerToast('¡Bienvenido a RachaCash Pro! Plan activado.');
    } else {
      triggerToast('Plan Pro activado en modo prueba. Todo desbloqueado.');
    }
  };

  const handleDeactivateTestPro = () => {
    setState((prev) => ({
      ...prev,
      isPro: false,
      themeStyle: 'standard',
      proActivatedAt: null,
    }));
    if (user) {
      void updateUserProInCloud(user.uid, false, null, 'standard');
    }
    setProModal({ open: false });
    triggerToast('Volviste al Plan Gratis.');
  };

  const handleSignIn = async () => {
    setSyncing(true);
    try {
      await signInWithGoogle();
      triggerToast('Sesión iniciada con Google.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        triggerToast('No se pudo iniciar sesión con Google.');
      }
      setSyncing(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      triggerToast('Sesión cerrada. Tus datos siguen guardados en este dispositivo.');
    } catch {
      triggerToast('No se pudo cerrar sesión.');
    }
  };

  return (
    <div
      className="min-h-screen transition-colors"
      style={{ backgroundColor: 'var(--rc-bg)', color: 'var(--rc-text)' }}
    >
      <Header
        themeMode={state.themeMode}
        isPro={state.isPro}
        hasCounters={state.counters.length > 0}
        onToggleTheme={handleToggleTheme}
        onNewCounter={handleOpenNewCounter}
        onOpenPro={() => setProModal({ open: true })}
      />

      <main className="mx-auto max-w-6xl pb-16">
        {!activeCounter ? (
          <>
            <CounterForm mode="onboarding" onSubmit={handleCreateCounter} />
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <CloudSyncCard
                authReady={authReady}
                user={user}
                syncing={syncing}
                onSignIn={() => void handleSignIn()}
                onSignOut={() => void handleSignOut()}
                onSyncNow={() => {
                  if (user) void syncWithCloud(user, true);
                }}
              />
            </div>
          </>
        ) : (
          <div className="space-y-6 px-4 pt-6 sm:space-y-7 sm:px-6 sm:pt-8">
            {/* Multi-counter Switcher (shown when user has >1 counter) */}
            {state.counters.length > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {state.counters.map((counter) => {
                    const selected = counter.id === activeCounter.id;
                    const cElapsed = Math.max(
                      0,
                      now - new Date(counter.startedAt).getTime()
                    );
                    const cDays = splitDuration(cElapsed).days;
                    return (
                      <button
                        key={counter.id}
                        type="button"
                        onClick={() =>
                          setState((prev) => ({ ...prev, activeCounterId: counter.id }))
                        }
                        className="flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm"
                        style={{
                          backgroundColor: selected
                            ? 'var(--rc-accent-soft)'
                            : 'var(--rc-surface)',
                          borderColor: selected ? 'var(--rc-accent)' : 'var(--rc-border)',
                          color: selected ? 'var(--rc-accent-text)' : 'var(--rc-text-muted)',
                        }}
                      >
                        <HabitIcon presetKey={counter.presetKey} className="h-3.5 w-3.5" />
                        <span className="max-w-[140px] truncate">{counter.name}</span>
                        <span
                          className="inline-flex items-center gap-0.5 tabular-nums opacity-80"
                          style={{ color: selected ? 'var(--rc-streak-text)' : undefined }}
                        >
                          <Flame className="h-3 w-3" />
                          {cDays}d
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleOpenNewCounter}
                    aria-label="Agregar otro contador"
                    className="flex h-10 items-center gap-1 rounded-xl border border-dashed px-3 text-xs font-semibold transition-colors hover:opacity-80 whitespace-nowrap"
                    style={{
                      borderColor: 'var(--rc-border)',
                      color: 'var(--rc-text-muted)',
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar
                  </button>
                </div>

                <div className="text-xs sm:text-sm" style={{ color: 'var(--rc-text-muted)' }}>
                  Total acumulado:{' '}
                  <strong
                    className="font-bold tabular-nums"
                    style={{ color: 'var(--rc-accent-text)' }}
                  >
                    {formatCLP(totalCombinedSavedCLP)} CLP
                  </strong>
                </div>
              </div>
            )}

            {/* Central Viral Hero Counter */}
            <HeroCounter
              counter={activeCounter}
              elapsedMs={activeElapsedMs}
              savedCLP={activeSavedCLP}
              canDelete={state.counters.length > 0}
              onShare={() => setShowShareModal(true)}
              onEdit={() => setCounterModal('edit')}
              onRelapse={() => setShowRelapseModal(true)}
              onDelete={() => setShowDeleteConfirm(true)}
            />

            {/* Two-column desktop split for Goals & Projections/Themes */}
            <div className="grid items-start gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <GoalsSection savedCLP={activeSavedCLP} />
              </div>

              <div className="space-y-6 lg:col-span-5">
                <FiveYearProjection
                  weeklySpendCLP={activeCounter.weeklySpendCLP}
                  isPro={state.isPro}
                  onUnlockPro={() =>
                    setProModal({
                      open: true,
                      reason:
                        'Desbloquea la proyección a 5 años y compara ahorro directo vs interés compuesto.',
                    })
                  }
                />

                <ThemeStyleBar
                  currentStyle={state.themeStyle}
                  isPro={state.isPro}
                  onSelectStyle={handleSelectThemeStyle}
                />
              </div>
            </div>

            {/* Unlockable Medals */}
            <MedalsSection elapsedMs={activeElapsedMs} />

            {/* Personal Records & Relapse History */}
            <RecordsSection
              counter={activeCounter}
              elapsedMs={activeElapsedMs}
              onTriggerRelapse={() => setShowRelapseModal(true)}
            />

            {/* Firebase Cloud Sync */}
            <CloudSyncCard
              authReady={authReady}
              user={user}
              syncing={syncing}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
              onSyncNow={() => {
                if (user) void syncWithCloud(user, true);
              }}
            />
          </div>
        )}
      </main>

      <footer
        className="border-t px-4 py-6 text-center text-xs sm:px-6"
        style={{
          borderColor: 'var(--rc-border)',
          color: 'var(--rc-text-subtle)',
        }}
      >
        RachaCash · Guardado local automático con respaldo opcional en Firebase.
      </footer>

      {/* Modals */}
      {counterModal === 'create' && (
        <CounterForm
          mode="create"
          initialName=""
          initialPresetKey="cigarros"
          initialWeeklyCLP={21000}
          onSubmit={handleCreateCounter}
          onCancel={() => setCounterModal(null)}
        />
      )}

      {counterModal === 'edit' && activeCounter && (
        <CounterForm
          mode="edit"
          initialName={activeCounter.name}
          initialPresetKey={activeCounter.presetKey}
          initialWeeklyCLP={activeCounter.weeklySpendCLP}
          initialStartedAt={activeCounter.startedAt}
          onSubmit={handleEditCounter}
          onCancel={() => setCounterModal(null)}
        />
      )}

      {showShareModal && activeCounter && (
        <ShareCardModal
          counter={activeCounter}
          elapsedMs={activeElapsedMs}
          savedCLP={activeSavedCLP}
          initialStyle={state.themeStyle}
          isPro={state.isPro}
          onClose={() => setShowShareModal(false)}
          onOpenPro={() => {
            setShowShareModal(false);
            setProModal({
              open: true,
              reason:
                'Desbloquea los estilos exclusivos Lujo Dorado y Cyberpunk para tus tarjetas.',
            });
          }}
        />
      )}

      {showRelapseModal && activeCounter && (
        <RelapseModal
          habitName={activeCounter.name}
          elapsedMs={activeElapsedMs}
          savedCLP={activeSavedCLP}
          onConfirm={handleConfirmRelapse}
          onCancel={() => setShowRelapseModal(false)}
        />
      )}

      {showDeleteConfirm && activeCounter && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Eliminar contador"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDeleteConfirm(false);
          }}
        >
          <div
            className="rc-card w-full max-w-md rounded-t-3xl p-5 sm:rounded-3xl sm:p-6"
            style={{ backgroundColor: 'var(--rc-bg)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
                  <Trash2 className="h-4.5 w-4.5" />
                </span>
                <h2 className="text-lg font-bold tracking-tight" style={{ color: 'var(--rc-text)' }}>
                  ¿Eliminar contador?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                aria-label="Cerrar"
                className="flex h-9 w-9 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: 'var(--rc-surface)',
                  borderColor: 'var(--rc-border)',
                  color: 'var(--rc-text-muted)',
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm" style={{ color: 'var(--rc-text-muted)' }}>
              Se borrará "{activeCounter.name}" y su historial de récords guardado en este navegador.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="h-11 flex-1 rounded-xl border px-4 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--rc-surface)',
                  borderColor: 'var(--rc-border)',
                  color: 'var(--rc-text)',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="h-11 flex-1 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {proModal.open && (
        <ProModal
          isPro={state.isPro}
          reason={proModal.reason}
          onUnlockPro={handleUnlockPro}
          onDeactivateTestPro={handleDeactivateTestPro}
          onClose={() => setProModal({ open: false })}
        />
      )}

      {/* Celebratory Pro Welcome Modal */}
      {showProWelcome && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Bienvenido a RachaCash Pro"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowProWelcome(false);
          }}
        >
          <div
            className="rc-card rc-hero-glow w-full max-w-md rounded-t-3xl p-6 text-center sm:rounded-3xl sm:p-8"
            style={{ backgroundColor: 'var(--rc-bg)' }}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--rc-streak-soft)',
                color: 'var(--rc-streak)',
              }}
            >
              <Crown className="h-8 w-8" />
            </div>

            <h2
              className="mt-5 text-2xl font-extrabold tracking-tight"
              style={{ color: 'var(--rc-text)' }}
            >
              ¡Bienvenido a RachaCash Pro!
            </h2>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: 'var(--rc-text-muted)' }}
            >
              Tu Plan Pro ya está activo de forma permanente en este navegador. Disfruta todas las funciones desbloqueadas.
            </p>

            <ul
              className="mt-5 space-y-2.5 rounded-2xl border p-4 text-left text-xs font-medium sm:text-sm"
              style={{
                backgroundColor: 'var(--rc-surface)',
                borderColor: 'var(--rc-border)',
                color: 'var(--rc-text)',
              }}
            >
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--rc-accent)' }} />
                <span>Contadores ilimitados activos</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--rc-accent)' }} />
                <span>Temas Lujo Dorado y Cyberpunk</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--rc-accent)' }} />
                <span>Proyección a 5 años y tarjetas exclusivas</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => setShowProWelcome(false)}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-xl px-5 text-sm font-bold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--rc-accent)',
                color: 'var(--rc-accent-fg)',
              }}
            >
              Empezar a disfrutar Pro
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-xl sm:text-sm whitespace-nowrap"
          style={{
            backgroundColor: 'var(--rc-text)',
            color: 'var(--rc-bg)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
