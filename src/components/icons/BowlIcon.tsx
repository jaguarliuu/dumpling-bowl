import React from 'react';
import { motion, SVGMotionProps } from 'framer-motion';

export const BowlIcon: React.FC<SVGMotionProps<SVGSVGElement>> = (props) => {
  return (
    <motion.svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* 碗身阴影/立体感 */}
      <circle cx="100" cy="100" r="95" fill="#E5E5E5" opacity="0.3" />
      
      {/* 碗的外圈 */}
      <circle 
        cx="100" 
        cy="100" 
        r="90" 
        fill="currentColor" 
        stroke="currentColor" 
        strokeWidth="4"
      />
      
      {/* 汤面（稍小一点的圆） */}
      <circle 
        cx="100" 
        cy="100" 
        r="80" 
        fillOpacity="0.1"
        fill="white"
      />
    </motion.svg>
  );
};
