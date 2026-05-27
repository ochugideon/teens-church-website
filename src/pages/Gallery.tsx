import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, X, ZoomIn, Eye, Sparkles } from 'lucide-react';

interface ImageItem {
  src: string;
  category: 'Camps' | 'Workshops' | 'Sports' | 'Services';
  title: string;
  desc: string;
}

export default function Gallery() {
  const [activeTab, setActiveTab] = useState<string>('All');
  const [previewImage, setPreviewImage] = useState<ImageItem | null>(null);

  const galleryItems: ImageItem[] = [
    {
      src: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=800',
      category: 'Camps',
      title: 'Bonfire Night Devotionals',
      desc: 'Regional Youth Camp "Ignite & Shine" campfire testimonial circles.'
    },
    {
      src: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=800',
      category: 'Services',
      title: 'Ignite Regional Summit Worship',
      desc: 'Dozens of youth joined hands in praise during the 2026 Worship Night.'
    },
    {
      src: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800',
      category: 'Workshops',
      title: 'Video & Audio Production Class',
      desc: 'Teens training on professional camera rigging and video switching dashboards.'
    },
    {
      src: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=800',
      category: 'Camps',
      title: 'Barbeque Network Hour',
      desc: 'Laughter, roasting chicken, and strategic fellowship under the campsite trees.'
    },
    {
      src: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=800',
      category: 'Sports',
      title: 'Teens Soccer League Day',
      desc: 'High-energy 5-a-side matches supporting active team building and stamina.'
    },
    {
      src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=800',
      category: 'Services',
      title: 'Creative Drama Rehearsals',
      desc: 'Grace class rehearsals for the annual easter play production.'
    },
    {
      src: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?auto=format&fit=crop&q=80&w=800',
      category: 'Workshops',
      title: 'Web Coding & Bible Quiz Setup',
      desc: 'Youth coding the frontend dashboards for the weekly ministries.'
    },
    {
      src: 'https://images.unsplash.com/photo-1512412086890-7615aae46cc2?auto=format&fit=crop&q=80&w=800',
      category: 'Sports',
      title: 'Outdoor Bible Jeopardy Finals',
      desc: 'Regional champion Daniel\'s Band competing for the trophies.'
    }
  ];

  const categories = ['All', 'Camps', 'Workshops', 'Sports', 'Services'];

  const filteredItems = activeTab === 'All'
    ? galleryItems
    : galleryItems.filter(item => item.category === activeTab);

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans text-brand-text">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* HEADER */}
        <div className="text-center space-y-2">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Memory Lane</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-text leading-tight">Ministry Photo Gallery</h1>
          <p className="text-brand-muted text-sm max-w-xl mx-auto leading-relaxed">
            Take a look through our beautiful snapshots showcasing genuine friendships, learning circles, and joyful praise gatherings.
          </p>
        </div>

        {/* TABS CONTROLLER */}
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                activeTab === cat
                  ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                  : 'bg-slate-900 text-brand-muted border-brand-border/60 hover:text-white hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* GALLERY GRID */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                key={item.src}
                className="group relative bg-slate-950 border border-brand-border/60 rounded-2xl overflow-hidden hover:border-primary/50 transition-all cursor-pointer aspect-4/3 shadow-lg"
                onClick={() => setPreviewImage(item)}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-slate-950/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-5">
                  <div className="text-white space-y-1">
                    <span className="text-[9px] font-mono tracking-wider font-bold text-accent block uppercase">
                      {item.category}
                    </span>
                    <h4 className="font-bold text-sm leading-tight text-white">{item.title}</h4>
                    <p className="text-[10px] text-brand-muted leading-normal line-clamp-2 pt-1 font-light">
                      {item.desc}
                    </p>
                  </div>
                  <div className="absolute top-4 right-4 p-2 bg-white/10 text-white rounded-full backdrop-blur-xs">
                    <Eye className="w-3.5 h-3.5 text-primary" />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* DETAILED MODAL PREVIEW */}
        <AnimatePresence>
          {previewImage && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs"
              onClick={() => setPreviewImage(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-brand-bg-card border border-brand-border rounded-3xl overflow-hidden max-w-2xl w-full shadow-2xl relative block text-brand-text"
                onClick={e => e.stopPropagation()}
              >
                <button
                  onClick={() => setPreviewImage(null)}
                  className="absolute top-4 right-4 p-2.5 bg-slate-950/60 text-white rounded-full hover:bg-slate-950/85 transition-colors z-20"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="relative h-96 bg-slate-950">
                  <img
                    src={previewImage.src}
                    alt={previewImage.title}
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="p-6 space-y-2 bg-brand-bg-card border-t border-brand-border/40">
                  <span className="text-[10px] font-mono tracking-widest font-bold text-accent uppercase">
                    📁 Category: {previewImage.category}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-brand-text leading-snug">{previewImage.title}</h3>
                  <p className="text-xs text-brand-muted leading-relaxed font-sans">{previewImage.desc}</p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
