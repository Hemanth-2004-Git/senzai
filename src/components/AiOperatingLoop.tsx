import { motion } from 'framer-motion';
import React, { useRef, useState } from 'react';
import './AiOperatingLoop.css';

const CARDS = [
  { id: '01', title: 'Decide', angle: 0 },
  { id: '02', title: 'Design', angle: 72 },
  { id: '03', title: 'Accelerate', angle: 144 },
  { id: '04', title: 'Govern', angle: 216 },
  { id: '05', title: 'Reuse', angle: 288 },
];

const RADIUS = 38; // 38% radius to fit within 100% container



export const AiOperatingLoop: React.FC = () => {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);



  return (
    <section className="loop-section" id="loop" data-stage-id="loop">
      {/* Background Ambience */}
      <div className="loop-bg-ambient"></div>
      <div className="loop-grid-bg"></div>



      <div className="loop-container-inner">
        {/* Cinematic Header Reveal */}
        <motion.div 
          className="loop-header"
          initial={{ opacity: 0, filter: 'blur(10px)', y: 40 }}
          whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          viewport={{ once: true, margin: '-10%' }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="loop-eyebrow">
            <span className="dot"></span>
            THE SENZAI LOOP
          </div>
          <h2 className="loop-title">One continuous operating loop<br/>from demand to delivery.</h2>
          <p className="loop-lede">
            SENZAI centralizes intake, portfolio governance, blueprinting, factory execution, and reusable AI assets in one controlled system. Five stages. One ring of governance around all of them.
          </p>
        </motion.div>

        {/* The Living Loop Visualization */}
        <div className="loop-visualizer">
          
          {/* Animated SVG Ring */}
          <svg className="loop-svg-ring" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="energyGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8B5CF6" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#60A5FA" />
              </linearGradient>
              <filter id="glowBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Base track */}
            <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="rgba(112, 145, 230, 0.12)" strokeWidth="0.3" />
            
            {/* Energy Beam */}
            <motion.circle 
              cx="50" cy="50" r={RADIUS} 
              fill="none" 
              stroke="url(#energyGlow)" 
              strokeWidth="0.8" 
              strokeLinecap="round"
              strokeDasharray="40 200" // 2 * PI * 38 = ~238 circumference
              initial={{ strokeDashoffset: 238 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "linear"
              }}
              style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }} // start at top
            />
          </svg>

          {/* AI Core */}
          <div className="ai-core-container">
            <div className="ai-core-glow"></div>
            <div className="ai-core-ring ring-1"></div>
            <div className="ai-core-ring ring-2"></div>
            <div className="ai-core-center">
              <div className="ai-core-pulse"></div>
            </div>
          </div>

          {/* Nodes (Cards) */}
          {CARDS.map((card, i) => {
            // Convert angle to radians and calculate positions
            // 0 angle is top (Decide). Standard trig: 0 is right. 
            // So we subtract 90 degrees (Math.PI/2) from the angle.
            const rad = (card.angle - 90) * (Math.PI / 180);
            const x = 50 + RADIUS * Math.cos(rad);
            const y = 50 + RADIUS * Math.sin(rad);

            // Card Reveal Delay: 0 -> 0s, 1 -> 0.12s, 2 -> 0.24s...
            const delay = i * 0.12;

            return (
              <motion.div
                key={card.id}
                className="loop-card-wrapper"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                }}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-20%' }}
                transition={{ duration: 0.8, delay: delay, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setHoveredCard(i)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <motion.div 
                  className={`loop-card ${hoveredCard === i ? 'hovered' : ''}`}
                  whileHover={{
                    y: -10,
                    rotateX: 6,
                    rotateY: 4,
                    scale: 1.05
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <div className="card-shimmer"></div>
                  <div className="card-glow"></div>
                  <div className="loop-card-n">{card.id}</div>
                  <div className="loop-card-t">{card.title}</div>
                  
                  {hoveredCard === i && (
                    <motion.div 
                      className="card-status-metrics"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="status-line">
                        <span className="dot active"></span> STATUS: ACTIVE
                      </div>
                      <div className="status-line dim">SYNCING...</div>
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
