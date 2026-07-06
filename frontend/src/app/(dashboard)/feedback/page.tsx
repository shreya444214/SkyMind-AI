'use client';

import React, { useState, useMemo } from 'react';
import { 
  MessageSquare, 
  Star, 
  ThumbsUp, 
  ThumbsDown, 
  AlertTriangle, 
  Smile, 
  Meh, 
  Frown,
  Search,
  Filter,
  BarChart2,
  TrendingUp,
  Tag,
  Calendar
} from 'lucide-react';

// Interfaces
interface Review {
  id: string;
  passengerName: string;
  loyaltyLevel: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'None';
  rating: number; // 1-5
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  date: string;
  topic: string;
  comment: string;
  flightNumber: string;
}

interface TopicBreakdown {
  name: string;
  frequency: number;
  sentimentTrend: 'Positive' | 'Neutral' | 'Negative';
  percentage: number; // For rendering bars
}

// Mock Reviews Data
const MOCK_REVIEWS: Review[] = [
  {
    id: "rev-1",
    passengerName: "Aisha Al-Thani",
    loyaltyLevel: "Platinum",
    rating: 5,
    sentiment: "Positive",
    date: "2026-06-27",
    topic: "Seating",
    comment: "The Qsuite cabin layout is absolutely spectacular. Privacy is unparalleled, and the dining on-demand menu was executed flawlessly.",
    flightNumber: "QR101"
  },
  {
    id: "rev-2",
    passengerName: "Marcus Vance",
    loyaltyLevel: "Gold",
    rating: 4,
    sentiment: "Positive",
    date: "2026-06-26",
    topic: "Crew",
    comment: "Cabin crew was extremely attentive. There was a minor delay at the DOH transfer counter, but the staff managed it professionally.",
    flightNumber: "QR702"
  },
  {
    id: "rev-3",
    passengerName: "Fatima Al-Sayed",
    loyaltyLevel: "Silver",
    rating: 3,
    sentiment: "Neutral",
    date: "2026-06-25",
    topic: "Delays",
    comment: "The flight was on time, but getting wheelchair assistance at MAD gate took almost 20 minutes after landing. Support should be faster.",
    flightNumber: "QR147"
  },
  {
    id: "rev-4",
    passengerName: "John Smith",
    loyaltyLevel: "None",
    rating: 1,
    sentiment: "Negative",
    date: "2026-06-24",
    topic: "Baggage",
    comment: "My baggage did not arrive on the conveyor belt at LHR. It was left in Doha. Customer support took forever to register the claim.",
    flightNumber: "QR101"
  },
  {
    id: "rev-5",
    passengerName: "Yuki Tanaka",
    loyaltyLevel: "Platinum",
    rating: 5,
    sentiment: "Positive",
    date: "2026-06-23",
    topic: "Food",
    comment: "Sublime meal services. The Wagyu beef and lobster tail were gourmet restaurant standard. Highly recommended culinary team.",
    flightNumber: "QR806"
  },
  {
    id: "rev-6",
    passengerName: "Sarah Jenkins",
    loyaltyLevel: "Gold",
    rating: 2,
    sentiment: "Negative",
    date: "2026-06-22",
    topic: "Lounges",
    comment: "Al Mourjan lounge was extremely overcrowded during the 2 AM transit bank. Hard to find seating, and shower queues exceeded 45 minutes.",
    flightNumber: "QR836"
  },
  {
    id: "rev-7",
    passengerName: "Amara Okeke",
    loyaltyLevel: "Bronze",
    rating: 4,
    sentiment: "Positive",
    date: "2026-06-21",
    topic: "Crew",
    comment: "Very warm welcome by the cabin lead. They made sure my baby had a cot set up immediately after takeoff.",
    flightNumber: "QR1403"
  },
  {
    id: "rev-8",
    passengerName: "David Villa",
    loyaltyLevel: "None",
    rating: 2,
    sentiment: "Negative",
    date: "2026-06-20",
    topic: "Seating",
    comment: "Economy seats in the B777 were quite narrow, and the onboard entertainment screen kept crashing. Needs maintenance.",
    flightNumber: "QR147"
  }
];

// Topic Frequency list
const MOCK_TOPICS: TopicBreakdown[] = [
  { name: "Seating Comfort", frequency: 45, sentimentTrend: "Positive", percentage: 90 },
  { name: "Cabin Food & Drinks", frequency: 38, sentimentTrend: "Positive", percentage: 76 },
  { name: "Crew Hospitality", frequency: 32, sentimentTrend: "Positive", percentage: 64 },
  { name: "Flight Delays", frequency: 24, sentimentTrend: "Negative", percentage: 48 },
  { name: "Lounge Services", frequency: 18, sentimentTrend: "Neutral", percentage: 36 },
  { name: "Baggage Claims", frequency: 15, sentimentTrend: "Negative", percentage: 30 }
];

export default function CustomerFeedbackDashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState<'All' | 'Positive' | 'Neutral' | 'Negative'>('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');

  // 1. Calculations for Rating Statistics
  const stats = useMemo(() => {
    const total = MOCK_REVIEWS.length;
    if (total === 0) return { avgCsat: 0, positivePct: 0, neutralPct: 0, negativePct: 0 };

    let sum = 0;
    let posCount = 0;
    let neuCount = 0;
    let negCount = 0;

    MOCK_REVIEWS.forEach(rev => {
      sum += rev.rating;
      if (rev.sentiment === 'Positive') posCount++;
      else if (rev.sentiment === 'Neutral') neuCount++;
      else if (rev.sentiment === 'Negative') negCount++;
    });

    return {
      avgCsat: Number((sum / total).toFixed(1)),
      positivePct: Math.round((posCount / total) * 100),
      neutralPct: Math.round((neuCount / total) * 100),
      negativePct: Math.round((negCount / total) * 100)
    };
  }, []);

  // 2. Filter Review Feed
  const filteredReviews = useMemo(() => {
    return MOCK_REVIEWS.filter(rev => {
      const matchesSearch = rev.comment.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                            rev.passengerName.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                            rev.flightNumber.toLowerCase().includes(searchQuery.toLowerCase().trim());
      
      const matchesSentiment = sentimentFilter === 'All' || rev.sentiment === sentimentFilter;
      const matchesTopic = topicFilter === 'All' || rev.topic === topicFilter;

      return matchesSearch && matchesSentiment && matchesTopic;
    });
  }, [searchQuery, sentimentFilter, topicFilter]);

  // Sentiment colors helper
  const getSentimentStyles = (sentiment: Review['sentiment']) => {
    switch (sentiment) {
      case 'Positive':
        return {
          badge: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
          indicator: '🟢',
          text: 'text-emerald-400'
        };
      case 'Neutral':
        return {
          badge: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
          indicator: '🟡',
          text: 'text-amber-400'
        };
      case 'Negative':
      default:
        return {
          badge: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
          indicator: '🔴',
          text: 'text-rose-400'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* ────────────────── Header ────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            Customer Feedback <span className="text-[#C5A871]">Desk</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Analyze customer satisfaction metrics (CSAT), passenger testimonial feeds, and top operational feedback topics.
          </p>
        </div>
        <div className="bg-slate-900/60 border border-white/5 px-4 py-2 rounded-xl flex items-center gap-3 text-xs">
          <MessageSquare className="w-4 h-4 text-[#C5A871]" />
          <span className="text-slate-400">Total Reviews Analysed:</span>
          <span className="text-white font-extrabold">{MOCK_REVIEWS.length}</span>
        </div>
      </div>

      {/* ────────────────── Row 1: Statistics Widgets ────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        
        {/* Widget 1: Average CSAT */}
        <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-5 flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Average CSAT Rating</span>
            <span className="text-xs font-mono font-bold text-[#C5A871] bg-[#C5A871]/10 px-2 py-0.5 rounded border border-[#C5A871]/20">Target: 4.5</span>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-heading font-extrabold text-white">{stats.avgCsat}</span>
            <span className="text-slate-500 text-lg">/ 5.0</span>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star 
                key={idx} 
                className={`w-4 h-4 ${idx < Math.round(stats.avgCsat) ? 'text-[#C5A871] fill-[#C5A871]' : 'text-slate-700'}`} 
              />
            ))}
          </div>
        </div>

        {/* Widget 2: Positive Distribution */}
        <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-5 flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500 uppercase font-bold tracking-wider">Positive Sentiment</span>
            <Smile className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-heading font-extrabold text-emerald-400">{stats.positivePct}%</div>
          <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.positivePct}%` }} />
          </div>
        </div>

        {/* Widget 3: Neutral Distribution */}
        <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-5 flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500 uppercase font-bold tracking-wider">Neutral Sentiment</span>
            <Meh className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-heading font-extrabold text-amber-400">{stats.neutralPct}%</div>
          <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${stats.neutralPct}%` }} />
          </div>
        </div>

        {/* Widget 4: Negative Distribution */}
        <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-5 flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500 uppercase font-bold tracking-wider">Negative Sentiment</span>
            <Frown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-heading font-extrabold text-rose-400">{stats.negativePct}%</div>
          <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500 rounded-full" style={{ width: `${stats.negativePct}%` }} />
          </div>
        </div>

      </div>

      {/* ────────────────── Row 2: Split Review Feed / Word Breakdown ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns (2/3): Reviews Feed */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Feed Filter controls */}
          <div className="glass rounded-xl p-4 border border-white/5 bg-slate-900/40 grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Search Feed</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Keyword, flight, passenger..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-2 bg-slate-950/60 border border-white/5 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-[#C5A871] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Sentiment Filter</label>
              <select
                value={sentimentFilter}
                onChange={(e) => setSentimentFilter(e.target.value as any)}
                className="w-full text-xs px-3 py-2 bg-slate-950/60 border border-white/5 rounded-lg text-white focus:outline-none focus:border-[#C5A871] transition-all"
              >
                <option value="All">All Sentiments</option>
                <option value="Positive">🟢 Positive Reviews</option>
                <option value="Neutral">🟡 Neutral Reviews</option>
                <option value="Negative">🔴 Negative Reviews</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1.5 uppercase tracking-wider">Topic Filter</label>
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-950/60 border border-white/5 rounded-lg text-white focus:outline-none focus:border-[#C5A871] transition-all"
              >
                <option value="All">All Topics</option>
                <option value="Seating">Seating Comfort</option>
                <option value="Crew">Crew Hospitality</option>
                <option value="Delays">Flight Delays</option>
                <option value="Food">Food & Catering</option>
                <option value="Lounges">Transit Lounges</option>
                <option value="Baggage">Baggage Analytics</option>
              </select>
            </div>
          </div>

          {/* Feed List */}
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
            {filteredReviews.map((rev) => {
              const styles = getSentimentStyles(rev.sentiment);
              return (
                <div 
                  key={rev.id}
                  className="glass rounded-2xl border border-white/5 p-5 bg-slate-900/10 space-y-3.5 hover:border-white/10 transition-all"
                >
                  {/* Top: Name and Stars */}
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-white font-heading">{rev.passengerName}</h3>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                        {rev.loyaltyLevel !== 'None' && (
                          <span className="font-semibold text-[#C5A871] bg-[#C5A871]/10 px-1.5 py-0.5 rounded border border-[#C5A871]/20">
                            {rev.loyaltyLevel} Member
                          </span>
                        )}
                        <span>Flight: <strong className="text-slate-300">{rev.flightNumber}</strong></span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${styles.badge}`}>
                        {styles.indicator} {rev.sentiment}
                      </span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star 
                            key={idx} 
                            className={`w-3 h-3 ${idx < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Body Comment */}
                  <p className="text-xs text-slate-300 leading-relaxed font-sans italic">
                    "{rev.comment}"
                  </p>

                  {/* Bottom: Date and Topic tag */}
                  <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-white/5 pt-2.5">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(rev.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1 bg-slate-950/80 px-2.5 py-1 rounded text-slate-400 border border-white/5 font-semibold text-[9px] uppercase tracking-wide">
                      <Tag className="w-3 h-3 text-[#C5A871]" />
                      {rev.topic}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredReviews.length === 0 && (
              <div className="glass border border-white/5 rounded-2xl p-16 text-center text-xs text-slate-500">
                No customer testimonials match the active filter configurations.
              </div>
            )}
          </div>

        </div>

        {/* Right Column (1/3): Topic Breakdown & Word frequency bars */}
        <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-6 space-y-6">
          <div className="border-b border-white/5 pb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#C5A871]" />
              Topic Breakdown & Analytics
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">Topic frequency bars showing volume of passenger comments.</p>
          </div>

          {/* Frequency Bars list */}
          <div className="space-y-4">
            {MOCK_TOPICS.map((topic) => {
              let trendColor = 'text-emerald-400 bg-emerald-500/10';
              if (topic.sentimentTrend === 'Neutral') trendColor = 'text-amber-400 bg-amber-500/10';
              if (topic.sentimentTrend === 'Negative') trendColor = 'text-rose-400 bg-rose-500/10';

              return (
                <div key={topic.name} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-300">{topic.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400">({topic.frequency})</span>
                      <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${trendColor}`}>
                        {topic.sentimentTrend}
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Bar */}
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        topic.sentimentTrend === 'Positive'
                          ? 'bg-emerald-500'
                          : topic.sentimentTrend === 'Neutral'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${topic.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Key Insights Alert */}
          <div className="bg-slate-950/60 border border-white/5 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#C5A871]" />
              Executive AI Insight
            </h4>
            <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc pl-4">
              <li>Premium cabins (Qsuite) maintain 100% positive sentiment scoring.</li>
              <li>Al Mourjan lounge crowding is driving a rise in negative feedback on Twitter and email.</li>
              <li>Baggage delays are localized to LHR conveyor belt outages.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
