import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { DumplingIcon } from '../components/icons/DumplingIcon';
import { Dumpling } from '../types';
import { saveUnlockedDumpling } from '../lib/storage';

const ReceiveDumpling: React.FC = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hint, setHint] = useState<string | null>(null); // State to store hint
  const [foundDumpling, setFoundDumpling] = useState<Dumpling | null>(null);
  const [showErrorModal, setShowErrorModal] = useState(false); // New state for modal

  const handleSearch = async () => {
    if (!code.trim()) return;
    setIsLoading(true);
    setShowErrorModal(false);
    setHint(null);
    setFoundDumpling(null);

    try {
      // Encode code to base64 for matching (same logic as creation)
      // Must use TextEncoder for Unicode support (Chinese characters)
      const encoder = new TextEncoder();
      const data = encoder.encode(code.trim());
      const binary = Array.from(data, (byte) => String.fromCharCode(byte)).join('');
      const hash = btoa(binary);
      
      console.log('Searching Hash:', hash, 'for code:', code.trim());
      
      const { data: dumplingData, error } = await supabase
        .from('dumplings')
        .select('*')
        .eq('secret_code_hash', hash)
        .eq('delivery_type', 'private')
        .is('received_at', null)
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      if (!dumplingData) {
         // Trigger friendly modal instead of setting error text
         setShowErrorModal(true);
         return; // Stop execution
      }

      // Check expiry (48h)
      const createdAt = new Date(dumplingData.created_at).getTime();
      const now = new Date().getTime();
      const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
      
      if (hoursDiff > 48) {
        // Also use modal for expired, maybe with different text? 
        // For simplicity, reuse modal but maybe we can customize message later.
        // Let's just use the same "not found / invalid" modal for now to be warm.
        setShowErrorModal(true);
        return;
      }

      setFoundDumpling(dumplingData);
      
      if (dumplingData.secret_code_hint) {
        setHint(dumplingData.secret_code_hint);
      }

    } catch (err: any) {
      console.error('Error finding dumpling:', err);
      // Fallback for network errors
      setShowErrorModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReceive = async () => {
    if (!foundDumpling) return;
    setIsLoading(true);

    try {
      // Mark as received
      const { error } = await supabase
        .from('dumplings')
        .update({ received_at: new Date().toISOString() })
        .eq('id', foundDumpling.id);

      if (error) throw error;

      // Save to local storage history
      saveUnlockedDumpling(foundDumpling.id);

      // Navigate to detail
      navigate(`/dumpling/${foundDumpling.id}`);

    } catch (err) {
      console.error('Error receiving dumpling:', err);
      alert('接收失败，请重试');
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto w-full pb-20 px-4">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-orange-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-primary" />
          </button>
          <h1 className="text-2xl font-bold text-primary ml-2">兑换暗号</h1>
        </div>

        {/* Search Box */}
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-orange-100 mb-8">
          <div className="relative mb-4">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="输入神秘暗号..."
              className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-0 text-lg"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          <button
            onClick={handleSearch}
            disabled={isLoading || !code.trim()}
            className="w-full py-3 bg-primary text-white rounded-xl font-bold text-lg shadow-md hover:bg-orange-600 disabled:opacity-50 transition-colors flex items-center justify-center"
          >
            {isLoading ? "寻找中..." : "寻找饺子"}
          </button>
        </div>

        {/* Friendly Error Modal */}
        <AnimatePresence>
          {showErrorModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowErrorModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-orange-50 rounded-full flex items-center justify-center text-3xl">
                  🥟
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">哎呀，没找到饺子</h3>
                <p className="text-gray-500 mb-6">
                  可能是暗号记错了，或者这碗饺子已经被别人领走了。<br/>
                  要不再试一次？
                </p>
                <button
                  onClick={() => setShowErrorModal(false)}
                  className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-orange-600 transition-colors"
                >
                  我知道了
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Found Result Preview */}
        <AnimatePresence>
          {foundDumpling && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-6 rounded-3xl shadow-xl border-2 border-primary/20 text-center"
            >
              <div className="w-24 h-24 mx-auto mb-4 text-primary">
                <DumplingIcon className="w-full h-full" />
              </div>
              
              <h3 className="text-lg font-bold text-gray-800 mb-2">找到一碗饺子！</h3>
              
              {hint && (
                <div className="mb-4 text-sm text-gray-500 bg-gray-50 p-2 rounded-lg">
                   💡 提示: {hint}
                </div>
              )}

              <div className="bg-orange-50 p-4 rounded-xl mb-6">
                <p className="text-orange-800 font-serif text-lg">
                  "{foundDumpling.emotion_summary}"
                </p>
              </div>

              <button
                onClick={handleReceive}
                disabled={isLoading}
                className="w-full py-3 bg-primary text-white rounded-xl font-bold shadow-lg hover:bg-orange-600 transition-all active:scale-95"
              >
                确认接收
              </button>
              <p className="text-xs text-gray-400 mt-3">
                * 接收后暗号将立即失效
              </p>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
};

export default ReceiveDumpling;
