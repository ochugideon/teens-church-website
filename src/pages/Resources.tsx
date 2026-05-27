import React, { useState } from 'react';
import { BookOpen, FileText, Play, Download, Search, CheckCircle, ExternalLink } from 'lucide-react';

interface ResourceItem {
  id: string;
  title: string;
  category: 'Study Guide' | 'Worksheet' | 'Video Devotional' | 'Sermon Summary';
  description: string;
  format: 'PDF File' | 'YouTube Video' | 'Web Text';
  sizeOrDuration: string;
  author: string;
  highlights: string[];
}

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<string>('All');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const resources: ResourceItem[] = [
    {
      id: 'res_d1',
      title: 'Romans Chapters 5-8 Deep-Dive Analysis',
      category: 'Study Guide',
      description: 'An interactive study guide detailing justification by faith, life in the Spirit, and our eternal security in Christ. Includes quiz pointers.',
      format: 'PDF File',
      sizeOrDuration: '2.4 MB',
      author: 'Pastor John Mark',
      highlights: ['Grace vs Law explanations', 'Memory verses from Romans 8', 'Reflection discussion questions']
    },
    {
      id: 'res_d2',
      title: 'Managing High School Peer Pressure',
      category: 'Worksheet',
      description: 'A practical self-evaluation worksheet helping youth formulate polite scriptural boundaries, evaluate close friendships, and make moral goals.',
      format: 'PDF File',
      sizeOrDuration: '1.1 MB',
      author: 'Sister Deborah James',
      highlights: ['Evaluating friend lists exercise', '3-step boundary response guide', 'Prayer points directory']
    },
    {
      id: 'res_d3',
      title: 'Who is Google Generative AI for Teens? (Video Devotional)',
      category: 'Video Devotional',
      description: 'An engaging video panel discussion showing youth how to safely leverage AI tools for homework planning while maintaining sound Biblical critical logic.',
      format: 'YouTube Video',
      sizeOrDuration: '14 minutes',
      author: 'Teens Tech Crew',
      highlights: ['Using AI for research safely', 'Differentiating tool logic from Bible truth', 'Productivity hacks']
    },
    {
      id: 'res_d4',
      title: 'Sermon Summary: Unleashing the Daniel Spirit',
      category: 'Sermon Summary',
      description: 'A structured transcript highlight explaining why Daniel, Hananiah, Mishael, and Azariah were certified ten times better than the magicians of Babylon.',
      format: 'Web Text',
      sizeOrDuration: '5 min read',
      author: 'Bro. David Chinedu',
      highlights: ['Core value of self-discipline', 'Significance of dietary choices in scripture', 'Excelling in sciences/studies']
    },
    {
      id: 'res_d5',
      title: 'The Prophetic Purpose of Intercession',
      category: 'Study Guide',
      description: 'An introduction into high-capacity prayers for teenagers. Learn how to construct deep personal journals of intercession for other people.',
      format: 'PDF File',
      sizeOrDuration: '1.8 MB',
      author: 'Pastor John Mark',
      highlights: ['Scriptures on intercession', 'Daily prayer circle tracker templates', 'Answers database diary']
    }
  ];

  const filtered = resources.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'All' || item.category === activeTab;
    return matchesSearch && matchesTab;
  });

  const categories = ['All', 'Study Guide', 'Worksheet', 'Video Devotional', 'Sermon Summary'];

  const handleDownloadFake = (item: ResourceItem) => {
    setDownloadedId(item.id);
    setTimeout(() => {
      setDownloadedId(null);
    }, 4000);
  };

  return (
    <div className="bg-brand-bg min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans text-brand-text">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* HEADER */}
        <div className="text-center space-y-2">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-primary">Discipleship Center</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-text leading-tight">Growth Resources</h1>
          <p className="text-brand-muted text-sm max-w-xl mx-auto leading-relaxed">
            Download our study booklets, homework templates, sermon highlight pamphlets, and watch our technological devotional panels.
          </p>
        </div>

        {/* CONTROLS (SEARCH & TABS) */}
        <div className="space-y-4">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute top-3.5 left-4 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search guides, worksheets, summaries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-brand-border/60 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-xs text-brand-text bg-brand-bg-card"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-1.5 pt-2">
            {categories.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  activeTab === tab
                    ? 'bg-primary text-white border-primary shadow-md shadow-primary/15'
                    : 'bg-brand-bg-card text-brand-muted border-brand-border/60 hover:text-brand-text hover:bg-brand-bg-card/80'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* RESOURCES LIST */}
        <div className="space-y-6">
          {filtered.length > 0 ? (
            filtered.map(item => (
              <div key={item.id} className="bg-brand-bg-card/25 border border-brand-border/60 rounded-2xl p-6 shadow-lg hover:border-primary/40 transition-all grid grid-cols-1 md:grid-cols-4 gap-6">
                
                {/* Meta details column */}
                <div className="md:col-span-1 space-y-3">
                  <span className={`inline-flex px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-lg border ${
                    item.category === 'Study Guide' ? 'bg-purple-950/40 text-accent border-purple-900/30' :
                    item.category === 'Worksheet' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30' :
                    item.category === 'Video Devotional' ? 'bg-rose-950/40 text-rose-400 border-rose-900/30' : 'bg-blue-950/40 text-secondary border-blue-900/30'
                  }`}>
                    {item.category}
                  </span>
                  
                  <div className="text-[11px] font-mono text-brand-muted space-y-1.5">
                    <p>📦 Format: <span className="font-semibold text-brand-text">{item.format}</span></p>
                    <p>💾 Size: <span className="font-semibold text-brand-text">{item.sizeOrDuration}</span></p>
                    <p>✍️ Writer: <span className="font-semibold text-brand-text truncate block">{item.author}</span></p>
                  </div>
                </div>

                {/* Info summary block */}
                <div className="md:col-span-2 space-y-3">
                  <h3 className="font-bold text-brand-text text-sm sm:text-base leading-tight tracking-tight">{item.title}</h3>
                  <p className="text-xs text-brand-muted leading-relaxed">{item.description}</p>
                  
                  <div className="space-y-1.5 pt-2">
                    <p className="text-[10px] font-mono uppercase font-bold text-slate-400 tracking-wider">Inside this document:</p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
                      {item.highlights.map((h, idx) => (
                        <li key={idx} className="flex items-center space-x-1.5 text-brand-muted">
                          <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 animate-pulse" />
                          <span className="truncate text-brand-text">{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* CTA Action button */}
                <div className="md:col-span-1 flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-brand-border/40 pt-4 md:pt-0 pl-0 md:pl-4 space-y-2">
                  {item.format === 'YouTube Video' ? (
                    <a
                      href="https://youtube.com"
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-2.5 px-4 bg-secondary hover:bg-secondary-hover text-white font-semibold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-secondary/10 transition-all"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Stream devotional</span>
                    </a>
                  ) : (
                    <button
                      onClick={() => handleDownloadFake(item)}
                      className="w-full py-2.5 px-4 bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-primary/10 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download now</span>
                    </button>
                  )}

                  {downloadedId === item.id && (
                    <span className="text-[10px] font-sans font-bold text-emerald-400 animate-bounce leading-tight text-center pt-1">
                      🎉 Saved to downloads folder!
                    </span>
                  )}
                </div>

              </div>
            ))
          ) : (
            <div className="text-center py-16 bg-brand-bg-card/30 border border-brand-border/50 rounded-3xl text-sm text-brand-muted border-dashed">
              No growth resources found match your query. Try a different keyword!
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
