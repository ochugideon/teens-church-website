import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Flame, ShieldCheck, Trophy, Sparkles, Calendar, BookOpen, Clock, Heart, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { Event } from '../types';

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/events');
        setEvents(res.data.slice(0, 2)); // Grab first two
      } catch (err) {
        console.warn('Could not load events on Home', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="bg-brand-bg min-h-screen font-sans text-brand-text">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-bg-card/85 text-brand-text rounded-b-3xl py-20 px-4 sm:px-6 lg:px-8 border-b border-brand-border/30">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#7C3AED_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/20 blur-3xl rounded-full animate-pulse"></div>

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full text-accent text-xs font-mono font-bold tracking-wider uppercase"
          >
            <Flame className="w-4 h-4 text-primary animate-pulse fill-primary" />
            <span>Igniting a Generation for Christ</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-brand-text font-sans max-w-4xl mx-auto leading-tight"
          >
            The Ultimate Launchpad for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Teenagers</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-brand-muted text-base sm:text-lg max-w-2xl mx-auto font-sans leading-relaxed"
          >
            Welcome to the Teens Church fellowship — a passionate family designed especially for middle and high-school age groups to explore faith, grow skills, discover purpose, and have pure fun.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4"
          >
            <Link
              to="/resources"
              className="w-full sm:w-auto px-8 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl text-sm transition-all text-center shadow-lg shadow-primary/20 font-sans"
            >
              Access Study Guides
            </Link>
            <Link
              to="/about"
              className="w-full sm:w-auto px-8 py-3 bg-slate-800 hover:bg-slate-750 text-brand-text font-bold rounded-xl text-sm border border-brand-border transition-all text-center backdrop-blur-xs font-sans"
            >
              Learn More
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CORE PILARS / MISSION STATEMENT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-2 mb-12">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Our Pillars</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-text font-sans">Why We Gather</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-brand-bg-card/40 p-6 rounded-2xl border border-brand-border/60 shadow-lg backdrop-blur-xs hover:border-primary/50 transition-all hover:scale-102 duration-300">
            <div className="w-10 h-10 rounded-xl bg-purple-950/40 text-accent flex items-center justify-center mb-4 border border-purple-900/40">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-brand-text font-sans mb-2">Deep Word Roots</h3>
            <p className="text-xs text-brand-muted leading-relaxed font-sans">
              Engaging the Bible from critical thinking and creative contexts, building robust foundations for daily teenagers life choices.
            </p>
          </div>

          <div className="bg-brand-bg-card/40 p-6 rounded-2xl border border-brand-border/60 shadow-lg backdrop-blur-xs hover:border-primary/50 transition-all hover:scale-102 duration-300">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/40 text-emerald-400 flex items-center justify-center mb-4 border border-emerald-900/40">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-brand-text font-sans mb-2">Safe Community</h3>
            <p className="text-xs text-brand-muted leading-relaxed font-sans">
              A Judgement-free, secure sanctuary where youth can freely speak on peer pressure, academic anxiety, and modern dilemmas.
            </p>
          </div>

          <div className="bg-brand-bg-card/40 p-6 rounded-2xl border border-brand-border/60 shadow-lg backdrop-blur-xs hover:border-primary/50 transition-all hover:scale-102 duration-300">
            <div className="w-10 h-10 rounded-xl bg-blue-950/40 text-secondary flex items-center justify-center mb-4 border border-blue-900/40">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-brand-text font-sans mb-2">Leadership Prep</h3>
            <p className="text-xs text-brand-muted leading-relaxed font-sans">
              Dynamic departments like Tech-Media, Ushering, Praise team, and Sports coordinating train high-capacity leaders early.
            </p>
          </div>

          <div className="bg-brand-bg-card/40 p-6 rounded-2xl border border-brand-border/60 shadow-lg backdrop-blur-xs hover:border-primary/50 transition-all hover:scale-102 duration-300">
            <div className="w-10 h-10 rounded-xl bg-pink-950/40 text-pink-400 flex items-center justify-center mb-4 border border-pink-900/40">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-brand-text font-sans mb-2">Inspiring Fun</h3>
            <p className="text-xs text-brand-muted leading-relaxed font-sans">
              Bonfires, games tourneys, spelling bees, weekly quiz tournaments, and barbeques because Jesus celebrates dynamic youth!
            </p>
          </div>
        </div>
      </section>

      {/* UPCOMING EVENTS PREVIEW */}
      <section className="bg-brand-bg-card/10 py-16 border-y border-brand-border/40 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Gatherings</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-text font-sans">What's Coming Up</h2>
            </div>
            <Link to="/events" className="flex items-center space-x-1 text-xs font-bold text-primary hover:text-accent font-mono transition-colors">
              <span>View All Events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map(n => (
                <div key={n} className="h-44 bg-slate-900 border border-brand-border/40 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.length > 0 ? (
                events.map(evt => (
                  <div key={evt.id} className="flex flex-col sm:flex-row bg-brand-bg-card/20 border border-brand-border/50 rounded-2xl overflow-hidden hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-slate-950/50">
                    <img
                      src={evt.imageUrl || 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=400'}
                      alt={evt.title}
                      className="w-full sm:w-44 h-44 sm:h-auto object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="p-6 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center text-xs text-brand-muted font-mono space-x-3">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3.5 h-3.5 text-primary" />
                            <span>{evt.date}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-3.5 h-3.5 text-secondary" />
                            <span>{evt.time}</span>
                          </span>
                        </div>
                        <h3 className="font-bold text-brand-text text-sm sm:text-base tracking-tight leading-tight">{evt.title}</h3>
                        <p className="text-xs text-brand-muted line-clamp-2 leading-relaxed">{evt.description}</p>
                      </div>
                      <div className="pt-4 border-t border-brand-border/40 mt-4 sm:mt-0 flex justify-between items-center">
                        <span className="text-xs text-brand-muted font-mono truncate max-w-[150px]">📌 {evt.location}</span>
                        <Link
                          to="/events"
                          className="text-xs font-bold text-primary hover:text-accent font-sans shrink-0 transition-colors"
                        >
                          Details & SignUp &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-10 text-brand-muted text-sm border border-dashed border-brand-border/50 rounded-2xl">
                  No upcoming events scheduled right now. Check back soon!
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* MEET WORK LEADERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center space-y-2 mb-12">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Youth Shepherds</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-text font-sans">Our Administrators</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-4xl mx-auto mt-8">

           <div className="text-center space-y-3 bg-brand-bg-card/30 p-8 rounded-3xl border border-brand-border/60 max-w-4xl mx-auto backdrop-blur-xs">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300"
            alt="Pst Emem Davies"
            className="w-24 h-24 rounded-full object-cover mx-auto ring-4 ring-primary/20"
            referrerPolicy="no-referrer"
          />
          <div>
            <h3 className="font-bold text-brand-text text-base">Pst Emem Davies</h3>
            <p className="text-xs text-accent font-mono font-bold tracking-wider mt-1">Chief Ministry Director</p>
          </div>
          <p className="text-xs text-brand-muted leading-relaxed font-sans italic pt-2 max-w-xl mx-auto">
            "We encourage creative worship, drama tournaments, and skills mentorship. Every child is structured to shine out!"
          </p>
        </div>

          <div className="text-center space-y-3 bg-brand-bg-card/10 p-6 rounded-2xl border border-brand-border/40 hover:border-primary/50 transition-all hover:scale-102 duration-300">
            <img
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300"
              alt="Sir Ochu Gideon"
              className="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-primary/30"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="font-bold text-brand-text text-sm">Sir Ochu Gideon</h3>
              <p className="text-xs text-secondary font-mono font-bold">Teacher</p>
            </div>
            <p className="text-xs text-brand-muted leading-relaxed font-sans italic pt-1">
              "My mission is to help teens encounter the person of Jesus and build deep Biblical logic to thrive."
            </p>
          </div>

          <div className="text-center space-y-3 bg-brand-bg-card/10 p-6 rounded-2xl border border-brand-border/40 hover:border-primary/50 transition-all hover:scale-102 duration-300">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300"
              alt="Miss. Kaseima"
              className="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-primary/30"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="font-bold text-brand-text text-sm">Miss. Kaseima</h3>
              <p className="text-xs text-secondary font-mono font-bold">Teens Coordinator</p>
            </div>
            <p className="text-xs text-brand-muted leading-relaxed font-sans italic pt-1">
              "Providing a lively and safe zone where teens can discover who they are in the kingdom."
            </p>
          </div>

          <div className="text-center space-y-3 bg-brand-bg-card/10 p-6 rounded-2xl border border-brand-border/40 hover:border-primary/50 transition-all hover:scale-102 duration-300">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300"
              alt="Mrs. Blessing"
              className="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-primary/30"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="font-bold text-brand-text text-sm">Mrs. Blessing</h3>
              <p className="text-xs text-secondary font-mono font-bold">Teens Teacher</p>
            </div>
            <p className="text-xs text-brand-muted leading-relaxed font-sans italic pt-1">
              "Inspiring creativity and solid lifestyle values grounded in core biblical principles."
            </p>
          </div>


          <div className="text-center space-y-3 bg-brand-bg-card/10 p-6 rounded-2xl border border-brand-border/40 hover:border-primary/50 transition-all hover:scale-102 duration-350 sm:col-span-2 md:col-span-1">
            <img
              src="https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?auto=format&fit=crop&q=80&w=300"
              alt="Mrs. Lydia"
              className="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-primary/30"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="font-bold text-brand-text text-sm">Mrs. Lydia</h3>
              <p className="text-xs text-secondary font-mono font-bold">Bible Tutor</p>
            </div>
            <p className="text-xs text-brand-muted leading-relaxed font-sans italic pt-1">
              "Encouraging logical engagement with the scriptures to keep youth ready for the world."
            </p>
          </div>

           <div className="text-center space-y-3 bg-brand-bg-card/10 p-6 rounded-2xl border border-brand-border/40 hover:border-primary/50 transition-all hover:scale-102 duration-350 sm:col-span-2 md:col-span-1">
            <img
              src="https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?auto=format&fit=crop&q=80&w=300"
              alt="Mrs. Lydia"
              className="w-20 h-20 rounded-full object-cover mx-auto ring-2 ring-primary/30"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="font-bold text-brand-text text-sm">Mrs. Lydia</h3>
              <p className="text-xs text-secondary font-mono font-bold">Bible Tutor</p>
            </div>
            <p className="text-xs text-brand-muted leading-relaxed font-sans italic pt-1">
              "Encouraging logical engagement with the scriptures to keep youth ready for the world."
            </p>
          </div>

          
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-brand-bg-card/30 py-16 px-4 sm:px-6 lg:px-8 rounded-t-3xl border-t border-brand-border/40">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="inline-flex p-2.5 bg-primary text-white rounded-xl mb-2 shadow-lg shadow-primary/20">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <h2 className="text-3xl font-extrabold text-brand-text tracking-tight leading-tight">Word on the Street</h2>
            <p className="text-xs text-brand-muted leading-relaxed">
              Real testimonials from genuine teenagers whose lifestyles and scholarly walks changed after committing to the Teens Fellowship context.
            </p>
          </div>

          <div className="bg-brand-bg-card/40 border border-brand-border/40 p-6 rounded-2xl space-y-4 shadow-md">
            <p className="text-xs italic leading-relaxed text-brand-muted">
              "Church used to feel repetitive, but here I joined the Audio Tech-Media desk! Now I manage multi-deck streams on Sundays and love learning sound science."
            </p>
            <div>
              <h4 className="font-bold text-brand-text text-xs">Nathaniel Obinna, 16</h4>
              <p className="text-[10px] text-accent font-mono font-bold tracking-wider mt-0.5">Grace Class / Choir Desk</p>
            </div>
          </div>

          <div className="bg-brand-bg-card/40 border border-brand-border/40 p-6 rounded-2xl space-y-4 shadow-md">
            <p className="text-xs italic leading-relaxed text-brand-muted">
              "The Bible study booklets actually explain why peer pressures exist and how to make high-school boundaries. Finding real friends to pray with keeps me focused."
            </p>
            <div>
              <h4 className="font-bold text-brand-text text-xs">Brianna Williams, 15</h4>
              <p className="text-[10px] text-accent font-mono font-bold tracking-wider mt-0.5">Daniel's Band / Drama Unit</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
