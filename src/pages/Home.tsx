import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DumplingBowl } from '../components/DumplingBowl';
import { Dumpling, SoupTheme } from '../types';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { Plus, Gift, History } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getUnlockedDumplings } from '../lib/storage';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState<SoupTheme>('clear');
  const [viewMode, setViewMode] = useState<'public' | 'history'>('public'); // Toggle view
  const [dumplings, setDumplings] = useState<Dumpling[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchDumplings();
  }, [theme, viewMode]); // Re-fetch when theme or view mode changes

  const fetchDumplings = async () => {
    setIsLoading(true);
    try {
      let query = supabase.from('dumplings').select('*');

      if (viewMode === 'public') {
        // Public mode: Filter by theme and delivery type
        query = query.eq('theme', theme).eq('delivery_type', 'public').order('created_at', { ascending: false }).limit(50);
      } else {
        // History mode: Show ALL unlocked dumplings regardless of theme
        // Fetch unlocked dumplings from local storage IDs
        const unlockedIds = getUnlockedDumplings();
        if (unlockedIds.length === 0) {
          setDumplings([]);
          setIsLoading(false);
          return;
        }
        query = query.in('id', unlockedIds).order('received_at', { ascending: false });
      }
      
      const { data, error } = await query;
      
      console.log(`Fetching ${viewMode} dumplings for theme:`, theme);
      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      if (data) {
        // For public, shuffle. For history, maybe keep order? Let's shuffle for the bowl effect.
        const shuffled = data.sort(() => 0.5 - Math.random());
        setDumplings(shuffled.slice(0, 20));
      }
    } catch (error) {
      console.error('Error fetching dumplings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchDumplings();
  };

  const handleDumplingClick = (dumpling: Dumpling) => {
    navigate(`/dumpling/${dumpling.id}`);
  };

  return (
    <Layout className="justify-center items-center relative">
      <div className="w-full flex flex-col items-center space-y-8 z-10">
        
        {/* Header / Title */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-primary tracking-wide">
            {viewMode === 'public' ? '冬至饺子铺' : '我的饺子碗'}
          </h1>
          <p className="text-sm md:text-base text-text-light">
            {viewMode === 'public' 
              ? (theme === 'clear' ? '清汤：温暖与祝福' : '酸汤：思念与遗憾')
              : '这里收藏着你收到过的所有温暖'}
          </p>
        </motion.div>

        {/* View Mode Toggle (Floating or Top Right) */}
        <div className="absolute top-4 right-4 z-50">
           <button
             onClick={() => setViewMode(prev => prev === 'public' ? 'history' : 'public')}
             className={cn(
               "p-3 rounded-full shadow-md border-2 transition-all flex items-center gap-2",
               viewMode === 'history' 
                 ? "bg-orange-100 border-primary text-primary" 
                 : "bg-white border-gray-200 text-gray-500 hover:text-primary"
             )}
           >
             {viewMode === 'public' ? <History className="w-5 h-5" /> : <Gift className="w-5 h-5" />}
             <span className="text-sm font-bold hidden md:inline">
               {viewMode === 'public' ? '我的饺子' : '公共池'}
             </span>
           </button>
        </div>

        {/* Theme Switcher */}
        <div className="flex space-x-4">
          <button
            onClick={() => setTheme('clear')}
            className={cn(
              "w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all",
              theme === 'clear' 
                ? "bg-theme-clear border-blue-300 scale-110 shadow-md" 
                : "bg-white border-gray-200 opacity-60 hover:opacity-100"
            )}
            title="清汤"
          >
            <span className="text-xs">清</span>
          </button>
          <button
            onClick={() => setTheme('sour')}
            className={cn(
              "w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all",
              theme === 'sour' 
                ? "bg-theme-sour border-red-300 scale-110 shadow-md" 
                : "bg-white border-gray-200 opacity-60 hover:opacity-100"
            )}
            title="酸汤"
          >
            <span className="text-xs">酸</span>
          </button>
        </div>

        {/* The Bowl */}
        <DumplingBowl 
          dumplings={dumplings} 
          theme={theme}
          isLoading={isLoading}
          onRefresh={handleRefresh}
          onDumplingClick={handleDumplingClick}
        />

        {/* Action Buttons */}
        <div className="flex flex-col space-y-4 w-full max-w-xs pt-8">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/create')}
            className="w-full py-3 bg-primary text-white rounded-full shadow-lg flex items-center justify-center space-x-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            <span>包饺子</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/receive')}
            className="w-full py-3 bg-white text-primary border border-primary rounded-full shadow flex items-center justify-center space-x-2 font-medium"
          >
            <Gift className="w-5 h-5" />
            <span>兑换暗号</span>
          </motion.button>
        </div>

      </div>
    </Layout>
  );
};

export default Home;
