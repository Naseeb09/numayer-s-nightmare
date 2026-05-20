import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from './sounds';

// --- Types & Constants ---
type Screen = 'home' | 'game' | 'credits' | 'closet';
type Activity = 'standard' | 'adventure' | 'craft' | 'battle';

interface Weapon {
  id: string;
  name: string;
  icon: string;
  unlockAt: number;
  power: number;
}

const WEAPONS: Weapon[] = [
  { id: 'poke', name: 'Poke', icon: '/weapon_icons/finger_nobg.png', unlockAt: 0, power: 1 },
  { id: 'feather', name: 'Tickle', icon: '/weapon_icons/feather_nobg.png', unlockAt: 50, power: 2 },
  { id: 'acid', name: 'Dissolve', icon: '/weapon_icons/acid_nobg.png', unlockAt: 250, power: 5 },
  { id: 'hammer', name: 'Bonk', icon: '/weapon_icons/hammer_nobg.png', unlockAt: 750, power: 10 },
  { id: 'anchor', name: 'Sink', icon: '/weapon_icons/anchor_nobg.png', unlockAt: 1500, power: 25 },
  { id: 'sword', name: 'Slash', icon: '/weapon_icons/sword_nobg.png', unlockAt: 3000, power: 50 },
];

interface Photo {
  id: string;
  src: string;
  label: string;
  unlockAt: number;
}

const PHOTOS: Photo[] = [
  { id: 'standing', src: '/numayer/standing_final_nobg.png', label: 'Classic Standing', unlockAt: 0 },
  { id: 'thinking', src: '/numayer/thinking_nobg.png', label: 'Brainstorming', unlockAt: 500 },
  { id: 'battle', src: '/numayer/battle_nobg.png', label: 'Battle Ready', unlockAt: 1000 },
  { id: 'sitting', src: '/numayer/sitting_nobg.png', label: 'Deep Reflection', unlockAt: 2000 },
];

const PHRASES = [
  "Not the face!", "Stop it!", "Naseeb, save me!", "Ayo? 🤨", "I'm busy here!", "Not again...", "Reporting this!", "Is this a game to you?",
  "Hehe that tickles", "Blushing rn 😳", "Why me??", "Stop disturbing!"
];

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [activity, setActivity] = useState<Activity>('standard');
  const [personalTouches, setPersonalTouches] = useState<number>(() => {
    return Number(localStorage.getItem('numayer_touches') || 0);
  });
  const [currentWeapon, setCurrentWeapon] = useState<Weapon>(WEAPONS[0]);
  const [floatingDamage, setFloatingDamage] = useState<{ id: number; x: number; y: number; val: number }[]>([]);
  const [hasStartedAudio, setHasStartedAudio] = useState(false);
  const [sessionClicks, setSessionClicks] = useState(0);
  const [thought, setThought] = useState<{ text: string; x: number; y: number } | null>(null);
  const [animVariant, setAnimVariant] = useState({ scale: 1, rotate: 0, x: 0, y: 0 });
  
  const [cps, setCps] = useState(0);
  const clicksThisSecond = useRef(0);
  const nextId = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCps(clicksThisSecond.current);
      clicksThisSecond.current = 0;
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (hasStartedAudio) {
      sounds.switchBGM(screen === 'game' ? 'game' : 'home');
    }
  }, [screen, hasStartedAudio]);

  useEffect(() => {
    const lastTouches = Number(localStorage.getItem('last_processed_touches') || 0);
    if (personalTouches > 0 && lastTouches < personalTouches) {
        WEAPONS.forEach(w => {
            if (personalTouches >= w.unlockAt && lastTouches < w.unlockAt) sounds.playUnlock();
        });
        PHOTOS.forEach(p => {
            if (personalTouches >= p.unlockAt && lastTouches < p.unlockAt) sounds.playUnlock();
        });
    }
    localStorage.setItem('last_processed_touches', personalTouches.toString());
    localStorage.setItem('numayer_touches', personalTouches.toString());
  }, [personalTouches]);

  const initAudio = () => {
    if (!hasStartedAudio) {
      sounds.startBGM('home');
      setHasStartedAudio(true);
    }
  };

  const handleTouch = useCallback(() => {
    initAudio();
    const dmg = currentWeapon.power;
    setPersonalTouches(prev => prev + dmg);
    setSessionClicks(prev => prev + 1);
    clicksThisSecond.current += 1;
    
    // Snappy Jitter Animation
    setAnimVariant({
        scale: 0.95,
        rotate: (Math.random() - 0.5) * 10,
        x: (Math.random() - 0.5) * 15,
        y: (Math.random() - 0.5) * 15
    });

    // Speech bubble logic
    if (Math.random() > 0.85 && !thought) {
        setThought({
            text: PHRASES[Math.floor(Math.random() * PHRASES.length)],
            x: (Math.random() - 0.5) * 200,
            y: (Math.random() * 100) - 100
        });
        setTimeout(() => setThought(null), 1000);
    }

    const id = nextId.current++;
    setFloatingDamage(prev => [...prev, { id, x: (Math.random() - 0.5) * 150, y: (Math.random() - 0.5) * 150, val: dmg }]);
    setTimeout(() => {
      setFloatingDamage(prev => prev.filter(d => d.id !== id));
    }, 800);

    switch(currentWeapon.id) {
        case 'poke': sounds.playPoke(); break;
        case 'feather': sounds.playTickle(); break;
        case 'acid': sounds.playSplash(); break;
        case 'hammer': sounds.playBonk(); break;
        case 'anchor': sounds.playBonk(); break;
        case 'sword': sounds.playPop(); break;
    }

    setTimeout(() => {
        setAnimVariant({ scale: 1, rotate: 0, x: 0, y: 0 });
    }, 80);
  }, [hasStartedAudio, currentWeapon, thought]);

  const handleActivityChange = (newActivity: Activity) => {
    initAudio();
    sounds.playActivitySound();
    setActivity(newActivity);
    if (newActivity !== 'standard') {
        setTimeout(() => {
            sounds.playBattleComplete();
        }, 800);
    }
  };

  const navigateTo = (newScreen: Screen) => {
    initAudio();
    sounds.playButtonSound();
    setScreen(newScreen);
  };

  const selectWeapon = (w: Weapon) => {
    initAudio();
    sounds.playWeaponSound();
    setCurrentWeapon(w);
  };

  const getTargetImage = () => {
    if (activity === 'battle') return '/numayer/battle_nobg.png';
    if (activity === 'craft') return '/numayer/thinking_nobg.png';
    if (activity === 'standard' && sessionClicks > 50) return '/numayer/sitting_nobg.png';
    return '/numayer/standing_final_nobg.png';
  };

  const renderHome = () => (
    <div className="home-bg" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', position: 'relative' }}>
      {/* IMPROVED HOME BLUR AND HIGHER POSITION */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.2 }} style={{ position: 'absolute', top: '5%', zIndex: 0, filter: 'blur(4px)' }}>
        <img src="/numayer/standing_final_nobg.png" style={{ width: '600px', pointerEvents: 'none' }} />
      </motion.div>

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <motion.h1 className="title-text" style={{ fontSize: '6rem', marginBottom: '0rem' }}>NUMAYER'S NIGHTMARE</motion.h1>
        <div style={{ fontSize: '1.5rem', marginBottom: '4rem', letterSpacing: '12px', fontFamily: 'Special Elite' }}>SKETCHBOOK EDITION</div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '400px' }}>
          <button className="sketch-button" style={{ fontSize: '2.2rem', justifyContent: 'center' }} onClick={() => navigateTo('game')}>
            <span className="finger-left">☞</span> CONTINUE <span className="finger-right">☞</span>
          </button>
          <div style={{ display: 'flex', gap: '15px' }}>
            <button className="sketch-button" style={{ flex: 1, fontSize: '1.2rem', justifyContent: 'center' }} onClick={() => navigateTo('closet')}>CLOSET</button>
            <button className="sketch-button" style={{ flex: 1, fontSize: '1.2rem', justifyContent: 'center' }} onClick={() => navigateTo('credits')}>CREDITS</button>
          </div>
        </div>
      </div>

      <div className="sketch-border patch-notes">
        <h4>NOTE: BG REMOVED</h4>
        <p>Switched to transparent Numayer assets. Fixed weapon icon transparency. Restored home blur and raised positioning. Much cleaner!</p>
      </div>
    </div>
  );

  const renderCloset = () => (
    <div className="home-bg" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '40px' }}>
      <h2 className="title-text" style={{ fontSize: '3rem', marginBottom: '30px' }}>NUMAYER'S CLOSET</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '25px', maxWidth: '800px' }}>
        {PHOTOS.map(p => {
          const isUnlocked = personalTouches >= p.unlockAt;
          return (
            <div key={p.id} className="sketch-border" style={{ padding: '15px', display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'white' }}>
              <div style={{ width: '180px', height: '180px', overflow: 'hidden', position: 'relative', marginBottom: '10px' }}>
                <img src={p.src} className="target-image" style={{ width: '100%', height: '100%', objectFit: 'contain', filter: isUnlocked ? 'none' : 'blur(15px) grayscale(1)' }} />
              </div>
              <div style={{ fontFamily: 'Special Elite', fontSize: '1.1rem' }}>{isUnlocked ? p.label : `Unlocks at ${p.unlockAt}`}</div>
            </div>
          );
        })}
      </div>
      <button className="sketch-button" style={{ marginTop: '40px' }} onClick={() => navigateTo('home')}>BACK</button>
    </div>
  );

  const renderGame = () => {
    const nextMilestone = Math.pow(10, Math.floor(Math.log10(personalTouches || 1)) + 1);
    const progress = (personalTouches / nextMilestone) * 100;

    return (
      <div className="home-bg" style={{ width: '100%', height: '100%', position: 'relative' }}>
        <div className="progress-container">
           <div className="title-text" style={{ fontSize: '1.8rem' }}>{activity === 'battle' ? 'BATTLE MODE' : activity === 'craft' ? 'CRAFTING MODE' : "NUMAYER'S SUFFERING"}</div>
           <div className="progress-bar-wrapper">
             <div className="progress-fill" style={{ width: `${progress}%` }}></div>
           </div>
           <div style={{ fontSize: '1.1rem', fontFamily: 'Special Elite' }}>{personalTouches.toLocaleString()} / {nextMilestone.toLocaleString()}</div>
        </div>

        <div className="cps-counter">CPS: {cps} | POWER: {currentWeapon.power}</div>

        <div className="sketch-border info-panel" style={{ top: '100px', left: '40px' }}>
           <div className="stat-label">WORLD TOUCHES</div>
           <div className="stat-value">{(personalTouches + 107047).toLocaleString()}</div>
        </div>

        <div className="sketch-border info-panel" style={{ top: '100px', right: '40px' }}>
           <div className="stat-label">PERSONAL RECORD</div>
           <div className="stat-value">{personalTouches.toLocaleString()}</div>
        </div>

        <button className="sketch-button" style={{ position: 'absolute', top: 20, right: 20, padding: '5px 15px' }} onClick={() => { navigateTo('home'); setSessionClicks(0); }}>EXIT</button>

        <div style={{ position: 'absolute', top: '55%', left: '50%', transform: 'translate(-50%, -50%)' }}>
          <div style={{ position: 'relative' }}>
            <motion.div animate={animVariant} transition={{ type: 'spring', stiffness: 600, damping: 10 }} onClick={handleTouch} style={{ cursor: 'pointer' }}>
              <img src={getTargetImage()} alt="Numayer" className="target-image" />
            </motion.div>

            <AnimatePresence>
              {thought && (
                <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }} className="sketch-border speech-bubble" style={{ left: thought.x, top: thought.y }}>
                  {thought.text}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {floatingDamage.map(d => (
                <motion.div key={d.id} initial={{ opacity: 1, y: 0, x: d.x }} animate={{ opacity: 0, y: -220 }} className="floating-number" style={{ top: '20%', left: '35%' }}>
                  -{d.val}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="bottom-nav">
          <button className={`sketch-button ${activity === 'adventure' ? 'sketch-border' : ''}`} onClick={() => handleActivityChange('adventure')}>🌀 ADVENTURE</button>
          <button className={`sketch-button ${activity === 'craft' ? 'sketch-border' : ''}`} onClick={() => handleActivityChange('craft')}>📖 CRAFT</button>
          <button className={`sketch-button ${activity === 'battle' ? 'sketch-border' : ''}`} onClick={() => handleActivityChange('battle')}>⚔️ BATTLE</button>
        </div>

        <div className="weapon-bar">
          {WEAPONS.map(w => {
            const unlocked = personalTouches >= w.unlockAt;
            return (
              <div 
                key={w.id} 
                onClick={() => unlocked && selectWeapon(w)}
                className={`weapon-slot sketch-border ${unlocked ? '' : 'locked'} ${currentWeapon.id === w.id ? 'active' : ''}`}
              >
                {unlocked ? <img src={w.icon} className="weapon-icon-img" /> : '🔒'}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ width: '100%', height: '100%', background: 'white' }}>
      <div style={{ position: 'relative', zIndex: 10, height: '100%' }}>
        {screen === 'home' && renderHome()}
        {screen === 'game' && renderGame()}
        {screen === 'closet' && renderCloset()}
        {screen === 'credits' && (
          <div className="home-bg" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <div className="sketch-border" style={{ padding: '60px', textAlign: 'center', background: 'white' }}>
              <h2 className="title-text" style={{ fontSize: '3rem' }}>THE BRAIN TRUST</h2>
              <p style={{ fontSize: '1.5rem', margin: '10px 0' }}>VICTIM: NUMAYER</p>
              <p style={{ fontSize: '1.5rem', margin: '10px 0' }}>ART: CARTOON NUMAYER</p>
              <p style={{ fontSize: '1.5rem', margin: '10px 0' }}>CODING: NASEEB</p>
              <button className="sketch-button" style={{ margin: '30px auto' }} onClick={() => navigateTo('home')}>GO BACK</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
