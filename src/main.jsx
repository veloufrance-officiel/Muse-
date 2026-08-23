import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './styles.css';

const supabase = createClient(__SUPABASE_URL__, __SUPABASE_ANON_KEY__);

const Icon = ({ name, size = 24, stroke = 'currentColor' }) => {
  const paths = {
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    sparkles: <><path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4L12 3Z" /><path d="m19 16-.6 2.4L16 19l2.4.6L19 22l.6-2.4L22 19l-2.4-.6L19 16Z" /><path d="m5 3-.5 2L3 5.5 4.5 6 5 8l.5-2L7 5.5 5.5 5 5 3Z" /></>,
    flame: <path d="M12.5 22c4.2-.6 6.5-3.4 6.5-7.2 0-3-1.6-5.5-4.5-7.8.1 2-1.1 3.4-2.6 4.2.2-3-1.1-5.5-3.8-7.2.3 3.7-3.1 5.4-3.1 9.3C5 18.2 8.3 21.5 12.5 22Z" />,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>,
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z" /><path d="M9 21v-7h6v7" /></>,
    wand: <><path d="m15 4 5 5" /><path d="m13 6 5 5L8 21H3v-5L13 6Z" /><path d="M5 3v3M3 5h4M19 15v4M17 17h4" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
    check: <path d="M20 6 9 17l-5-5" />,
    arrowLeft: <><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></>,
    arrowUpRight: <><path d="M7 17 17 7" /><path d="M7 7h10v10" /></>,
    heart: <path d="M19 14c1.5-1.5 3-3.5 3-5.5C22 5.5 19.5 4 17 4c-1.5 0-3 .5-5 2-2-1.5-3.5-2-5-2C4.5 4 2 5.5 2 8.5c0 2 1.5 4 3 5.5l7 7Z" />,
    zap: <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />,
    music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
    trending: <><path d="m23 6-9.5 9.5-5-5L1 18" /><path d="M17 6h6v6" /></>,
    refresh: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
    star: <path d="m12 2 3 7 7 .5-5.5 4.5 2 7L12 17l-6.5 4 2-7L2 9.5 9 9l3-7Z" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

const starterActivities = [
  { id: 'starter-1', kind: 'hook', title: 'Hook viral pour ta marque', preview: 'Tu ne devineras jamais ce qui rend ce produit si spécial...', platform: 'TikTok', created_at: '2026-08-22T12:00:00Z' },
  { id: 'starter-2', kind: 'script', title: 'Script vidéo — lancement', preview: 'Voici le script de ta prochaine vidéo...', platform: 'Reels', created_at: '2026-08-21T12:00:00Z' },
];

function useToast() {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);
  function showToast(message) {
    setToast(message);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 2200);
  }
  return { toast, showToast };
}

function useCopy() {
  const [copiedId, setCopiedId] = useState(null);
  const timerRef = useRef(null);
  async function copy(text, id) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopiedId(null), 1800);
      return true;
    } catch {
      return false;
    }
  }
  return { copiedId, copy };
}

function App() {
  const [view, setView] = useState('home');
  const [credits, setCredits] = useState(50);
  const [activities, setActivities] = useState(starterActivities);
  const [loading, setLoading] = useState(true);
  const { toast, showToast } = useToast();

  useEffect(() => {
    let active = true;
    async function loadWorkspace() {
      const [{ data: workspace }, { data: recent }] = await Promise.all([
        supabase.from('muse_workspace').select('credits').eq('id', 1).maybeSingle(),
        supabase.from('muse_activity').select('id, kind, title, preview, platform, created_at').order('created_at', { ascending: false }).limit(5),
      ]);
      if (!active) return;
      if (workspace) setCredits(workspace.credits);
      if (recent?.length) setActivities(recent);
      setLoading(false);
    }
    loadWorkspace();
    return () => { active = false; };
  }, []);

  const handleCreated = async ({ kind, title, preview, platform, cost }) => {
    const nextCredits = Math.max(0, credits - cost);
    setCredits(nextCredits);
    const activity = { kind, title, preview, platform };
    const { data } = await supabase.from('muse_activity').insert(activity).select().maybeSingle();
    setActivities((current) => [{ ...(data || { ...activity, id: crypto.randomUUID(), created_at: new Date().toISOString() }) }, ...current].slice(0, 5));
    await supabase.from('muse_workspace').update({ credits: nextCredits, updated_at: new Date().toISOString() }).eq('id', 1);
  };

  return (
    <div className="app-shell">
      <div className="blob blob-1" aria-hidden="true" />
      <div className="blob blob-2" aria-hidden="true" />
      <div className="blob blob-3" aria-hidden="true" />
      <main className="page-wrap">
        {view === 'home' ? <Home credits={credits} activities={activities} loading={loading} onCreate={() => setView('create')} showToast={showToast} /> : <Create credits={credits} onBack={() => setView('home')} onCreated={handleCreated} showToast={showToast} />}
      </main>
      <nav className="bottom-nav" aria-label="Navigation principale">
        <NavItem label="Accueil" icon="home" active={view === 'home'} onClick={() => setView('home')} />
        <NavItem label="Créer" icon="wand" active={view === 'create'} onClick={() => setView('create')} />
        <NavItem label="Opportunités" icon="briefcase" onClick={() => showToast('Bientôt disponible — reste connectée')} />
        <NavItem label="Profil" icon="user" onClick={() => showToast('Bientôt disponible — reste connectée')} />
      </nav>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function Home({ credits, activities, loading, onCreate, showToast }) {
  const { copiedId, copy } = useCopy();

  return <>
    <header className="home-header">
      <div>
        <p className="eyebrow">MUSE</p>
        <h1>Bonjour Velou</h1>
        <p className="subtitle">Prête à créer quelque chose de mémorable&nbsp;?</p>
      </div>
      <button className="icon-button" aria-label="Notifications" onClick={() => showToast('Aucune nouvelle notification')}>
        <Icon name="bell" size={26} />
        <span className="notification-dot" />
      </button>
    </header>

    <section className="credit-card">
      <div className="credit-glow" aria-hidden="true" />
      <div className="credit-top">
        <div>
          <p className="card-label">CRÉDITS DISPONIBLES</p>
          <div className="credit-number">{credits}<span>crédits</span></div>
        </div>
        <div className="credit-icon"><Icon name="sparkles" size={34} /></div>
      </div>
      <div className="credit-progress"><span style={{ width: `${Math.min(100, Math.max(0, credits * 2))}%` }} /></div>
      <div className="credit-footer">
        <span>Renouvellement dans 18 jours</span>
        <button onClick={() => showToast('Rechargement bientôt disponible')}>Recharger <b>↗</b></button>
      </div>
    </section>

    <section className="section-block">
      <div className="section-heading">
        <h2>Créer maintenant</h2>
        <span>Utilise tes crédits</span>
      </div>
      <div className="creation-grid">
        <CreationCard icon="flame" title="Générer un hook" description="Accroche ton audience" price="3 crédits" tone="coral" onClick={onCreate} />
        <CreationCard icon="video" title="Écrire un script" description="Structure tes idées" price="5 crédits" tone="peach" onClick={onCreate} />
      </div>
    </section>

    <section className="section-block activity-section">
      <div className="section-heading">
        <h2>Activité récente</h2>
        <button onClick={() => showToast('Toutes tes créations apparaissent ici')}>Tout voir</button>
      </div>
      <div className="activity-list">
        {loading ? (
          <div className="activity-skeleton">
            {[0, 1, 2].map((i) => <div key={i} className="skeleton-row" />)}
          </div>
        ) : activities.length === 0 ? (
          <p className="empty-state">Aucune création pour l'instant. Lance-toi&nbsp;!</p>
        ) : (
          activities.map((activity) => (
            <ActivityItem key={activity.id} activity={activity} copiedId={copiedId} onCopy={() => copy(activity.preview, activity.id)} showToast={showToast} />
          ))
        )}
      </div>
    </section>
  </>;
}

function CreationCard({ icon, title, description, price, tone, onClick }) {
  return (
    <button className="creation-card" onClick={onClick}>
      <span className={`creation-icon ${tone}`}><Icon name={icon} size={30} /></span>
      <strong>{title}</strong>
      <span className="description">{description}</span>
      <span className="price">{price} <b>＋</b></span>
    </button>
  );
}

function ActivityItem({ activity, copiedId, onCopy, showToast }) {
  const isCopied = copiedId === activity.id;
  return (
    <article className="activity-item">
      <span className={`activity-icon ${activity.kind}`}>
        <Icon name={activity.kind === 'hook' ? 'flame' : 'video'} size={21} />
      </span>
      <div>
        <strong>{activity.title}</strong>
        <p>{activity.preview}</p>
        <small>{activity.platform} · Récemment</small>
      </div>
      <button
        className={isCopied ? 'copy-button copied' : 'copy-button'}
        aria-label="Copier"
        onClick={() => { const ok = onCopy(); if (ok) showToast('Copié dans le presse-papiers'); }}
      >
        <Icon name={isCopied ? 'check' : 'copy'} size={20} />
      </button>
    </article>
  );
}

function NavItem({ label, icon, active, onClick }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>
      <Icon name={icon} size={25} />
      <span>{label}</span>
    </button>
  );
}

function Create({ credits, onBack, onCreated, showToast }) {
  const [kind, setKind] = useState('script');
  const [subject, setSubject] = useState('');
  const [platform, setPlatform] = useState('TikTok');
  const [result, setResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const { copiedId, copy } = useCopy();
  const cost = kind === 'hook' ? 3 : 5;
  const canGenerate = subject.trim().length > 4 && credits >= cost;
  const promptHint = useMemo(() => kind === 'hook' ? 'Ex : une nouvelle collection de bijoux éthiques' : 'Ex : le lancement de ma nouvelle collection', [kind]);

  function generate() {
    if (!canGenerate || generating) return;
    setGenerating(true);
    setResult(null);
    setTimeout(() => {
      const title = kind === 'hook' ? 'Hook viral pour ta marque' : 'Script vidéo — lancement';
      const preview = kind === 'hook'
        ? `Tu ne devineras jamais ce qui rend ${subject.trim()} si spécial...`
        : `Voici le script de ta prochaine vidéo sur ${subject.trim()}...`;
      setResult({ title, preview });
      setGenerating(false);
      onCreated({ kind, title, preview, platform, cost });
      showToast('Création générée — 1 crédit utilisé');
    }, 900);
  }

  return (
    <div className="create-page">
      <header className="create-header">
        <button className="back-button" onClick={onBack} aria-label="Retour"><Icon name="arrowLeft" size={26} /></button>
        <div>
          <p className="eyebrow">L'ATELIER MUSE</p>
          <h1>Qu'est-ce qu'on crée&nbsp;?</h1>
          <p className="subtitle">Des idées claires, prêtes à performer.</p>
        </div>
        <span className="mini-credits"><Icon name="sparkles" size={21} /> {credits}</span>
      </header>

      <div className="type-switch">
        <button className={kind === 'hook' ? 'selected' : ''} onClick={() => { setKind('hook'); setResult(null); }}>
          <Icon name="flame" size={24} />Hook viral <small>3 cr.</small>
        </button>
        <button className={kind === 'script' ? 'selected' : ''} onClick={() => { setKind('script'); setResult(null); }}>
          <Icon name="video" size={24} />Script vidéo <small>5 cr.</small>
        </button>
      </div>

      <section className="form-card">
        <label htmlFor="subject">Ton sujet ou ton idée</label>
        <textarea
          id="subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder={promptHint}
          rows="3"
        />
        <label>Plateforme</label>
        <div className="platforms">
          {['TikTok', 'Reels', 'Shorts'].map((item) => (
            <button key={item} className={platform === item ? 'selected' : ''} onClick={() => setPlatform(item)}>{item}</button>
          ))}
        </div>
        <button className="generate-button" disabled={!canGenerate || generating} onClick={generate}>
          {generating ? <><span className="spinner" /><span>Génération en cours...</span></> : <><Icon name="wand" size={25} />Générer mon contenu</>}
        </button>
        {credits < cost && <p className="form-note">Il te manque des crédits pour cette création.</p>}
      </section>

      {generating && (
        <section className="result-card generating">
          <div className="result-title">
            <span className="generating-icon"><Icon name="sparkles" size={25} /></span>
            <strong>Muse réfléchit...</strong>
          </div>
          <div className="result-skeleton" />
        </section>
      )}

      {result && !generating && (
        <section className="result-card">
          <div className="result-title">
            <Icon name="sparkles" size={25} />
            <strong>Ta création est prête</strong>
            <button
              className={copiedId === 'result' ? 'copy-button copied' : 'copy-button'}
              aria-label="Copier"
              onClick={() => { const ok = copy(result.preview, 'result'); if (ok) showToast('Copié dans le presse-papiers'); }}
            >
              <Icon name={copiedId === 'result' ? 'check' : 'copy'} size={22} />
            </button>
          </div>
          <div className="result-copy">
            <span>{kind === 'hook' ? 'HOOK' : 'SCRIPT'}</span>
            <p>{result.preview}</p>
          </div>
        </section>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
