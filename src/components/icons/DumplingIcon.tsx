import React from 'react';
import { motion, SVGMotionProps } from 'framer-motion';

export const DumplingIcon: React.FC<SVGMotionProps<SVGSVGElement>> = (props) => {
  return (
    <motion.svg
      viewBox="0 0 100 70"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* 饺子主体：更饱满的元宝形状 */}
      <path
        d="M10 45 C 10 15, 30 0, 50 0 C 70 0, 90 15, 90 45 C 90 65, 10 65, 10 45 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      
      {/* 饺子褶皱：顶部波浪线 */}
      <path
        d="M20 15 Q 25 5, 30 15 Q 35 5, 40 15 Q 45 5, 50 15 Q 55 5, 60 15 Q 65 5, 70 15 Q 75 5, 80 15"
        fill="none"
        stroke="white" 
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.6"
      />
      
      {/* 底部阴影/立体感线条 */}
      <path
        d="M20 50 Q 50 60, 80 50"
        fill="none"
        stroke="black"
        strokeWidth="1"
        opacity="0.1"
        strokeLinecap="round"
      />
    </motion.svg>
  );
};
