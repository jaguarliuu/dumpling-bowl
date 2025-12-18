import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DumplingIcon } from '../components/icons/DumplingIcon';
import { Dumpling } from '../types';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Share2, Quote } from 'lucide-react';
import { cn } from '../lib/utils';

const INGREDIENT_NAMES: Record<string, string> = {
  pork: '猪肉', beef: '牛肉', mutton: '羊肉',
  cabbage: '白菜', leek: '韭菜', mushroom: '香菇',
  shrimp: '虾仁', corn: '玉米', egg: '鸡蛋'
};

const DumplingDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [dumpling, setDumpling] = useState<Dumpling | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDumpling(id);
    }
  }, [id]);

  const fetchDumpling = async (dumplingId: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('dumplings')
        .select('*')
        .eq('id', dumplingId)
        .single();

      if (error) throw error;
      setDumpling(data);
    } catch (err) {
      console.error('Error fetching dumpling:', err);
      setError('找不到这只饺子，可能已经被吃掉了...');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async () => {
    if (!dumpling || isLiking) return;
    setIsLiking(true);

    // Optimistic update
    setDumpling(prev => prev ? { ...prev, likes: (prev.likes || 0) + 1 } : null);

    try {
      const { error } = await supabase
        .from('dumplings')
        .update({ likes: (dumpling.likes || 0) + 1 })
        .eq('id', dumpling.id);
      
      if (error) throw error;
    } catch (err) {
      console.error('Error liking dumpling:', err);
      // Revert on error
      setDumpling(prev => prev ? { ...prev, likes: (prev.likes || 1) - 1 } : null);
    } finally {
      setIsLiking(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <DumplingIcon className="w-16 h-16 text-primary/50" />
          </motion.div>
        </div>
      </Layout>
    );
  }

  if (error || !dumpling) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4">
          <div className="text-6xl">🥟❓</div>
          <h2 className="text-xl font-bold text-gray-700">{error || '饺子不见了'}</h2>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-primary text-white rounded-full font-bold shadow-md hover:bg-orange-600 transition-colors"
          >
            回到饺子铺
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto pb-20 px-4">
        {/* Navigation */}
        <button 
          onClick={() => navigate(-1)} 
          className="mb-6 p-2 hover:bg-white/50 rounded-full transition-colors inline-flex items-center text-gray-600"
        >
          <ArrowLeft className="w-5 h-5 mr-1" /> 返回
        </button>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden border border-orange-100 relative"
        >
          {/* Decorative Background Pattern */}
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-orange-50 to-white z-0" />
          
          <div className="relative z-10 p-8 flex flex-col items-center text-center">
            
            {/* Dumpling Visual */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="w-32 h-32 mb-6 text-primary drop-shadow-lg"
            >
              <DumplingIcon className="w-full h-full" />
            </motion.div>

            {/* AI Emotion Summary */}
            <div className="mb-8 w-full">
              <div className="flex justify-center mb-2">
                <Quote className="w-6 h-6 text-orange-300 fill-orange-100 rotate-180" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 font-serif leading-relaxed px-4">
                {dumpling.emotion_summary || "..."}
              </h2>
              <div className="flex justify-center mt-2">
                <Quote className="w-6 h-6 text-orange-300 fill-orange-100" />
              </div>
            </div>

            {/* Divider */}
            <div className="w-16 h-1 bg-orange-100 rounded-full mb-8" />

            {/* Ingredients & Method */}
            <div className="flex gap-2 mb-8 flex-wrap justify-center">
               <span className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm font-medium border border-orange-100">
                {dumpling.cooking_method === 'boiled' ? '水饺' : dumpling.cooking_method === 'steamed' ? '蒸饺' : '煎饺'}
              </span>
              {dumpling.ingredients.map(ing => (
                <span key={ing} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm border border-gray-200">
                  {INGREDIENT_NAMES[ing] || ing}
                </span>
              ))}
            </div>

            {/* Full Content */}
            <div className="bg-gray-50 p-6 rounded-2xl w-full text-left mb-8">
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {dumpling.display_content || dumpling.content}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-4 w-full max-w-xs">
              <button
                onClick={handleLike}
                className={cn(
                  "flex-1 py-3 rounded-full flex items-center justify-center gap-2 transition-all active:scale-95",
                  "bg-red-50 text-red-500 hover:bg-red-100"
                )}
              >
                <Heart className={cn("w-5 h-5", dumpling.likes > 0 && "fill-current")} />
                <span className="font-bold">{dumpling.likes || 0}</span>
              </button>
              
              <button
                onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('链接已复制，快去分享给朋友吧！');
                }}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-full flex items-center justify-center gap-2 hover:bg-gray-200 transition-all active:scale-95"
              >
                <Share2 className="w-5 h-5" />
                <span className="font-bold">分享</span>
              </button>
            </div>

          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default DumplingDetails;
