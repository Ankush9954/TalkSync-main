import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PLATFORMS = [
  { id: 'zoom', name: 'Zoom', color: 'bg-blue-600', icon: '📹' },
  { id: 'meet', name: 'Google Meet', color: 'bg-green-600', icon: '📲' },
  { id: 'teams', name: 'Microsoft Teams', color: 'bg-indigo-600', icon: '💼' },
  { id: 'other', name: 'Other', color: 'bg-gray-600', icon: '🎙️' },
];

const DEMO_CALLS = [
  {
    id: 'demo-001',
    client: 'Acme Corp',
    platform: 'zoom',
    status: 'live',
    duration: '23m',
    languages: 'EN → HI',
    participants: 4,
    startTime: '10:30 AM',
  },
  {
    id: 'demo-002',
    client: 'TechStart Inc',
    platform: 'meet',
    status: 'scheduled',
    duration: null,
    languages: 'EN → PA',
    participants: 3,
    startTime: '2:00 PM',
  },
  {
    id: 'demo-003',
    client: 'Global Solutions',
    platform: 'teams',
    status: 'scheduled',
    duration: null,
    languages: 'EN → HI',
    participants: 6,
    startTime: '4:30 PM',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [newCall, setNewCall] = useState({ client: '', platform: 'zoom', targetLang: 'hi' });
  const [showForm, setShowForm] = useState(false);

  const joinCall = (sessionId) => {
    navigate(`/call/${sessionId}`);
  };

  const startNewCall = () => {
    if (!newCall.client.trim()) return;
    const id = `call-${Date.now()}`;
    navigate(`/call/${id}?client=${encodeURIComponent(newCall.client)}&platform=${newCall.platform}&lang=${newCall.targetLang}`);
  };

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col">
      {/* Header */}
      <header className="border-b border-dark-500 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent-purple flex items-center justify-center text-white font-bold text-sm">TS</div>
            <span className="text-xl font-semibold text-white">TalkSync</span>
            <span className="badge badge-green">Live</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <span>Real-time Translation for Client Calls</span>
            <span className="badge badge-purple">EN ↔ HI ↔ PA</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
        {/* Hero */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">Client Call Dashboard</h1>
          <p className="text-gray-400">Real-time English ↔ Hindi ↔ Punjabi translation for Zoom, Google Meet, and Teams calls.</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Active Calls', value: '1', color: 'text-green-400' },
            { label: 'Today\'s Calls', value: '3', color: 'text-blue-400' },
            { label: 'Languages', value: 'EN·HI·PA', color: 'text-purple-400' },
          ].map(stat => (
            <div key={stat.label} className="card p-4">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Calls List */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Scheduled & Active Calls</h2>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
            + New Call
          </button>
        </div>

        {/* New Call Form */}
        {showForm && (
          <div className="card p-5 mb-5 animate-fade-in">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">Start a New Translation Session</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Client Name</label>
                <input
                  className="input w-full"
                  placeholder="e.g. Acme Corp"
                  value={newCall.client}
                  onChange={e => setNewCall(p => ({ ...p, client: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Platform</label>
                <select className="select w-full" value={newCall.platform} onChange={e => setNewCall(p => ({ ...p, platform: e.target.value }))}>
                  {PLATFORMS.map(p => (
                    <option key={p.id} value={p.id}>{p.icon} {p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Translate To</label>
                <select className="select w-full" value={newCall.targetLang} onChange={e => setNewCall(p => ({ ...p, targetLang: e.target.value }))}>
                  <option value="hi">Hindi (हिन्दी)</option>
                  <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={startNewCall} className="btn-primary">Start Session</button>
              <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        )}

        {/* Calls Table */}
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-500">
                <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">Client</th>
                <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">Platform</th>
                <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">Status</th>
                <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">Time</th>
                <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">Languages</th>
                <th className="text-left text-xs text-gray-400 font-medium px-5 py-3">Participants</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {DEMO_CALLS.map((call, i) => {
                const platform = PLATFORMS.find(p => p.id === call.platform);
                return (
                  <tr key={call.id} className={`border-b border-dark-600 hover:bg-dark-600/30 transition-colors ${i === DEMO_CALLS.length - 1 ? 'border-0' : ''}`}>
                    <td className="px-5 py-4">
                      <div className="font-medium text-white">{call.client}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-300">{platform?.icon} {platform?.name}</span>
                    </td>
                    <td className="px-5 py-4">
                      {call.status === 'live' ? (
                        <span className="badge badge-green">● Live {call.duration && `· ${call.duration}`}</span>
                      ) : (
                        <span className="badge badge-yellow">◷ Scheduled</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-400">{call.startTime}</td>
                    <td className="px-5 py-4">
                      <span className="badge badge-blue">{call.languages}</span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-400">{call.participants} members</td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => joinCall(call.id)}
                        className="text-xs btn-primary py-1.5 px-3"
                      >
                        {call.status === 'live' ? 'Join' : 'Start'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Platform badges */}
        <div className="flex gap-3 mt-6 items-center">
          <span className="text-xs text-gray-500">Works with:</span>
          {PLATFORMS.filter(p => p.id !== 'other').map(p => (
            <span key={p.id} className="text-xs text-gray-400 bg-dark-600 px-3 py-1 rounded-full border border-dark-400">
              {p.icon} {p.name}
            </span>
          ))}
        </div>
      </main>
    </div>
  );
}
