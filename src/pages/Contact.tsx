import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle, Heart, CheckCircle2 } from 'lucide-react';

export default function Contact() {
  const [formType, setFormType] = useState<'contact' | 'prayer'>('contact');
  const [inputs, setInputs] = useState({ name: '', email: '', subject: '', message: '', targetRequest: '' });
  const [submitted, setSubmitted] = useState(false);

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
                  <span className="text-brand-text">Harvest Citadel Building, 10 Salvation Avenue, Ikeja, Lagos, Nigeria.</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-brand-text">+234 812 345 6789</span>
                </li>
                <li className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-brand-text">teens@harvestcitadel.org</span>
                </li>
              </ul>
              
              <div className="pt-2 border-t border-brand-border/40 text-[11px] text-brand-muted">
                <p className="font-semibold text-brand-text">Pastor-on-Duty Hotline:</p>
                <p className="mt-1 leading-relaxed">Available 24/7 for urgent distress, counseling emergencies, or academic guidance.</p>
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

      </div>
    </div>
  );
}
