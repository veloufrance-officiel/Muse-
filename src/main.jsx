import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './styles.css';

const supabase = createClient(__SUPABASE_URL__, __SUPABASE_ANON_KEY__);

const Icon = ({ name, size = 24, stroke = 'currentColor' }) => {
  const paths = {
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    sparkles: <><path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4L12 3Z" /><path d="m19 16-.6 2.4L16 19l2.4.6L19 22l.6-2.4L19 16Z" /><path d="m5 3-.5 2L3 5.5 4.5 6 5 8l.5-2L7 5.5 5.5 5 5 3Z" /></>,
    flame: <path d="M12.5 22c4.2-.6 6.5-3.4 6.5-7.2 0-3-1.6-5.5-4.5-7.8.1 2-1.1 3.4-2.6 4.2.2-3-1.1-5.5-3.8-7.2.3 3.7-3.1 5.4-3.1 9.3C5 18.2 8.3 21.5 12.5 22Z" />,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>,
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z" /><path d="M9 21v-7h6v7" /></>,
    wand: <><path d="m15 4 5 5" /><path d="m13 6 5 5L8 21H3v-5L13 6Z" /><path d="M5 3v3M3 5h4M19 15v4M17 17h4" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
};

const starterActivities = [
  { id: 'starter-1', kind: 'hook', title: 'Hook viral pour ta marque', preview: 'Tu ne devineras jamais ce qui rend ce produit si spécial...', platform: 'TikTok', created_at: '2026-08-22T12:00:00Z' },
  { id: 'starter-2', kind: 'script', title: 'Script vidéo — lancement', preview: 'Voici le script de ta prochaine vidéo...', platform: 'Reels', created_at: '2026-08-21T12:00:00Z' },
];

function App() {
  const [view, setView] = useState('home');
  const [credits, setCredits] = useState(50);
  const [activities, setActivities] = useState(starterActivities);
  const [loading, setLoading] = useState(true);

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
    const nextCredits = credits - cost;
    setCredits(nextCredits);
    const activity = { kind, title, preview, platform };
    const { data } = await supabase.from('muse_activity').insert(activity).select().maybeSingle();
    setActivities((current) => [{ ...(data || { ...activity, id: crypto.randomUUID(), created_at: new Date().toISOString() }) }, ...current].slice(0, 5));
    await supabase.from('muse_workspace').update({ credits: nextCredits, updated_at: new Date().toISOString() }).eq('id', 1);
  };

  return (
    <div className="app-shell">
      <main className="page-wrap">
        {view === 'home' ? <Home credits={credits} activities={activities} loading={loading} onCreate={() => setView('create')} /> : <Create credits={credits} onBack={() => setView('home')} onCreated={handleCreated} />}
      </main>
      <nav className="bottom-nav" aria-label="Navigation principale">
        <NavItem label="Accueil" icon="home" active={view === 'home'} onClick={() => setView('home')} />
        <NavItem label="Créer" icon="wand" active={view === 'create'} onClick={() => setView('create')} />
        <NavItem label="Opportunités" icon="briefcase" />
        <NavItem label="Profil" icon="user" />
      </nav>
    </div>
  );
}

function Home({ credits, activities, loading, onCreate }) {
  return <>
    <header className="home-header">
      <div><p className="eyebrow">MUSE</p><h1>Bonjour Velou</h1><p className="subtitle">Prête à créer quelque chose de mémorable&nbsp;?</p></div>
      <button className="icon-button" aria-label="Notifications"><Icon name="bell" size={27} /><span className="notification-dot" /></button>
    </header>
    <section className="credit-card">
      <div className="credit-top"><div><p className="card-label">CRÉDITS DISPONIBLES</p><div className="credit-number">{credits}<span>crédits</span></div></div><div className="credit-icon"><Icon name="sparkles" size={34} /></div></div>
      <div className="credit-progress"><span style={{ width: `${Math.min(100, Math.max(0, credits * 2))}%` }} /></div>
      <div className="credit-footer"><span>Renouvellement dans 18 jours</span><button>Recharger <b>↗</b></button></div>
    </section>
    <section className="section-block"><div className="section-heading"><h2>Créer maintenant</h2><span>Utilise tes crédits</span></div><div className="creation-grid"><CreationCard icon="flame" title="Générer un hook" description="Accroche ton audience" price="3 crédits" tone="blue" onClick={onCreate} /><CreationCard icon="video" title="Écrire un script" description="Structure tes idées" price="5 crédits" tone="mint" onClick={onCreate} /></div></section>
    <section className="section-block activity-section"><div className="section-heading"><h2>Activité récente</h2><button>Tout voir</button></div><div className="activity-list">{loading ? <p className="empty-state">Chargement de ton espace...</p> : activities.map((activity) => <ActivityItem key={activity.id} activity={activity} />)}</div></section>
  </>;
}

function CreationCard({ icon, title, description, price, tone, onClick }) { return <button className="creation-card" onClick={onClick}><span className={`creation-icon ${tone}`}><Icon name={icon} size={30} /></span><strong>{title}</strong><span className="description">{description}</span><span className="price">{price} <b>＋</b></span></button>; }
function ActivityItem({ activity }) { return <article className="activity-item"><span className={`activity-icon ${activity.kind}`}><Icon name={activity.kind === 'hook' ? 'flame' : 'video'} size={21} /></span><div><strong>{activity.title}</strong><p>{activity.preview}</p><small>{activity.platform} · Récemment</small></div><button aria-label="Copier"><Icon name="copy" size={20} /></button></article>; }
function NavItem({ label, icon, active, onClick }) { return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}><Icon name={icon} size={25} /><span>{label}</span></button>; }

function Create({ credits, onBack, onCreated }) {
  const [kind, setKind] = useState('script');
  const [subject, setSubject] = useState('');
  const [platform, setPlatform] = useState('TikTok');
  const [result, setResult] = useState(null);
  const cost = kind === 'hook' ? 3 : 5;
  const canGenerate = subject.trim().length > 4 && credits >= cost;
  const promptHint = useMemo(() => kind === 'hook' ? 'Ex : une nouvelle collection de bijoux éthiques' : 'Ex : le lancement de ma nouvelle collection', [kind]);

  function generate() {
    if (!canGenerate) return;
    const title = kind === 'hook' ? 'Hook viral pour ta marque' : 'Script vidéo — lancement';
    const preview = kind === 'hook' ? `Tu ne devineras jamais ce qui rend ${subject.trim()} si spécial...` : `Voici le script de ta prochaine vidéo sur ${subject.trim()}...`;
    setResult({ title, preview });
    onCreated({ kind, title, preview, platform, cost });
  }

  return <div className="create-page"><header className="create-header"><button className="back-button" onClick={onBack}>←</button><div><p className="eyebrow">L'ATELIER MUSE</p><h1>Qu'est-ce qu'on crée&nbsp;?</h1><p className="subtitle">Des idées claires, prêtes à performer.</p></div><span className="mini-credits"><Icon name="sparkles" size={21} /> {credits}</span></header><div className="type-switch"><button className={kind === 'hook' ? 'selected' : ''} onClick={() => { setKind('hook'); setResult(null); }}><Icon name="flame" size={24} />Hook viral <small>3 cr.</small></button><button className={kind === 'script' ? 'selected' : ''} onClick={() => { setKind('script'); setResult(null); }}><Icon name="video" size={24} />Script vidéo <small>5 cr.</small></button></div><section className="form-card"><label htmlFor="subject">Ton sujet ou ton idée</label><textarea id="subject" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder={promptHint} rows="3" /><label>Plateforme</label><div className="platforms">{['TikTok', 'Reels', 'Shorts'].map((item) => <button key={item} className={platform === item ? 'selected' : ''} onClick={() => setPlatform(item)}>{item}</button>)}</div><button className="generate-button" disabled={!canGenerate} onClick={generate}><Icon name="wand" size={25} />Générer mon contenu</button>{credits < cost && <p className="form-note">Il te manque des crédits pour cette création.</p>}</section>{result && <section className="result-card"><div className="result-title"><Icon name="sparkles" size={25} /><strong>Ta création est prête</strong><button aria-label="Copier"><Icon name="copy" size={22} /></button></div><div className="result-copy"><span>{kind === 'hook' ? 'HOOK' : 'SCRIPT'}</span><p>{result.preview}</p></div></section>}</div>;
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
