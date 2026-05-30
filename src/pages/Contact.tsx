import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, Heart, CheckCircle2, Copy, Check, ExternalLink, Compass } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';

const getAPIKey = () => {
  try {
    const key = (globalThis as any).process?.env?.GOOGLE_MAPS_PLATFORM_KEY;
    if (key) return key;
  } catch (e) {}

  return '';
};

const API_KEY =
  getAPIKey() ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

// A valid Google Maps Platform key always starts with "AIzaSy" and has a non-zero length.
// Under other situations, fallback to our beautiful guidance banner to avoid InvalidKeyMapError crashes.
const hasValidKey = typeof API_KEY === 'string' && API_KEY.trim().startsWith('AIzaSy');

export default function Contact() {
  const [selectedBranch, setSelectedBranch] = useState<'lagos' | 'uyo'>('lagos');
  const [copied, setCopied] = useState(false);
  const [formType, setFormType] = useState<'contact' | 'prayer'>('contact');
  const [inputs, setInputs] = useState({ name: '', email: '', subject: '', message: '', targetRequest: '' });
  const [submitted, setSubmitted] = useState(false);

  const branches = {
    lagos: {
      name: "Insight Bible Church (Headquarters)",
      address: "Nsikak Eduok Road, Uyo, Akwa Ibom, Nigeria",
      phone: "+234 812 345 6789",
      lat: 6.595963,
      lng: 3.351651
    },
    uyo: {
      name: "Insight Bible Church Mbiabong",
      address: "10 Chief Udo Eno Street, Uyo, Akwa Ibom, Nigeria",
      phone: "+234 809 876 5432",
      lat: 5.031535,
      lng: 7.947231
    }
  };

  const branchInfo = branches[selectedBranch];

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(branchInfo.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branchInfo.address)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setInputs({ name: '', email: '', subject: '', message: '', targetRequest: '' });
    }, 4000);
  };

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans text-brand-text">
      <div className="max-w-5xl mx-auto space-y-10">
        
        {/* HEADER */}
        <div className="text-center space-y-2">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Connect With Shepherds</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-text leading-tight">Get in Touch</h1>
          <p className="text-brand-muted text-sm max-w-xl mx-auto leading-relaxed">
            Have questions about group assignments? Want parents counselling or wish to dispatch a confidential prayer petition? Drop us a prompt!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* GENERAL INFORMATIONS */}
          <div className="space-y-6 lg:col-span-1">
            <div className="bg-brand-bg-card p-6 rounded-2xl space-y-5 border border-brand-border/60 shadow-lg">
              <h3 className="text-brand-text font-bold text-sm uppercase tracking-wider">Church Head Office</h3>
              
              <ul className="space-y-4 text-xs font-sans text-brand-muted">
                <li className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-brand-text">Insight Bible Church Building, Uduot Jack Avenue, Uyo, Akwa Ibom, Nigeria.</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-brand-text">+234 812 345 6789</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-brand-text">teens@gmail.com</span>
                </li>
              </ul>
              
              <div className="pt-2 border-t border-brand-border/40 text-[11px] text-brand-muted">
                <p className="font-semibold text-brand-text">Pastor-on-Duty Hotline:</p>
                <p className="mt-1 leading-relaxed">Available 24/7 for urgent distress, counseling emergencies, or guidance.</p>
              </div>
            </div>

            <div className="bg-brand-bg-card/30 border border-brand-border/60 p-6 rounded-2xl space-y-3 shadow-md">
              <h4 className="font-bold text-brand-text font-sans text-xs uppercase tracking-wider flex items-center space-x-1.5">
                <HelpCircle className="w-4 h-4 text-primary" />
                <span>Parent Counselling</span>
              </h4>
              <p className="text-xs text-brand-muted leading-relaxed font-sans">
                We organize monthly parent-teacher panels to exchange notes on the cognitive and spiritual progression of the teenagers. Send an email to secure appointment coordinates.
              </p>
            </div>
          </div>

          {/* MESSAGE FORM / PRAYER FORM CONTAINER */}
          <div className="lg:col-span-2 bg-brand-bg-card/25 border border-brand-border/60 p-8 rounded-2xl shadow-lg space-y-6">
            
            {/* TOGGLE TABS */}
            <div className="flex border-b border-brand-border/40 pb-1">
              <button
                type="button"
                onClick={() => { setFormType('contact'); setSubmitted(false); }}
                className={`pb-3 text-xs font-bold font-mono tracking-wider uppercase border-b-2 px-4 transition-all ${
                  formType === 'contact' ? 'border-primary text-primary' : 'border-transparent text-brand-muted hover:text-brand-text'
                }`}
              >
                📝 General Inquiry Form
              </button>
              <button
                type="button"
                onClick={() => { setFormType('prayer'); setSubmitted(false); }}
                className={`pb-3 text-xs font-bold font-mono tracking-wider uppercase border-b-2 px-4 transition-all ${
                  formType === 'prayer' ? 'border-primary text-primary' : 'border-transparent text-brand-muted hover:text-brand-text'
                }`}
              >
                🙏 Submit Prayer Request
              </button>
            </div>

            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <div className="w-12 h-12 bg-emerald-950/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-900/30">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 animate-bounce" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-brand-text font-sans">
                  {formType === 'contact' ? 'Message Sent successfully!' : 'Prayer Request Logged!'}
                </h3>
                <p className="text-xs text-brand-muted max-w-sm mx-auto leading-relaxed">
                  {formType === 'contact' 
                    ? "Thank you for reaching out. A ministry supervisor will respond in your mailbox within 24 working hours."
                    : "The youth coordinates and intercession leaders will confidently stand in prayer with you this Saturday circle."}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {formType === 'contact' ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase font-bold text-brand-muted">Full Name</label>
                        <input
                          type="text"
                          required
                          value={inputs.name}
                          onChange={(e) => setInputs({ ...inputs, name: e.target.value })}
                          placeholder="e.g. Samuel Adebayo"
                          className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-brand-bg-card text-brand-text outline-none text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono uppercase font-bold text-brand-muted">Email Address</label>
                        <input
                          type="email"
                          required
                          value={inputs.email}
                          onChange={(e) => setInputs({ ...inputs, email: e.target.value })}
                          placeholder="sam@example.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-brand-bg-card text-brand-text outline-none text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono uppercase font-bold text-brand-muted">Subject / Category</label>
                      <select
                        value={inputs.subject}
                        onChange={(e) => setInputs({ ...inputs, subject: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-brand-bg-card text-brand-text outline-none text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      >
                        <option value="">Choose a category...</option>
                        <option value="group_assignment">Group Class Assignments</option>
                        <option value="volunteering">Volunteering in departments</option>
                        <option value="parents_chat">Arrange a pastoral chat</option>
                        <option value="technical">Quiz Portal Help</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono uppercase font-bold text-brand-muted">Your Message</label>
                      <textarea
                        required
                        rows={4}
                        value={inputs.message}
                        onChange={(e) => setInputs({ ...inputs, message: e.target.value })}
                        placeholder="Please write down your questions or descriptions clearly..."
                        className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-brand-bg-card text-brand-text outline-none text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono uppercase font-bold text-brand-muted">Whom are we praying for? (Optional)</label>
                      <input
                        type="text"
                        value={inputs.name}
                        onChange={(e) => setInputs({ ...inputs, name: e.target.value })}
                        placeholder="Can write initials, own name, or leave empty for anonymous"
                        className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-brand-bg-card text-brand-text outline-none text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono uppercase font-bold text-brand-muted">Confidential Contact Info (Email or Phonenumber, optional)</label>
                      <input
                        type="text"
                        value={inputs.email}
                        onChange={(e) => setInputs({ ...inputs, email: e.target.value })}
                        placeholder="So shepherds can follow up after intercessions"
                        className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-brand-bg-card text-brand-text outline-none text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono uppercase font-bold text-brand-muted">Prayer Intentions / Petitions</label>
                      <textarea
                        required
                        rows={5}
                        value={inputs.targetRequest}
                        onChange={(e) => setInputs({ ...inputs, targetRequest: e.target.value })}
                        placeholder="Describe what area of life, health, exam grades, or family challenges you'd like us to focus prayers on..."
                        className="w-full px-4 py-2.5 rounded-xl border border-brand-border/60 bg-brand-bg-card text-brand-text outline-none text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>

                    <div className="p-3.5 bg-primary/10 border border-primary/20 rounded-xl text-[11px] text-accent leading-normal flex items-start space-x-2">
                      <Heart className="w-4 h-4 text-primary shrink-0 mt-0.5 fill-primary/10 animate-pulse" />
                      <span>Confidentiality alert: All prayer guidelines are kept strictly confidential between the regional pastor and intercession heads.</span>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl text-xs flex justify-center items-center space-x-2 shadow-lg shadow-primary/20 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>{formType === 'contact' ? 'Submit Inquiry' : 'Dispatch Prayer Request'}</span>
                </button>

              </form>
            )}

          </div>

        </div>

        {/* MAP COMPONENT FEATURE */}
        <div id="church-map-section" className="bg-brand-bg-card/30 border border-brand-border/60 rounded-3xl overflow-hidden shadow-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-primary flex items-center gap-1.5">
                <Compass className="w-4 h-4 animate-spin-slow" /> Interactive Map Direction
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-brand-text">Locate Our Churches</h2>
              <p className="text-xs text-brand-muted max-w-lg">
                Select an assembly below to instantly adjust the map pointer position, view physical location coordinates, or map direct traveling advice.
              </p>
            </div>
            
            {/* Assembly toggler buttons */}
            <div className="flex bg-brand-bg border border-brand-border/60 p-1.5 rounded-2xl gap-1">
              <button
                type="button"
                onClick={() => setSelectedBranch('lagos')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedBranch === 'lagos'
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-brand-muted hover:text-brand-text bg-transparent'
                }`}
              >
                🇳🇬 Ikeja, Lagos (HQ)
              </button>
              <button
                type="button"
                onClick={() => setSelectedBranch('uyo')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedBranch === 'uyo'
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-brand-muted hover:text-brand-text bg-transparent'
                }`}
              >
                🇳🇬 Uyo, Akwa Ibom
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Branch Meta Details Card */}
            <div className="lg:col-span-4 bg-brand-bg-card border border-brand-border/60 p-6 rounded-2xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="bg-primary/10 border border-primary/25 rounded-xl px-3 py-1 text-[10px] font-bold font-mono text-primary inline-block">
                  {selectedBranch === 'lagos' ? 'HQ Assembly' : 'Regional Branch'}
                </div>
                
                <h3 className="text-base font-bold text-brand-text">{branchInfo.name}</h3>
                
                <div className="space-y-3 text-xs text-brand-muted">
                  <div className="flex items-start space-x-2.5">
                    <MapPin className="w-4.5 h-4.5 text-primary shrink-0 mt-0.5" />
                    <span>{branchInfo.address}</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Phone className="w-4.5 h-4.5 text-primary shrink-0" />
                    <span>{branchInfo.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <span className="font-mono text-[10px] bg-brand-bg px-2.5 py-1 rounded-md border border-brand-border/45">
                      Lat: {branchInfo.lat.toFixed(6)}
                    </span>
                    <span className="font-mono text-[10px] bg-brand-bg px-2.5 py-1 rounded-md border border-brand-border/45">
                      Lng: {branchInfo.lng.toFixed(6)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2 pt-4 border-t border-brand-border/40">
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="flex-1 py-2.5 bg-brand-bg hover:bg-brand-bg-card border border-brand-border/70 text-brand-text rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 bg-primary/10 hover:bg-primary/15 text-primary border border-primary/20 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Google Maps</span>
                </a>
              </div>
            </div>

            {/* Live Map or API Missing Splash Box Area */}
            <div className="lg:col-span-8 h-[380px] bg-brand-bg border border-brand-border/60 rounded-2xl overflow-hidden relative shadow-inner">
              {hasValidKey ? (
                <APIProvider apiKey={API_KEY} version="weekly">
                  <Map
                    center={{ lat: branchInfo.lat, lng: branchInfo.lng }}
                    zoom={15}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '380px' }}
                    {...({
                      disableDefaultUI: false,
                      styles: [
                        { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                        { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                        { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                      ],
                    } as any)}
                  >
                    <AdvancedMarker position={{ lat: branchInfo.lat, lng: branchInfo.lng }} title={branchInfo.name}>
                      <Pin background="#eb5e28" glyphColor="#fff" borderColor="#c54e20" />
                    </AdvancedMarker>
                  </Map>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-brand-bg-card p-6 text-center select-none font-sans">
                  <div className="max-w-md space-y-4">
                    <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-full flex items-center justify-center mx-auto text-xl animate-pulse">
                      📍
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-brand-text">Google Maps API Key Required</h4>
                      <p className="text-[11px] text-brand-muted leading-relaxed">
                        To activate this live interactive map, a Google Maps Platform API key is required. You can load it easily in just virtual minutes.
                      </p>
                    </div>
                    
                    <div className="text-left text-[11px] bg-brand-bg border border-brand-border/60 p-3.5 rounded-xl space-y-2 mt-2 font-sans leading-relaxed text-brand-muted">
                      <p>1. <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-semibold inline-flex items-center gap-0.5">Get an API Key <ExternalLink className="w-3 h-3" /></a></p>
                      <p>2. Paste Where needed:</p>
                      <ul className="list-disc pl-4 space-y-1 text-[10px]">
                        <li>Open <strong className="text-brand-text">Settings</strong> (⚙️ gear icon, top-right corner)</li>
                        <li>Go to <strong className="text-brand-text">Secrets</strong> tab</li>
                        <li>Add <code className="bg-brand-bg-card px-1 py-0.5 rounded text-white font-mono">GOOGLE_MAPS_PLATFORM_KEY</code> and save</li>
                      </ul>
                    </div>
                    <p className="text-[10px] text-brand-muted/70 italic">The application will compile and auto-refresh with the real maps once saved.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
