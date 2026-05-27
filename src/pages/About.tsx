import React from 'react';
import { Shield, Sparkles, BookOpen, Users, Compass, Award } from 'lucide-react';

export default function About() {
  const values = [
    { title: 'Scriptural Integrity', desc: 'Sola Scriptura. Making the scripture relevant, clear, and highly applicable to modern teenage challenges.', icon: BookOpen },
    { title: 'Safe Shelter', desc: 'Creating zero-fear arenas where youth raise tough topics like identity, mental wellness, and career fears.', icon: Shield },
    { title: 'Generational Skill', desc: 'Equipping youth in video editing, worship instruments, crowd hostings, and collaborative software projects.', icon: Sparkles },
    { title: 'Vibrant Unity', desc: 'Encouraging inter-school friendships, joint prayer circles, sports outings, and healthy lifestyle standards.', icon: Users },
  ];

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans text-brand-text">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* PAGE TITLE */}
        <div className="text-center space-y-3">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Our Story</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-text leading-tight">About Teens Ministry</h1>
          <p className="text-brand-muted text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            A comprehensive overview of who we are, where we are going, and the sacred values anchoring every quiz, fellowship, and summit.
          </p>
        </div>

        {/* MISSION & VISION */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-brand-bg-card/40 p-8 rounded-2xl border border-brand-border/60 shadow-lg space-y-3 relative hover:border-primary/50 transition-colors">
            <div className="absolute top-4 right-4 text-primary/10 font-serif text-5xl font-bold select-none leading-none">01</div>
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-2 border border-primary/20">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-brand-text">Our Vision</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              To raise a secure, highly intelligent, and Christ-minded collection of teenagers who are emotionally wholesome, academically superior, and fully prepared to pioneer digital and spiritual horizons.
            </p>
          </div>

          <div className="bg-brand-bg-card/40 p-8 rounded-2xl border border-brand-border/60 shadow-lg space-y-3 relative hover:border-secondary/50 transition-colors">
            <div className="absolute top-4 right-4 text-secondary/10 font-serif text-5xl font-bold select-none leading-none">02</div>
            <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center mb-2 border border-secondary/20">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-brand-text">Our Mission</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              Achieved through deliberate bible quizzes, hands-on technological projects, leadership roles, regional sports tournaments, and periodic exams tracking spiritual and character development.
            </p>
          </div>
        </div>

        {/* CORE VALUES */}
        <div className="space-y-6">
          <div className="text-center space-y-1">
            <p className="text-xs text-primary font-mono font-bold uppercase tracking-widest">Principles</p>
            <h2 className="text-2xl font-bold tracking-tight text-brand-text">Our Pillars of Growth</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div key={i} className="flex gap-4 p-5 bg-brand-bg-card/25 border border-brand-border/60 rounded-xl shadow-md hover:border-primary/40 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-brand-border text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-brand-text">{v.title}</h4>
                    <p className="text-xs text-brand-muted leading-relaxed">{v.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STUDY CLASSES DETAIL PANEL */}
        <div className="bg-slate-950 p-8 rounded-3xl border border-brand-border/60 space-y-6 relative overflow-hidden shadow-lg">
          <div className="absolute inset-0 bg-[radial-gradient(#7C3AED_1px,transparent_1px)] opacity-5 [background-size:24px_24px]"></div>
          <div className="relative z-10 space-y-4">
            <div className="space-y-1">
              <h3 className="text-brand-text text-xl font-bold tracking-tight">Our Study Groups</h3>
              <p className="text-xs text-brand-muted">To maintain micro-cohesion, our teenagers are automatically assigned to custom age brackets:</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-4">
              <div className="bg-slate-900/60 p-5 border border-brand-border/50 rounded-2xl">
                <span className="text-xs text-primary font-mono font-bold tracking-wide uppercase">13 to 15 Years</span>
                <h4 className="text-brand-text text-sm font-bold my-1">Young Teens Classes</h4>
                <p className="text-brand-muted leading-relaxed mt-1">Primary focus: Memorization of standard scriptures, Bible timelines, and active character building.</p>
              </div>

              <div className="bg-slate-900/60 p-5 border border-brand-border/50 rounded-2xl">
                <span className="text-xs text-secondary font-mono font-bold tracking-wide uppercase">16 to 19 Years</span>
                <h4 className="text-brand-text text-sm font-bold my-1">Older Teens Classes</h4>
                <p className="text-brand-muted leading-relaxed mt-1">Primary focus: Refusal to compromise standard peer standards, apologetics basics, and leadership tasks.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
