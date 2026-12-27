import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, MessageCircle, Sparkles, Lock, Clock, Globe, Cpu, Layout, BookOpen, Heart } from 'lucide-react';
import { Project } from '../types';
import { LIQUID_TRANSITION, BLUR_REVEAL_VARIANTS, STAGGER_CONTAINER, FADE_UP_VARIANTS } from '../lib/motion';

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

export const ProjectModal = ({ project, onClose }: ProjectModalProps) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-10">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-brand-deep/90 backdrop-blur-2xl"
      />
      
      <motion.div 
        variants={BLUR_REVEAL_VARIANTS}
        initial="hidden"
        animate="visible"
        exit="hidden"
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} project details`}
        className="relative w-full max-w-6xl bg-brand-deep border border-white/10 rounded-[4rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <button
          aria-label="Close project details"
          onClick={onClose}
          className="absolute top-8 right-8 z-10 p-4 rounded-full bg-black/50 text-white hover:bg-brand-accent transition-all duration-500 backdrop-blur-md border border-white/10"
        >
          <X size={24} />
        </button>

        <div className="flex flex-col lg:flex-row h-full">
          {/* Visual Side */}
          <div className="lg:w-1/2 relative bg-brand-royal/10 min-h-[400px] lg:min-h-full">
            <div className="absolute inset-0 w-full h-full min-h-[400px] flex items-center justify-center p-10 bg-[radial-gradient(circle_at_center,_rgba(46,168,255,0.16)_0%,_transparent_70%)]">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-8 rounded-3xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent">
                  {project.visualType === 'website' ? <Globe size={44} /> :
                   project.visualType?.includes('ai') ? <Cpu size={44} /> :
                   project.visualType === 'education-tech' ? <BookOpen size={44} /> :
                   project.visualType === 'personalized-experience' ? <Heart size={44} /> :
                   <Layout size={44} />}
                </div>
                <p className="text-brand-cyan text-[10px] font-black uppercase tracking-[0.3em] mb-3">{project.category}</p>
                <h3 className="text-2xl font-display font-bold text-white">{project.title}</h3>
                <p className="mt-3 text-sm text-brand-mist/40">Project preview image coming soon.</p>
              </div>
            </div>
            {project.image && (
              <motion.img
                initial={{ scale: 1.1, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.9 }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                src={project.image}
                alt={`Project preview: ${project.title}`}
                width={1200}
                height={800}
                loading="eager"
                decoding="async"
                onError={(event) => { event.currentTarget.style.display = 'none'; }}
                className="absolute inset-0 z-[1] w-full h-full min-h-[400px] lg:min-h-full object-cover transition-all duration-1000"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-transparent to-transparent lg:bg-gradient-to-r pointer-events-none" />
          </div>

          {/* Content Side */}
          <div className="lg:w-1/2 p-12 sm:p-20 flex flex-col justify-center">
            <motion.div
              variants={STAGGER_CONTAINER}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={FADE_UP_VARIANTS} className="inline-flex items-center gap-4 px-6 py-2 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-[10px] font-black uppercase tracking-[0.4em] mb-12">
                <Sparkles size={14} />
                <span>Project Case Study</span>
              </motion.div>
              
              <motion.h2 variants={FADE_UP_VARIANTS} className="text-5xl md:text-6xl font-display font-bold text-white mb-8 italic tracking-tighter leading-none">
                {project.title}
              </motion.h2>
              
              <motion.div variants={FADE_UP_VARIANTS} className="flex flex-wrap gap-3 mb-10">
                <span className="px-5 py-2 rounded-full bg-white/[0.03] border border-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-brand-mist/40 italic">
                  {project.category}
                </span>
                <span className="px-5 py-2 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-[9px] font-black uppercase tracking-[0.2em] text-brand-primary italic">
                  {project.status}
                </span>
              </motion.div>

              <motion.p variants={FADE_UP_VARIANTS} className="text-xl text-brand-mist/40 mb-12 leading-relaxed italic font-medium">
                "{project.shortDescription}"
              </motion.p>
              
              <div className="space-y-12 mb-16">
                <motion.div variants={FADE_UP_VARIANTS} className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-accent mb-6">The Challenge</h4>
                    <p className="text-sm text-brand-mist/50 leading-relaxed italic">{project.challenge}</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-primary mb-6">What BrandAs Media Did</h4>
                    <p className="text-sm text-brand-mist/50 leading-relaxed italic">{project.brandasResponse}</p>
                  </div>
                </motion.div>

                <motion.div variants={FADE_UP_VARIANTS}>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-mist/20 mb-6">Key Features</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {project.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-4 group/item">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-accent/30 group-hover/item:bg-brand-accent transition-colors" />
                        <span className="text-xs font-bold text-brand-mist/40 group-hover/item:text-white transition-colors">{feature}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                <motion.div variants={FADE_UP_VARIANTS}>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-brand-mist/20 mb-6">Tools & Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tool, i) => (
                      <span key={i} className="px-4 py-2 rounded-lg bg-white/[0.03] border border-white/5 text-[9px] font-black uppercase tracking-widest text-brand-mist/30">
                        {tool}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </div>

              <motion.div 
                variants={FADE_UP_VARIANTS}
                className="flex flex-col sm:flex-row gap-6"
              >
                {project.accessType === 'public' && project.liveUrl && (
                  <motion.a
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-10 py-5 accent-gradient text-white rounded-full font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 shadow-xl group"
                  >
                    Launch Work
                    <ExternalLink size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </motion.a>
                )}
                {project.accessType === 'protected' && (
                  <a
                    href="https://wa.me/2348024646351?text=Hello%20BrandAs%20Media%2C%20I%27d%20like%20to%20request%20access%20to%20a%20protected%20project%20preview."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-10 py-5 bg-orange-500/15 hover:bg-orange-500/25 text-orange-100 rounded-full font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 border border-orange-400/20 transition-colors"
                  >
                    <Lock size={16} />
                    Request Access
                  </a>
                )}
                {project.accessType === 'coming-soon' && (
                  <div className="flex-1 px-10 py-5 bg-white/5 text-brand-mist/40 rounded-full font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 border border-white/10">
                    <Clock size={16} />
                    Preview Coming Soon
                  </div>
                )}
                <motion.a 
                   whileHover={{ scale: 1.05 }}
                   whileTap={{ scale: 0.95 }}
                  href="https://wa.me/2348024646351"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-10 py-5 bg-white/5 hover:bg-brand-accent/20 text-white rounded-full font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 transition-all border border-white/10"
                >
                  Discuss a Similar Project
                  <MessageCircle size={18} />
                </motion.a>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
