/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Globe, Palette, Cpu, Zap, Layout, ChevronRight } from 'lucide-react';
import { Service } from '../types';
import { LIQUID_TRANSITION, HOVER_LIFT } from '../lib/motion';

interface ServiceCardProps {
  key?: React.Key;
  service: Service;
  index: number;
}

export const ServiceCard = ({ service, index }: ServiceCardProps) => {
  const serviceIcons = { Globe, Palette, Cpu, Zap };
  const IconComponent = serviceIcons[service.icon as keyof typeof serviceIcons] || Layout;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ delay: index * 0.1, ...LIQUID_TRANSITION }}
      whileHover="hover"
      whileTap="tap"
      variants={HOVER_LIFT}
      className="group relative p-8 rounded-[2.5rem] bg-brand-royal/10 border border-white/5 hover:border-brand-accent/30 transition-shadow duration-500 hover:shadow-[0_0_50px_rgba(46,168,255,0.15)] overflow-hidden backdrop-blur-sm"
    >
      <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.1] transition-all group-hover:scale-110">
        <IconComponent size={140} />
      </div>
      
      <div className="flex justify-between items-start mb-10">
        <div className="w-16 h-16 rounded-2xl bg-brand-primary/20 flex items-center justify-center text-brand-cyan group-hover:scale-110 group-hover:accent-gradient group-hover:text-white transition-all ring-1 ring-white/10">
          <IconComponent size={32} />
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-accent/50">{service.toolName}</span>
      </div>
      
      <h3 className="text-2xl md:text-[1.7rem] font-display font-bold text-white mb-5 group-hover:text-brand-accent transition-colors leading-tight">
        {service.title}
      </h3>
      
      <p className="text-brand-mist/75 leading-relaxed text-base font-medium">
        {service.description}
      </p>
      
      <div className="mt-10 pt-10 border-t border-white/5 flex flex-col gap-6">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-brand-cyan/60 group-hover:text-brand-cyan transition-colors">
          <Zap size={14} />
          <span>Designed around your goals</span>
        </div>
        <a 
          href="https://wa.me/2348024646351?text=Hello%20BrandAs%20Media%2C%20I%27m%20interested%20in%20one%20of%20your%20services%20and%20would%20like%20to%20discuss%20my%20project." 
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-4 bg-white/5 hover:bg-brand-accent/20 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 group/btn border border-white/10"
        >
          <span>Discuss This Service</span>
          <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
        </a>
      </div>
    </motion.div>
  );
};
