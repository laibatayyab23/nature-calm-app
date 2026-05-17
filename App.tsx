import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  Search, 
  Settings2, 
  Moon, 
  Sun, 
  Wind, 
  Heart, 
  Home as HomeIcon,
  User as UserIcon,
  Play,
  Volume2
} from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SOUNDS, Sound } from './constants/sounds';
import { soundEngine } from './lib/soundEngine';
import { SoundCard } from './components/SoundCard';
import { BreathingExercise } from './components/BreathingExercise';
import { SoundMixer } from './components/SoundMixer';
import { cn } from './lib/utils';

const Navigation = ({ 
  activeTab, 
  setActiveTab 
}: { 
  activeTab: string; 
  setActiveTab: (t: string) => void 
}) => {
  return (
    <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-surface/80 backdrop-blur-2xl border border-border rounded-full py-3 px-6 z-40 flex items-center gap-8 shadow-2xl">
      {[
        { id: 'home', icon: HomeIcon },
        { id: 'breathing', icon: Wind },
        { id: 'favorites', icon: Heart },
        { id: 'profile', icon: UserIcon }
      ].map(({ id, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setActiveTab(id)}
          className={cn(
            "p-2 rounded-full transition-all duration-300 relative",
            activeTab === id ? "text-accent" : "text-text-dim hover:text-text"
          )}
        >
          <Icon size={24} />
          {activeTab === id && (
            <motion.div 
              layoutId="nav-glow"
              className="absolute inset-0 bg-accent/20 blur-lg rounded-full -z-10"
            />
          )}
        </button>
      ))}
    </nav>
  );
};

const HomeScreen = () => {
  const [activeLevels, setActiveLevels] = useState<Map<string, number>>(new Map());
  const [isMixerOpen, setIsMixerOpen] = useState(false);
  const [filters, setFilters] = useState<string>('All');
  const [mood, setMood] = useState<string | null>(null);

  const categories = ['All', 'Rain', 'Forest', 'Ocean', 'Wind', 'Night', 'Fire'];
  const moods = [
    { name: 'Stressed', recommendation: ['Rain', 'Forest'] },
    { name: 'Anxious', recommendation: ['Ocean', 'Night'] },
    { name: 'Tired', recommendation: ['Rain', 'Night'] },
    { name: 'Unfocused', recommendation: ['Wind', 'Forest'] },
    { name: 'Calm', recommendation: ['All'] }
  ];

  const toggleSound = (soundId: string) => {
    if (activeLevels.has(soundId)) {
      soundEngine.stop(soundId);
    } else {
      soundEngine.play(soundId, 0.5);
    }
    setActiveLevels(soundEngine.getActiveLevels());
  };

  const handleVolumeChange = (soundId: string, volume: number) => {
    soundEngine.setVolume(soundId, volume);
    setActiveLevels(soundEngine.getActiveLevels());
  };

  const handleStopAll = () => {
    soundEngine.stopAll();
    setActiveLevels(new Map());
  };

  const filteredSounds = SOUNDS.filter(s => {
    if (filters !== 'All' && s.category !== filters) return false;
    if (mood) {
      const moodRec = moods.find(m => m.name === mood)?.recommendation;
      if (moodRec && !moodRec.includes('All') && !moodRec.includes(s.category)) return false;
    }
    return true;
  });

  const lastSound = SOUNDS.find(s => s.id === [...activeLevels.keys()].pop());

  return (
    <div className="pb-32 px-6 max-w-6xl mx-auto pt-8">
      {/* Bento Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-min">
        
        {/* Header/Hero Card */}
        <div className="md:col-span-3 bento-card min-h-[300px] flex flex-col justify-end p-8 border-none bg-accent/5 backdrop-blur-3xl overflow-hidden group">
          <div className="absolute inset-0 z-0">
             <img 
               src={lastSound?.thumbnailUrl || 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=800'} 
               className="w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-1000" 
               alt="" 
             />
             <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
          </div>
          
          <div className="relative z-10">
            <span className="text-accent font-serif italic text-xl mb-2 block">Currently</span>
            <h1 className="text-4xl md:text-6xl font-light text-text mb-4">
              {lastSound ? lastSound.name : 'Choose a sound to start'}
            </h1>
            <p className="text-text-dim max-w-md">
              {lastSound ? lastSound.description : 'Welcome to your personal sanctuary. Select from our sound library below or choose a mood to get started.'}
            </p>
          </div>
          
          <button 
            onClick={() => setIsMixerOpen(true)}
            className="absolute top-6 right-6 p-4 bento-card bg-white/5 border-white/5 text-text-dim hover:text-accent transition-colors z-20"
          >
            <Settings2 size={24} />
            {activeLevels.size > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full text-[10px] flex items-center justify-center font-bold text-bg border-2 border-bg">
                {activeLevels.size}
              </span>
            )}
          </button>
        </div>

        {/* Mood Bento Card */}
        <div className="md:col-span-1 bento-card flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-[0.2em] text-text-dim font-medium">Your Mood</h2>
          <div className="flex flex-col gap-2">
            {moods.map((m) => (
              <button
                key={m.name}
                onClick={() => setMood(mood === m.name ? null : m.name)}
                className={cn(
                  "px-4 py-3 rounded-2xl text-sm transition-all duration-300 border text-left",
                  mood === m.name 
                    ? "bg-accent/20 border-accent/40 text-accent" 
                    : "bg-white/5 border-white/5 text-text-dim hover:bg-white/10"
                )}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main Sound Grid */}
        <div className="md:col-span-4 mt-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-light text-text">Nature Library</h2>
            <div className="flex gap-2 items-center">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setFilters(c)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-medium transition-all",
                    filters === c ? "bg-accent text-bg" : "bg-white/5 text-text-dim hover:bg-white/10"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredSounds.map((sound, idx) => (
                <motion.div
                  key={sound.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <SoundCard 
                    sound={sound}
                    isPlaying={activeLevels.has(sound.id)}
                    onToggle={() => toggleSound(sound.id)}
                    volume={activeLevels.get(sound.id) || 0.5}
                    onVolumeChange={(v) => handleVolumeChange(sound.id, v)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <SoundMixer 
        isOpen={isMixerOpen}
        onClose={() => setIsMixerOpen(false)}
        activeSounds={activeLevels}
        onVolumeChange={handleVolumeChange}
        onStop={toggleSound}
        onStopAll={handleStopAll}
      />
    </div>
  );
};

const AuthScreen = () => {
  const { signInWithGoogle } = useAuth();
  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 bg-[#0a0f0d]">
        <div className="absolute top-1/4 -left-1/4 w-[100%] h-[100%] bg-emerald-900/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 -right-1/4 w-[100%] h-[100%] bg-blue-900/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 text-center max-w-sm px-6">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 1 }}
        >
          <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-[40px] flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
            <Wind className="text-emerald-400" size={48} />
          </div>
          <h1 className="text-5xl font-light text-white mb-4 tracking-tight">Nature <span className="font-normal italic">Calm</span></h1>
          <p className="text-white/40 font-light mb-12 text-lg leading-relaxed">
            Finding peace in nature, anywhere you go. Experience immersive silence and serene soundscapes.
          </p>

          <button 
            onClick={signInWithGoogle}
            className="w-full py-5 rounded-[24px] bg-white text-neutral-950 font-medium flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl hover:bg-emerald-50"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="" />
            Continue with Google
          </button>
          
          <p className="mt-8 text-white/20 text-xs tracking-widest uppercase">
            Relaxation for the modern world
          </p>
        </motion.div>
      </div>
    </div>
  );
};

const UserProfile = () => {
  const { user, logout } = useAuth();
  return (
    <div className="px-6 py-12">
      <div className="text-center mb-12">
        <div className="w-32 h-32 mx-auto rounded-[48px] overflow-hidden border-2 border-white/10 p-1 mb-6">
          <img src={user?.photoURL || ''} alt="" className="w-full h-full object-cover rounded-[42px]" />
        </div>
        <h2 className="text-2xl font-light text-white">{user?.displayName}</h2>
        <p className="text-white/40">{user?.email}</p>
      </div>

      <div className="space-y-4">
        {[
          { icon: Heart, label: 'Your Favorites', value: '8 Sounds' },
          { icon: Settings2, label: 'Preferences', value: 'Dark Mode' },
          { icon: Moon, label: 'Sleep Settings', value: 'Auto-timer off' }
        ].map((item) => (
          <button key={item.label} className="w-full p-6 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-between group transition-all hover:bg-white/10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl group-hover:text-emerald-400 transition-colors">
                <item.icon size={20} />
              </div>
              <div className="text-left">
                <p className="text-white font-medium">{item.label}</p>
                <p className="text-white/30 text-xs">{item.value}</p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/20">
              <Play size={14} fill="currentColor" />
            </div>
          </button>
        ))}
      </div>

      <button 
        onClick={logout}
        className="mt-12 w-full py-4 text-red-400/60 hover:text-red-400 transition-all font-medium border border-red-400/10 rounded-2xl"
      >
        Sign Out
      </button>
    </div>
  );
};

const MainApp = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('home');

  if (!user) return <AuthScreen />;

  return (
    <div className="min-h-screen bg-[#070b09] relative selection:bg-emerald-500/30">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none transition-opacity duration-1000">
        <div className="absolute top-0 right-0 w-[80%] h-[80%] bg-emerald-950/20 blur-[150px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[50%] h-[50%] bg-blue-950/10 blur-[150px] rounded-full" />
      </div>

      <AnimatePresence mode="wait">
        <motion.main
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="relative z-10 max-w-lg mx-auto"
        >
          {activeTab === 'home' && <HomeScreen />}
          {activeTab === 'breathing' && <BreathingExercise onClose={() => setActiveTab('home')} />}
          {activeTab === 'profile' && <UserProfile />}
          {activeTab === 'favorites' && (
            <div className="p-12 text-center text-white/20">
              <Heart size={64} className="mx-auto mb-6 opacity-10" />
              <p>Add sounds to your favorites to see them here.</p>
            </div>
          )}
        </motion.main>
      </AnimatePresence>

      {activeTab !== 'breathing' && (
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
