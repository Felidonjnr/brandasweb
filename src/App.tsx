/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { track } from '@vercel/analytics';
import { 
  MessageCircle, 
  ArrowRight, 
  Zap, 
  Code2, 
  MousePointer2,
  Fingerprint,
  Search,
  FileCode
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ServiceCard } from './components/ServiceCard';
import { ProjectCard } from './components/ProjectCard';
import { getServicePageByPath, normalizeRoutePath } from './lib/siteRoutes';
import { SectionHeading } from './components/SectionHeading';
import { CreativeLead } from './components/CreativeLead';
import { TestimonialsSection } from './components/TestimonialsSection';
import { Project, SERVICES, PROJECTS, DIGITAL_MOMENTS } from './types';
import { LIQUID_TRANSITION, FADE_UP_VARIANTS, STAGGER_CONTAINER, BLUR_REVEAL_VARIANTS } from './lib/motion';

const ProjectModal = lazy(() => import('./components/ProjectModal').then((module) => ({ default: module.ProjectModal })));
const ServicePage = lazy(() => import('./pages/ServicePage').then((module) => ({ default: module.ServicePage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((module) => ({ default: module.ContactPage })));

const SHOW_PORTFOLIO = false; // Set to true when the refreshed portfolio is ready to publish.

function HomePage() {
  const [activeFilter, setActiveFilter] = useState('All work');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const filters = ['All work', 'Graphic Design', 'Websites & Digital Experiences', 'AI & Automation'];

  const portfolioProjects: Project[] = [...PROJECTS, ...DIGITAL_MOMENTS].map((project) => {
    const sourceCategory = project.category.toLowerCase();
    const category = sourceCategory.includes('graphic') || sourceCategory.includes('brand identity') || sourceCategory.includes('social media ads')
      ? 'Graphic Design'
      : sourceCategory.includes('ai systems') || sourceCategory.includes('ai assistant') || sourceCategory.includes('telegram') || sourceCategory.includes('automation')
        ? 'AI & Automation'
        : 'Websites & Digital Experiences';

    // Capture genuine public project pages. Protected projects retain their designed fallback.
    const image = project.image || (project.accessType === 'public' && project.liveUrl
      ? `https://image.thum.io/get/width/1200/crop/800/noanimate/${project.liveUrl}`
      : undefined);

    return { ...project, category, image };
  });

  const filteredProjects = portfolioProjects.filter((project) => {
    const matchesCategory = activeFilter === 'All work' || project.category === activeFilter;
    const searchable = [
      project.title,
      project.category,
      project.shortDescription,
      project.challenge,
      project.brandasResponse,
      ...project.features,
      ...project.stack,
    ].join(' ').toLowerCase();
    return matchesCategory && searchable.includes(searchQuery.trim().toLowerCase());
  });

  const MAIN_WHATSAPP_LINK = "https://wa.me/2348024646351?text=Hello%20BrandAs%20Media%2C%20I%27d%20like%20to%20discuss%20a%20project%20for%20my%20business.%20Here%27s%20what%20I%27m%20looking%20to%20achieve%3A";

  return (
    <div className="min-h-screen bg-brand-deep text-brand-mist selection:bg-brand-accent selection:text-white overflow-x-hidden font-sans">
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-brand-accent origin-left z-[110]"
        style={{ scaleX }}
      />

      <motion.div
        key="content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
            <Navbar />
            
            {/* Hero Section */}
            <section id="the-lab" className="relative min-h-screen flex items-center pt-24 pb-32 overflow-hidden">
              {/* Background Fluid Orbs */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.div 
                  animate={{ 
                    x: [0, 100, 0],
                    y: [0, 50, 0],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-[20%] -left-[10%] w-[80%] h-[80%] bg-brand-royal/10 rounded-full blur-[120px]" 
                />
                <motion.div 
                  animate={{ 
                    x: [0, -80, 0],
                    y: [0, -100, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                  className="absolute -bottom-[10%] -right-[10%] w-[60%] h-[60%] bg-brand-primary/10 rounded-full blur-[100px]" 
                />
              </div>

              <div className="container mx-auto px-6 relative z-10">
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={STAGGER_CONTAINER}
                  className="max-w-6xl"
                >
                  <motion.div variants={FADE_UP_VARIANTS}>
                    <div className="inline-flex items-center gap-4 px-6 py-2.5 rounded-full bg-white/[0.03] border border-white/10 mb-10 hover:border-brand-accent/30 transition-all cursor-default group backdrop-blur-md">
                      <div className="w-2 h-2 rounded-full bg-brand-accent animate-pulse shadow-[0_0_15px_rgba(46,168,255,0.8)]" />
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-mist/60 group-hover:text-brand-accent transition-colors">
                        BRAND STRATEGY • CREATIVE DESIGN • DIGITAL SYSTEMS
                      </span>
                    </div>
                  </motion.div>
                  
                  <motion.h1
                    variants={FADE_UP_VARIANTS}
                    className="max-w-5xl text-5xl md:text-7xl lg:text-8xl font-display font-bold text-white mb-8 leading-[0.98] tracking-tighter"
                  >
                    We build brands people trust and <span className="text-brand-accent bg-clip-text text-transparent bg-gradient-to-r from-brand-accent to-brand-cyan">digital experiences that work.</span>
                  </motion.h1>

                  <motion.p
                    variants={FADE_UP_VARIANTS}
                    className="text-xl md:text-2xl text-brand-mist/75 mb-12 max-w-3xl leading-relaxed font-medium"
                  >
                    BrandAs Media brings brand identity, creative design, websites and AI-powered systems together to help businesses communicate clearly, earn trust and work smarter.
                  </motion.p>

                  <motion.div 
                    variants={FADE_UP_VARIANTS}
                    className="flex flex-col sm:flex-row gap-8 items-start sm:items-center"
                  >
                    <a
                      href="/contact/"
                      onClick={() => track("primary_cta_click", { location: "hero" })}
                      className="px-10 py-5 accent-gradient text-white rounded-full font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 shadow-[0_0_40px_rgba(46,168,255,0.2)] hover:scale-[1.03] active:scale-95 transition-all group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                      <span className="relative z-10">Start a Project</span>
                      <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                    </a>

                    <a
                      href="#what-we-do"
                      className="text-xs font-bold uppercase tracking-[0.2em] text-brand-mist/70 hover:text-brand-accent transition-colors"
                    >
                      Explore Our Services
                    </a>
                  </motion.div>
                </motion.div>
              </div>
            </section>

            {/* The Brand Opportunity */}
            <section className="py-40 relative bg-white/[0.01]">
              <div className="container mx-auto px-6">
                <motion.div 
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-100px" }}
                  variants={STAGGER_CONTAINER}
                  className="flex flex-col lg:flex-row gap-24 items-center"
                >
                  <div className="lg:w-1/2">
                    <motion.div 
                      variants={FADE_UP_VARIANTS}
                      className="inline-flex items-center gap-4 text-brand-primary font-black text-xs uppercase tracking-[0.4em] mb-10"
                    >
                      <Search size={20} />
                      <span>The Brand Opportunity</span>
                    </motion.div>
                    <motion.h2 
                      variants={FADE_UP_VARIANTS}
                      className="text-5xl md:text-6xl font-display font-bold text-white mb-10 leading-[1.1]"
                    >
                      Your digital presence should reflect the quality of your work.
                    </motion.h2>
                    <motion.div
                      variants={FADE_UP_VARIANTS}
                      className="space-y-6 text-brand-mist/70 text-lg md:text-xl leading-relaxed"
                    >
                      <p>Your business may already deliver excellent work. But when your identity, website and communication feel disconnected, potential customers can struggle to recognise that value.</p>
                      <p>We bring those touchpoints together so people can understand what you offer, trust what they see and know what to do next.</p>
                    </motion.div>
                  </div>
                  
                  <div className="lg:w-1/2 w-full">
                    <motion.div 
                      variants={BLUR_REVEAL_VARIANTS}
                      className="grid grid-cols-1 md:grid-cols-2 gap-8"
                    >
                      <div className="p-10 rounded-[3.5rem] bg-brand-royal/5 border border-white/5 relative overflow-hidden group backdrop-blur-sm">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                          <MousePointer2 size={80} />
                        </div>
                        <h4 className="text-brand-mist/20 font-black text-[10px] uppercase tracking-[0.3em] mb-8">Before</h4>
                        <ul className="space-y-5">
                          {['Inconsistent brand visuals', 'Unclear messaging', 'Disconnected platforms', 'Repetitive manual tasks'].map((item, i) => (
                            <li key={i} className="flex items-center gap-4 text-brand-mist/30 text-sm italic">
                              <div className="w-1.5 h-1.5 rounded-full bg-brand-mist/10" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-10 rounded-[3.5rem] bg-brand-accent/5 border border-brand-accent/20 relative overflow-hidden group shadow-[0_0_50px_rgba(46,168,255,0.1)] backdrop-blur-sm">
                        <div className="absolute top-0 right-0 p-6 text-brand-accent opacity-10 group-hover:opacity-20 transition-opacity">
                          <Fingerprint size={80} />
                        </div>
                        <h4 className="text-brand-accent font-black text-[10px] uppercase tracking-[0.3em] mb-8">With BrandAs Media</h4>
                        <ul className="space-y-5">
                          {['Consistent brand identity', 'Clear customer journeys', 'Connected digital tools', 'Smarter workflows'].map((item, i) => (
                            <li key={i} className="flex items-center gap-4 text-white text-sm font-bold">
                              <div className="w-2 h-2 rounded-full bg-brand-accent shadow-[0_0_15px_rgba(46,168,255,1)]" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Services Section */}
            <section id="what-we-do" className="py-40 relative">
              <div className="container mx-auto px-6">
                <SectionHeading 
                  badge="Services"
                  title="What We Help Brands Build"
                  subtitle="From a stronger brand identity to websites and smarter workflows, we create digital solutions that help your business move forward."
                  centered
                />
                
                <motion.div 
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                  variants={STAGGER_CONTAINER}
                  className="grid md:grid-cols-2 xl:grid-cols-4 gap-8"
                >
                  {SERVICES.map((service, index) => (
                    <ServiceCard key={index} service={service} index={index} />
                  ))}
                </motion.div>
              </div>
            </section>

            <CreativeLead />
            <TestimonialsSection />

                        {SHOW_PORTFOLIO ? (
            <>
                            
                          <section id="projects" className="py-32 md:py-40 bg-brand-royal/5 relative overflow-hidden">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,_rgba(46,168,255,0.09)_0%,_transparent_45%)] pointer-events-none" />
                            <div className="container mx-auto px-6 relative z-10">
                              <div className="max-w-3xl mb-14">
                                <div className="inline-flex items-center gap-3 text-brand-cyan font-black text-[10px] uppercase tracking-[0.35em] mb-6">
                                  <FileCode size={17} />
                                  <span>Selected work · {portfolioProjects.length} projects</span>
                                </div>
                                <h2 className="text-4xl md:text-6xl font-display font-bold text-white mb-6 leading-[1.02] tracking-tight">
                                  Work that moves ideas forward.
                                </h2>
                                <p className="text-brand-mist/55 text-base md:text-lg leading-relaxed max-w-2xl">
                                  Explore websites, digital experiences and AI-powered systems. Each project opens into a closer look at the brief, BrandAs Media’s contribution and the tools behind the build.
                                </p>
                              </div>
              
                              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-10">
                                <div className="flex flex-wrap gap-2">
                                  {filters.map((filter) => {
                                    const count = filter === 'All work'
                                      ? portfolioProjects.length
                                      : portfolioProjects.filter((project) => project.category === filter).length;
                                    return (
                                      <button
                                        key={filter}
                                        onClick={() => setActiveFilter(filter)}
                                        aria-pressed={activeFilter === filter}
                                        className={`inline-flex items-center gap-2 px-4 md:px-5 py-3 rounded-full text-[10px] md:text-[11px] font-bold tracking-wide transition-all border ${
                                          activeFilter === filter
                                            ? 'bg-brand-accent text-white border-brand-accent shadow-[0_8px_28px_rgba(46,168,255,0.2)]'
                                            : 'bg-white/[0.025] text-brand-mist/55 border-white/10 hover:border-brand-accent/40 hover:text-white'
                                        }`}
                                      >
                                        <span>{filter}</span>
                                        <span className={`text-[9px] tabular-nums ${activeFilter === filter ? 'text-white/75' : 'text-brand-mist/30'}`}>{count}</span>
                                      </button>
                                    );
                                  })}
                                </div>
              
                                <label className="relative block w-full xl:max-w-sm">
                                  <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-mist/35" />
                                  <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                    placeholder="Search projects, services or tools"
                                    aria-label="Search portfolio projects"
                                    className="w-full pl-11 pr-5 py-3.5 rounded-full bg-white/[0.035] border border-white/10 text-sm text-white placeholder:text-brand-mist/30 outline-none focus:border-brand-accent/50 transition-colors"
                                  />
                                </label>
                              </div>
              
                              <div className="flex items-center justify-between gap-4 mb-6">
                                <p className="text-[11px] text-brand-mist/35">
                                  Showing <span className="text-brand-mist/75 font-semibold">{filteredProjects.length}</span> of {portfolioProjects.length} projects
                                </p>
                                {(searchQuery || activeFilter !== 'All work') && (
                                  <button
                                    onClick={() => { setSearchQuery(''); setActiveFilter('All work'); }}
                                    className="text-[10px] font-bold uppercase tracking-widest text-brand-cyan hover:text-white transition-colors"
                                  >
                                    Clear filters
                                  </button>
                                )}
                              </div>
              
                              <motion.div layout className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                                <AnimatePresence mode="popLayout">
                                  {filteredProjects.map((project) => (
                                    <ProjectCard
                                      key={project.title}
                                      project={project}
                                      onViewDetails={setSelectedProject}
                                    />
                                  ))}
                                </AnimatePresence>
              
                                {filteredProjects.length === 0 && (
                                  <div className="col-span-full rounded-3xl border border-white/10 bg-white/[0.025] px-7 py-14 md:px-12 text-center">
                                    <p className="text-brand-cyan text-[10px] font-black uppercase tracking-[0.3em] mb-4">
                                      {activeFilter === 'Graphic Design' ? 'Graphic design gallery' : 'No matching projects'}
                                    </p>
                                    <h3 className="text-2xl md:text-3xl font-display font-semibold text-white mb-4">
                                      {activeFilter === 'Graphic Design' ? 'Creative work is being curated.' : 'Try another search.'}
                                    </h3>
                                    <p className="max-w-xl mx-auto text-sm md:text-base text-brand-mist/45 leading-relaxed mb-8">
                                      {activeFilter === 'Graphic Design'
                                        ? 'Brand identities, campaign artwork and social creatives will be presented in their own gallery. This section is kept separate rather than filled with unrelated project images.'
                                        : 'No projects match those words in this category. Clear the search or browse all selected work.'}
                                    </p>
                                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                                      <button
                                        onClick={() => { setSearchQuery(''); setActiveFilter('All work'); }}
                                        className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-[10px] font-bold uppercase tracking-widest border border-white/10 transition-colors"
                                      >
                                        Browse all work
                                      </button>
                                      {activeFilter === 'Graphic Design' && (
                                        <a
                                          href={MAIN_WHATSAPP_LINK}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="px-6 py-3 rounded-full accent-gradient text-white text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2"
                                        >
                                          Request design samples <ArrowRight size={14} />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </motion.div>
                            </div>
                          </section>
            </>
          ) : (
            <section id="projects" className="py-28 md:py-36 bg-brand-royal/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,_rgba(46,168,255,0.09)_0%,_transparent_45%)] pointer-events-none" />
              <div className="container mx-auto px-6 relative z-10">
                <div className="max-w-4xl mx-auto text-center py-10 md:py-20">
                  <div className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-cyan text-[10px] font-black uppercase tracking-[0.3em] mb-8">
                    <span className="w-2 h-2 rounded-full bg-brand-accent animate-pulse" />
                    Portfolio refresh · 2027
                  </div>
                  <h2 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white leading-[1.02] tracking-tight mb-7">
                    We’re preparing a better way to show our work.
                  </h2>
                  <p className="max-w-2xl mx-auto text-base md:text-xl text-brand-mist/55 leading-relaxed mb-10">
                    Our project showcase is being refreshed for the new year. We’re organising selected brand designs, websites and AI-powered systems into a clearer collection. In the meantime, we’re still available to discuss your next project.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <a
                      href={MAIN_WHATSAPP_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-8 py-4 accent-gradient text-white rounded-full text-[11px] font-black uppercase tracking-widest inline-flex items-center justify-center gap-3 shadow-[0_0_35px_rgba(46,168,255,0.18)] hover:scale-[1.02] transition-transform"
                    >
                      Discuss a Project <ArrowRight size={16} />
                    </a>
                    <a
                      href="#what-we-do"
                      className="px-8 py-4 rounded-full border border-white/10 bg-white/[0.03] text-brand-mist/75 hover:text-white hover:border-brand-accent/40 text-[11px] font-bold uppercase tracking-widest transition-colors"
                    >
                      Explore Our Services
                    </a>
                  </div>
                  <p className="mt-10 text-[10px] uppercase tracking-[0.25em] text-brand-mist/25">
                    A fresh collection of selected work is coming in 2027.
                  </p>
                </div>
              </div>
            </section>
          )}

            {/* Protocol */}
            <section id="method" className="py-40 relative overflow-hidden">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] bg-brand-primary/5 blur-[150px] -z-10" />
              <div className="container mx-auto px-6">
                <SectionHeading 
                  badge="Our Process"
                  title="A clear process. From idea to launch."
                  subtitle="We start with your goals, shape the right solution, build it with care and help you launch with confidence."
                  centered
                />
                
                <motion.div 
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-100px" }}
                  variants={STAGGER_CONTAINER}
                  className="grid md:grid-cols-2 lg:grid-cols-4 gap-16 relative"
                >
                  <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent hidden lg:block" />
                  
                  {[
                    { step: '01', title: 'Understand', desc: 'We learn about your business, your audience and what you need to achieve.', icon: Search },
                    { step: '02', title: 'Plan', desc: 'We define the direction, content and experience that best support your goals.', icon: Zap },
                    { step: '03', title: 'Create', desc: 'We design and build the brand assets, website or digital system.', icon: Code2 },
                    { step: '04', title: 'Launch', desc: 'We take your project live and help you move into the next stage.', icon: MessageCircle }
                  ].map((method, i) => (
                    <motion.div 
                      key={i}
                      variants={FADE_UP_VARIANTS}
                      whileHover={{ y: -15, scale: 1.02 }}
                      transition={LIQUID_TRANSITION}
                      className="relative z-10 p-10 rounded-[3.5rem] bg-brand-deep border border-white/5 hover:border-brand-accent/20 transition-all duration-700 backdrop-blur-sm shadow-2xl"
                    >
                      <div className="mb-10 w-20 h-20 rounded-3xl bg-brand-royal flex items-center justify-center text-brand-accent shadow-xl border border-white/5 group hover:accent-gradient hover:text-white transition-all duration-700">
                        <method.icon size={32} />
                      </div>
                      <div className="text-6xl font-display font-black text-white/[0.03] mb-6 tracking-tighter">{method.step}</div>
                      <h3 className="text-2xl font-display font-bold text-white mb-6 italic">{method.title}</h3>
                      <p className="text-brand-mist/40 text-base leading-relaxed italic">{method.desc}</p>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </section>

            {/* Final Contact Section */}
            <section id="contact" className="py-40 relative">
              <div className="container mx-auto px-6">
                <motion.div 
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-100px" }}
                  variants={BLUR_REVEAL_VARIANTS}
                  className="max-w-5xl mx-auto glass p-16 md:p-32 rounded-[5rem] text-center border border-white/10 relative overflow-hidden shadow-2xl"
                >
                  <motion.div 
                    animate={{ x: ['-200%', '200%'] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-accent to-transparent" 
                  />
                  
                  <motion.h2 
                    variants={FADE_UP_VARIANTS}
                    className="text-5xl md:text-7xl lg:text-8xl font-display font-bold text-white mb-10 leading-[0.95] tracking-tighter"
                  >
                    Have a business goal in mind? Let's build the digital experience to move it forward.
                  </motion.h2>
                  <motion.p variants={FADE_UP_VARIANTS} className="text-lg md:text-xl text-brand-mist/75 mb-12 font-medium leading-relaxed max-w-3xl mx-auto">
                    Tell us what you're working on. We'll help you find the right direction across brand identity, websites, creative campaigns or digital systems.
                  </motion.p>
                  
                  <motion.div 
                    variants={FADE_UP_VARIANTS}
                    className="flex flex-col sm:flex-row gap-8 justify-center items-center"
                  >
                    <a
                      href="/contact/"
                      onClick={() => track("primary_cta_click", { location: "final_cta" })}
                      className="px-14 py-6 accent-gradient text-white rounded-full font-black uppercase tracking-widest text-xs flex items-center justify-center gap-4 shadow-[0_0_50px_rgba(46,168,255,0.3)] hover:scale-105 active:scale-95 transition-all group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                      <MessageCircle size={20} className="relative z-10" />
                      <span className="relative z-10">Let's Discuss Your Project</span>
                    </a>
                    <a
                      href="#what-we-do"
                      className="text-xs font-bold uppercase tracking-[0.2em] text-brand-mist/70 hover:text-brand-accent transition-colors"
                    >
                      Explore Our Services
                    </a>
                  </motion.div>
                </motion.div>
              </div>
            </section>

            <footer className="py-32 border-t border-white/5 bg-brand-deep relative overflow-hidden">
               <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-accent/20 to-transparent" />
              <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-16">
                  <div>
                    <div className="text-3xl font-display font-black text-white mb-4 flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-brand-accent shadow-[0_0_10px_rgba(46,168,255,1)]" />
                      <span className="tracking-tighter">BrandAs <span className="text-brand-accent">Media</span></span>
                    </div>
                    <p className="text-sm text-brand-mist/20 font-medium tracking-[0.1em]">Brand strategy, creative design and digital experiences built to move business forward.</p>
                  </div>
                  
                  <div className="flex gap-12">
                    {['Home', 'Services', 'About', 'Contact'].map((link) => (
                      <a 
                        key={link} 
                        href={link === 'Home' ? '#the-lab' : link === 'Services' ? '#what-we-do' : link === 'Contact' ? '/contact/' : '#about'} 
                        className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-mist/30 hover:text-brand-accent transition-all duration-500"
                      >
                        {link}
                      </a>
                    ))}
                  </div>

                  <div className="text-brand-mist/10 text-[9px] font-black uppercase tracking-[0.6em]">
                    © {new Date().getFullYear()} BrandAs Media. All rights reserved.
                  </div>
                </div>
              </div>
            </footer>
      </motion.div>

      <AnimatePresence>
        {SHOW_PORTFOLIO && selectedProject && (
          <Suspense fallback={null}>
            <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
}

function RouteFallback() {
  return <main className="flex min-h-screen items-center justify-center bg-brand-deep px-6 text-center text-brand-mist"><p className="text-sm text-brand-mist/75">Loading BrandAs Media…</p></main>;
}
function App() {
  const routePath = normalizeRoutePath(window.location.pathname);
  const service = getServicePageByPath(routePath);
  if (service) return <Suspense fallback={<RouteFallback />}><ServicePage service={service} /></Suspense>;
  if (routePath === "/contact") return <Suspense fallback={<RouteFallback />}><ContactPage /></Suspense>;
  return <HomePage />;
}
export default App;
