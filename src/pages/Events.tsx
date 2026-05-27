import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, MapPin, CheckCircle, Ticket, Info, X, Sparkles, Heart } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Event } from '../types';

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [registerStatus, setRegisterStatus] = useState<{ id: string; msg: string; success: boolean } | null>(null);
  
  const { isAuthenticated, user } = useAuth();

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      setEvents(res.data);
    } catch (err) {
      console.error('Failed to load events', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleRegister = async (eventId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid modal opening
    if (!isAuthenticated) {
      setRegisterStatus({
        id: eventId,
        msg: '⚠️ You must sign in to your teenager account to register for events!',
        success: false
      });
      return;
    }

    if (user?.role !== 'teen' || !user.teenId) {
      setRegisterStatus({
        id: eventId,
        msg: '⚠️ Only teenagers logged into the teen portal can register. Admins are auto-notified!',
        success: false
      });
      return;
    }

    setRegisteringId(eventId);
    setRegisterStatus(null);

    try {
      const res = await api.post(`/events/${eventId}/register`);
      setRegisterStatus({
        id: eventId,
        msg: res.data.message || '🎉 Successfully registered!',
        success: true
      });
      // Refresh local list
      fetchEvents();
    } catch (err: any) {
      setRegisterStatus({
        id: eventId,
        msg: err?.response?.data?.error || 'Registration failed.',
        success: false
      });
    } finally {
      setRegisteringId(null);
    }
  };

  const isRegistered = (evt: Event) => {
    if (!user?.teenId) return false;
    return evt.registeredTeens.includes(user.teenId);
  };

  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date());
  const pastEvents = events.filter(e => new Date(e.date) < new Date());

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans text-brand-text">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* HEADER */}
        <div className="text-center space-y-2">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Gatherings</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-text leading-tight">Ministry Events</h1>
          <p className="text-brand-muted text-sm max-w-xl mx-auto leading-relaxed">
            Find and secure your seats for our upcoming fellowships, bonfire campsites, regional game championships, and exams prep sessions.
          </p>
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="bg-brand-bg-card/40 border border-brand-border/60 rounded-2xl p-6 space-y-4 animate-pulse">
                <div className="h-44 bg-slate-900 rounded-xl" />
                <div className="h-6 bg-slate-900 rounded w-2/3" />
                <div className="h-4 bg-slate-900 rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* UPCOMING SECTION */}
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-brand-text tracking-tight flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping" />
                <span>Upcoming Events</span>
              </h2>

              {upcomingEvents.length === 0 ? (
                <div className="text-center py-12 bg-slate-950 border border-brand-border/50 rounded-3xl text-brand-muted text-sm border-dashed">
                  We are preparing next schedules. Keep an eye out in this space!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingEvents.map(evt => {
                    const alreadyReg = isRegistered(evt);
                    const isStatusSelected = registerStatus?.id === evt.id;
                    return (
                      <div
                        key={evt.id}
                        onClick={() => setSelectedEvent(evt)}
                        className="bg-brand-bg-card/20 border border-brand-border/60 rounded-2xl overflow-hidden hover:scale-101 transition-all cursor-pointer shadow-lg flex flex-col h-full justify-between hover:border-primary/50"
                      >
                        <div>
                          <div className="relative h-44 bg-slate-950">
                            <img
                              src={evt.imageUrl}
                              alt={evt.title}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute top-3 right-3 bg-brand-bg border border-brand-border/80 text-[10px] font-mono font-bold uppercase tracking-wider text-accent px-2.5 py-1 rounded-full">
                              ⭐ {evt.registrationOpen ? 'Open' : 'Full'}
                            </div>
                          </div>

                          <div className="p-6 space-y-3">
                            <div className="flex items-center text-[11px] text-brand-muted font-mono space-x-3">
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-3.5 h-3.5 text-primary" />
                                <span>{evt.date}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Clock className="w-3.5 h-3.5 text-secondary" />
                                <span>{evt.time}</span>
                              </span>
                            </div>

                            <h3 className="font-bold text-brand-text text-sm sm:text-base leading-snug">{evt.title}</h3>
                            <p className="text-xs text-brand-muted line-clamp-3 leading-relaxed">{evt.description}</p>
                          </div>
                        </div>

                        <div className="p-6 pt-0 mt-4">
                          <div className="flex items-center space-x-2 text-[11px] text-brand-muted font-mono mb-4 border-t border-brand-border/40 pt-3">
                            <span className="shrink-0">📌 Location:</span>
                            <span className="truncate text-slate-300">{evt.location}</span>
                          </div>

                          {/* Action Button */}
                          {alreadyReg ? (
                            <button
                              disabled
                              className="w-full py-2.5 bg-emerald-950/20 text-emerald-400 font-semibold rounded-xl text-xs flex items-center justify-center space-x-1 border border-emerald-900/30 shrink-0"
                            >
                              <CheckCircle className="w-4 h-4 text-emerald-400 animate-bounce" />
                              <span>Registered Successfully</span>
                            </button>
                          ) : (
                            <button
                              disabled={!evt.registrationOpen || registeringId === evt.id}
                              onClick={(e) => handleRegister(evt.id, e)}
                              className={`w-full py-2.5 font-bold rounded-xl text-xs transition-colors shrink-0 ${
                                evt.registrationOpen
                                  ? 'bg-primary hover:bg-primary-hover text-white shadow-md shadow-primary/10'
                                  : 'bg-slate-850 text-slate-500 cursor-not-allowed border border-brand-border/40'
                              }`}
                            >
                              {registeringId === evt.id ? 'Registering...' : evt.registrationOpen ? 'Secure My Seat' : 'Registration Closed'}
                            </button>
                          )}

                          {isStatusSelected && (
                            <div className={`mt-3 p-2.5 text-[11px] rounded-lg text-center font-medium leading-relaxed border ${
                              registerStatus.success ? 'bg-emerald-990/20 text-emerald-400 border-emerald-900/30' : 'bg-red-950/20 text-red-400 border-red-900/40'
                            }`}>
                              {registerStatus.msg}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* PAST SECTION */}
            <div className="space-y-6 pt-6 border-t border-brand-border/40">
              <h2 className="text-xl font-bold text-brand-text tracking-tight flex items-center space-x-2">
                <span>Memory Archives (Past Events)</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {pastEvents.map(evt => (
                  <div
                    key={evt.id}
                    className="bg-brand-bg-card/10 border border-brand-border/40 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between opacity-60"
                  >
                    <div>
                      <div className="relative h-36 bg-slate-950 grayscale-60 filter">
                        <img
                          src={evt.imageUrl}
                          alt={evt.title}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="p-5 space-y-2">
                        <p className="text-[10px] text-brand-muted font-mono tracking-wider">{evt.date}</p>
                        <h4 className="font-bold text-brand-text text-xs sm:text-sm line-clamp-1">{evt.title}</h4>
                        <p className="text-xs text-brand-muted leading-relaxed line-clamp-2">{evt.description}</p>
                      </div>
                    </div>
                    <div className="p-5 pt-0 mt-2">
                      <div className="text-[10px] bg-slate-900/40 border border-brand-border/40 p-2 rounded-lg text-brand-muted font-mono text-center">
                        🎯 Event concluded
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* EVENT DETAIL PREVIEW MODAL */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-brand-bg-card border border-brand-border rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl relative block text-brand-text"
            >
              <button
                onClick={() => {
                  setSelectedEvent(null);
                  setRegisterStatus(null);
                }}
                className="absolute top-4 right-4 p-2 bg-slate-950/60 text-white rounded-full hover:bg-slate-950/85 transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>

              <img
                src={selectedEvent.imageUrl}
                alt={selectedEvent.title}
                className="w-full h-52 object-cover border-b border-brand-border/40"
                referrerPolicy="no-referrer"
              />

              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono bg-primary/20 px-2 py-1 rounded text-accent font-bold">
                    🚀 {selectedEvent.registrationOpen ? 'OPEN REGISTRATION' : 'COMPLETED'}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-brand-text tracking-tight pt-1 leading-snug">{selectedEvent.title}</h3>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs text-brand-muted font-mono">
                  <div className="bg-slate-800 p-2.5 rounded-xl flex items-center space-x-2 border border-brand-border/40">
                    <Calendar className="w-4 h-4 text-primary shrink-0" />
                    <span className="truncate">{selectedEvent.date}</span>
                  </div>
                  <div className="bg-slate-800 p-2.5 rounded-xl flex items-center space-x-2 border border-brand-border/40">
                    <Clock className="w-4 h-4 text-secondary shrink-0" />
                    <span className="truncate">{selectedEvent.time}</span>
                  </div>
                </div>

                <div className="bg-slate-800/65 border border-brand-border/50 p-3 rounded-xl flex items-start space-x-2 text-xs text-brand-muted">
                  <MapPin className="text-primary w-4 h-4 shrink-0 mt-0.5" />
                  <span>{selectedEvent.location}</span>
                </div>

                <p className="text-xs text-brand-muted leading-relaxed font-sans max-h-36 overflow-y-auto pr-1">
                  {selectedEvent.description}
                </p>

                <div className="pt-2">
                  {isRegistered(selectedEvent) ? (
                    <div className="w-full py-3 bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 text-xs font-semibold rounded-xl text-center flex items-center justify-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <span>Registered Successfully</span>
                    </div>
                  ) : (
                    <button
                      disabled={!selectedEvent.registrationOpen || registeringId === selectedEvent.id}
                      onClick={(e) => handleRegister(selectedEvent.id, e)}
                      className={`w-full py-3 font-bold rounded-xl text-xs transition-colors shrink-0 ${
                        selectedEvent.registrationOpen
                          ? 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/10'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-brand-border/40'
                      }`}
                    >
                      {registeringId === selectedEvent.id
                        ? 'Processing...'
                        : selectedEvent.registrationOpen
                        ? 'Verify Presence & Register Seat'
                        : 'Registration Closed'}
                    </button>
                  )}

                  {registerStatus?.id === selectedEvent.id && (
                    <div className={`mt-3 p-2.5 text-xs rounded-xl text-center font-medium leading-relaxed border ${
                      registerStatus.success ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/30' : 'bg-red-950/20 text-red-400 border-red-900/30'
                    }`}>
                      {registerStatus.msg}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
