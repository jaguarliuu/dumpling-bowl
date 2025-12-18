import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BowlIcon } from './icons/BowlIcon';
import { DumplingIcon } from './icons/DumplingIcon';
import { Dumpling, SoupTheme } from '../types';
import { cn } from '../lib/utils';
import { RefreshCw } from 'lucide-react';

interface DumplingBowlProps {
  dumplings: Dumpling[];
  theme: SoupTheme;
  onDumplingClick: (dumpling: Dumpling) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const DumplingBowl: React.FC<DumplingBowlProps> = ({
  dumplings,
  theme,
  onDumplingClick,
  onRefresh,
  isLoading
}) => {
  const [hoveredDumplingId, setHoveredDumplingId] = useState<string | null>(null);

  return (
    <div className="relative w-full max-w-[320px] md:max-w-[400px] aspect-square mx-auto flex items-center justify-center">
      {/* Bowl Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        {/* The Bowl SVG */}
        <BowlIcon 
          className={cn(
            "w-full h-full absolute inset-0 z-0 transition-colors duration-500",
            theme === 'clear' ? "text-theme-clear" : "text-theme-sour"
          )} 
        />
        
        {/* Soup Surface */}
        <motion.div 
          className={cn(
            "absolute inset-[10%] rounded-full opacity-80 z-0 transition-colors duration-500",
            theme === 'clear' ? "bg-blue-50" : "bg-red-50"
          )}
          animate={{
            scale: [1, 1.02, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        {/* Dumplings */}
        <div className="absolute inset-0 z-10 flex items-center justify-center overflow-visible">
          <AnimatePresence mode="wait">
            {!isLoading && (
              <motion.div 
                key={dumplings.length > 0 ? dumplings[0].id : 'empty'}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative w-[70%] h-[70%]"
              >
                {dumplings.map((dumpling, index) => {
                  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
                  const r = Math.sqrt(index + 1) / Math.sqrt(Math.min(dumplings.length, 20) + 1);
                  const angle = index * goldenAngle;
                  
                  const radius = r * 35; 
                  const x = 50 + Math.cos(angle) * radius;
                  const y = 50 + Math.sin(angle) * radius;
                  
                  const rotate = Math.random() * 360;
                  
                  return (
                    <motion.div
                      key={dumpling.id}
                      className="absolute w-10 h-10 md:w-14 md:h-14 cursor-pointer flex items-center justify-center"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        zIndex: 20 + index,
                        x: "-50%",
                        y: "-50%"
                      }}
                      initial={{ opacity: 0, scale: 0.9, rotate: rotate }}
                      animate={{ 
                        opacity: 1, 
                        scale: 1,
                        rotate: rotate
                      }}
                      transition={{
                        delay: index * 0.05,
                        duration: 0.5
                      }}
                      whileHover={{ 
                        scale: 1.1, // Slightly reduced scale for pickup
                        zIndex: 100,
                        rotate: 0,
                        y: -10, // Lift up effect
                        transition: { duration: 0.2 }
                      }}
                      onHoverStart={() => setHoveredDumplingId(dumpling.id)}
                      onHoverEnd={() => setHoveredDumplingId(null)}
                      onClick={() => onDumplingClick(dumpling)}
                      // Removed drag props
                    >
                      <DumplingIcon className="w-full h-full text-white drop-shadow-md" />
                      
                      {/* Chopsticks appear on hover */}
                      <AnimatePresence>
                        {hoveredDumplingId === dumpling.id && (
                          <motion.div
                            initial={{ opacity: 0, y: -20, rotate: 10 }}
                            animate={{ opacity: 1, y: 0, rotate: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="absolute -top-12 left-1/2 -translate-x-1/2 w-4 h-20 pointer-events-none"
                            style={{ zIndex: 101 }}
                          >
                             {/* Chopstick 1 */}
                             <div className="absolute left-[-5px] top-0 w-1 h-24 bg-[#5D4037] rounded-full origin-bottom rotate-[-5deg]" />
                             {/* Chopstick 2 */}
                             <div className="absolute right-[-5px] top-0 w-1 h-24 bg-[#5D4037] rounded-full origin-bottom rotate-[5deg]" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Steam Animation */}
        <div className="absolute -top-10 w-full h-20 pointer-events-none z-20 flex justify-center space-x-4 opacity-50">
           {[1, 2, 3].map(i => (
             <motion.div
                key={i}
                className="w-2 h-10 bg-white blur-md rounded-full"
                animate={{
                  y: [-10, -40],
                  opacity: [0, 0.5, 0],
                  scaleY: [0.5, 1.5]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.6,
                  ease: "easeOut"
                }}
             />
           ))}
        </div>
      </div>

      {/* Refresh Button Area */}
      <motion.button
        className="absolute bottom-4 right-4 bg-white rounded-full p-3 shadow-lg border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors z-30"
        onClick={onRefresh}
        disabled={isLoading}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.1, rotate: 180 }}
      >
        <RefreshCw className={cn("w-6 h-6", isLoading && "animate-spin")} />
      </motion.button>
    </div>
  );
};
