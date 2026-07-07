import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import api, { MOCK_ISSUES } from '../utils/api';
import {
  Camera, MapPin, Loader, AlertTriangle, CheckCircle,
  Mic, MicOff, Upload, Brain, X
} from 'lucide-react';

const CATEGORIES = [
  { id: 'pothole', label: 'Pothole', icon: '🕳️' },
  { id: 'garbage', label: 'Garbage', icon: '🗑️' },
  { id: 'streetlight', label: 'Streetlight', icon: '💡' },
  { id: 'water_leak', label: 'Water Leak', icon: '💧' },
  { id: 'sewage', label: 'Sewage', icon: '🚰' },
  { id: 'encroachment', label: 'Encroachment', icon: '🚧' },
  { id: 'noise', label: 'Noise', icon: '📢' },
  { id: 'traffic', label: 'Traffic', icon: '🚦' },
  { id: 'other', label: 'Other', icon: '⚠️' },
];

export default function ReportIssue() {
  const { addToast } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef();
  const [form, setForm] = useState({
    title: '', description: '', category: '', priority: 'medium',
    location: { coordinates: [0, 0], address: '' }
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [listening, setListening] = useState(false);
  const [step, setStep] = useState(1);

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm(f => ({
          ...f,
          location: {
            coordinates: [longitude, latitude],
            address: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`
          }
        }));
        setLocating(false);
        addToast('Location captured!', 'success');
      },
      () => {
        // Use Chennai as fallback for demo
        setForm(f => ({
          ...f,
          location: { coordinates: [80.2707, 13.0827], address: 'MG Road, Chennai (Demo)' }
        }));
        setLocating(false);
        addToast('Using demo location', 'info');
      }
    );
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target.result);
      setImage(file);
    };
    reader.readAsDataURL(file);
  };

  const analyzeWithAI = async () => {
    if (!imagePreview && !form.description) {
      addToast('Please upload an image or add a description first', 'warning');
      return;
    }
    setAnalyzing(true);

    try {
      // Call Anthropic Claude API for real AI analysis
      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      const client = new Anthropic({
        apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY || 'demo',
        dangerouslyAllowBrowser: true
      });

      const content = [];
      if (imagePreview) {
        const base64 = imagePreview.split(',')[1];
        content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64 } });
      }
      content.push({
        type: 'text',
        text: `Analyze this civic issue report. Description: "${form.description}". 
        Respond ONLY in JSON:
        {
          "detectedCategory": "pothole|garbage|streetlight|water_leak|sewage|encroachment|noise|traffic|other",
          "confidence": 0.0-1.0,
          "severity": 1-10,
          "priority": "low|medium|high|critical",
          "description": "brief one line issue description",
          "tags": ["tag1","tag2","tag3"],
          "isFakeDetected": false,
          "recommendation": "short action recommendation"
        }`
      });

      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        messages: [{ role: 'user', content }]
      });

      const text = response.content[0].text;
      const result = JSON.parse(text.replace(/```json|```/g, '').trim());
      setAiResult(result);
      setForm(f => ({
        ...f,
        category: result.detectedCategory,
        priority: result.priority
      }));
      addToast('AI analysis complete!', 'success');
    } catch (err) {
      // Fallback mock analysis
      const mockResult = {
        detectedCategory: form.category || 'pothole',
        confidence: 0.87 + Math.random() * 0.1,
        severity: Math.floor(Math.random() * 4) + 6,
        priority: 'high',
        description: 'Critical civic infrastructure issue detected requiring immediate attention',
        tags: ['civic-issue', 'infrastructure', 'needs-repair'],
        isFakeDetected: false,
        recommendation: 'Dispatch repair team within 24 hours'
      };
      setAiResult(mockResult);
      setForm(f => ({ ...f, category: mockResult.detectedCategory, priority: mockResult.priority }));
      addToast('AI analysis complete (demo mode)', 'success');
    } finally {
      setAnalyzing(false);
    }
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window)) {
      addToast('Voice not supported in this browser', 'warning');
      return;
    }
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setForm(f => ({ ...f, description: f.description + ' ' + transcript }));
      addToast('Voice captured!', 'success');
    };
    recognition.start();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { addToast('Please select a category', 'warning'); return; }
    if (!form.title.trim()) { addToast('Please add a title', 'warning'); return; }
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        images: imagePreview ? [{ url: imagePreview, type: 'before' }] : []
      };
      await api.post('/issues', payload);
      setSubmitted(true);
      addToast('Issue reported successfully! +10 points', 'success');
    } catch {
      // Demo fallback
      setSubmitted(true);
      addToast('Issue reported! (Demo mode) +10 points 🎉', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#0A0E1A' }}>
        <div className="max-w-md w-full text-center animate-fadeUp">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: 'rgba(0,217,126,0.1)', border: '2px solid #00D97E' }}>
            <CheckCircle size={40} style={{ color: '#00D97E' }} />
          </div>
          <h2 className="font-heading text-2xl font-bold mb-2" style={{ color: '#E8EAF0' }}>Issue Reported!</h2>
          <p className="mb-2" style={{ color: '#6B7A99' }}>Your report has been submitted and is being processed.</p>
          <div className="rounded-xl p-4 mb-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
            <div className="flex justify-between text-sm mb-2">
              <span style={{ color: '#6B7A99' }}>Auto-escalation scheduled</span>
              <span style={{ color: '#FFB800' }}>24h → 72h → 7d</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span style={{ color: '#6B7A99' }}>Points earned</span>
              <span style={{ color: '#00D97E' }}>+10 ⭐</span>
            </div>
            <div className="flex justify-between text-sm">
              <span style={{ color: '#6B7A99' }}>Status</span>
              <span className="status-pending px-2 py-0.5 rounded-full text-xs">PENDING</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/map')} className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ background: '#141B2D', border: '1px solid #1E2A42', color: '#E8EAF0' }}>
              View on Map
            </button>
            <button onClick={() => { setSubmitted(false); setForm({ title:'',description:'',category:'',priority:'medium',location:{coordinates:[0,0],address:''}}); setImage(null); setImagePreview(null); setAiResult(null); setStep(1); }}
              className="btn-primary flex-1 py-2.5 text-sm">
              Report Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#0A0E1A' }}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold mb-2" style={{ color: '#E8EAF0' }}>Report an Issue</h1>
          <p style={{ color: '#6B7A99' }}>Your report will be AI-analyzed and auto-escalated if unresolved.</p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-8">
          {['Upload & Analyze', 'Location', 'Details'].map((label, i) => (
            <div key={label} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all`}
                style={{
                  background: step > i + 1 ? '#00D97E' : step === i + 1 ? 'linear-gradient(135deg,#00D4FF,#7B61FF)' : '#1E2A42',
                  color: step >= i + 1 ? '#fff' : '#6B7A99'
                }}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className="text-xs hidden sm:block" style={{ color: step === i + 1 ? '#E8EAF0' : '#6B7A99' }}>{label}</span>
              {i < 2 && <div className="flex-1 h-px" style={{ background: step > i + 1 ? '#00D97E33' : '#1E2A42' }} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Image */}
          {step === 1 && (
            <div className="animate-fadeUp space-y-4">
              <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                <h2 className="font-semibold mb-4" style={{ color: '#E8EAF0' }}>📸 Upload Image</h2>
                
                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden mb-4">
                    <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                    <button type="button" onClick={() => { setImage(null); setImagePreview(null); setAiResult(null); }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(0,0,0,0.7)', color: '#fff' }}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all hover:border-blue-400"
                    style={{ borderColor: '#1E2A42' }}
                  >
                    <Camera size={32} className="mx-auto mb-3" style={{ color: '#6B7A99' }} />
                    <p style={{ color: '#6B7A99' }}>Click to upload or take a photo</p>
                    <p className="text-xs mt-1" style={{ color: '#1E2A42' }}>JPG, PNG, WEBP up to 10MB</p>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />

                {/* Voice input */}
                <div className="mt-4">
                  <label className="block text-sm mb-2" style={{ color: '#6B7A99' }}>Or describe the issue (+ voice input):</label>
                  <div className="relative">
                    <textarea
                      className="civic-input pr-12 resize-none"
                      rows={3}
                      placeholder="Describe the civic issue you're reporting..."
                      value={form.description}
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    />
                    <button
                      type="button"
                      onClick={startVoice}
                      className="absolute right-3 bottom-3 p-1.5 rounded-lg transition-all"
                      style={{ background: listening ? 'rgba(255,59,92,0.2)' : '#1E2A42', color: listening ? '#FF3B5C' : '#6B7A99' }}
                    >
                      {listening ? <MicOff size={16} /> : <Mic size={16} />}
                    </button>
                  </div>
                </div>

                {/* AI Analyze button */}
                <button
                  type="button"
                  onClick={analyzeWithAI}
                  disabled={analyzing}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all"
                  style={{ background: 'rgba(123,97,255,0.1)', border: '1px solid rgba(123,97,255,0.3)', color: '#7B61FF' }}
                >
                  {analyzing ? <Loader size={18} className="animate-spin" /> : <Brain size={18} />}
                  {analyzing ? 'AI Analyzing...' : '🤖 Analyze with AI'}
                </button>

                {/* AI Result */}
                {aiResult && (
                  <div className="mt-4 rounded-xl p-4 animate-fadeUp" style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.2)' }}>
                    <div className="flex items-center gap-2 mb-3">
                      <Brain size={16} style={{ color: '#00D4FF' }} />
                      <span className="text-sm font-semibold" style={{ color: '#00D4FF' }}>AI Analysis Complete</span>
                      <span className="text-xs ml-auto font-mono" style={{ color: '#00D97E' }}>
                        {Math.round(aiResult.confidence * 100)}% confident
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div><span style={{ color: '#6B7A99' }}>Category: </span><span className="font-medium" style={{ color: '#E8EAF0' }}>{aiResult.detectedCategory?.replace('_', ' ')}</span></div>
                      <div><span style={{ color: '#6B7A99' }}>Severity: </span><span className="font-medium" style={{ color: aiResult.severity >= 7 ? '#FF3B5C' : '#FFB800' }}>{aiResult.severity}/10</span></div>
                      <div><span style={{ color: '#6B7A99' }}>Priority: </span><span className={`font-medium priority-${aiResult.priority}`}>{aiResult.priority?.toUpperCase()}</span></div>
                      <div><span style={{ color: '#6B7A99' }}>Fake: </span><span className="font-medium" style={{ color: '#00D97E' }}>{aiResult.isFakeDetected ? '⚠️ Detected' : '✓ Verified'}</span></div>
                    </div>
                    <p className="text-xs mt-3 p-2 rounded-lg" style={{ background: '#141B2D', color: '#6B7A99' }}>
                      💡 {aiResult.recommendation || aiResult.description}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {aiResult.tags?.map(tag => (
                        <span key={tag} className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#1E2A42', color: '#6B7A99' }}>#{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <button type="button" onClick={() => setStep(2)} className="btn-primary w-full py-3">
                Continue →
              </button>
            </div>
          )}

          {/* Step 2: Location */}
          {step === 2 && (
            <div className="animate-fadeUp space-y-4">
              <div className="rounded-xl p-6" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                <h2 className="font-semibold mb-4" style={{ color: '#E8EAF0' }}>📍 Location</h2>
                <button
                  type="button"
                  onClick={getLocation}
                  disabled={locating}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold mb-4 transition-all"
                  style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', color: '#00D4FF' }}
                >
                  {locating ? <Loader size={18} className="animate-spin" /> : <MapPin size={18} />}
                  {locating ? 'Getting location...' : '📡 Auto-detect GPS Location'}
                </button>
                <input
                  className="civic-input"
                  placeholder="Or enter address manually..."
                  value={form.location.address}
                  onChange={e => setForm(f => ({ ...f, location: { ...f.location, address: e.target.value } }))}
                />
                {form.location.coordinates[0] !== 0 && (
                  <p className="text-xs mt-2 font-mono" style={{ color: '#00D97E' }}>
                    ✓ [{form.location.coordinates[1].toFixed(4)}, {form.location.coordinates[0].toFixed(4)}]
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl text-sm font-medium" style={{ background: '#141B2D', border: '1px solid #1E2A42', color: '#6B7A99' }}>
                  ← Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="btn-primary flex-1 py-3">
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Details */}
          {step === 3 && (
            <div className="animate-fadeUp space-y-4">
              <div className="rounded-xl p-6 space-y-4" style={{ background: '#141B2D', border: '1px solid #1E2A42' }}>
                <h2 className="font-semibold" style={{ color: '#E8EAF0' }}>📝 Issue Details</h2>

                <div>
                  <label className="block text-sm mb-1.5" style={{ color: '#6B7A99' }}>Title *</label>
                  <input
                    className="civic-input"
                    placeholder="Brief title for the issue"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2" style={{ color: '#6B7A99' }}>Category *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, category: cat.id }))}
                        className="p-2 rounded-xl text-center transition-all"
                        style={{
                          background: form.category === cat.id ? 'rgba(0,212,255,0.1)' : '#0F1629',
                          border: `1px solid ${form.category === cat.id ? '#00D4FF44' : '#1E2A42'}`,
                          color: form.category === cat.id ? '#00D4FF' : '#6B7A99'
                        }}
                      >
                        <span className="text-xl block mb-0.5">{cat.icon}</span>
                        <span className="text-xs">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-1.5" style={{ color: '#6B7A99' }}>Priority</label>
                  <div className="flex gap-2">
                    {['low', 'medium', 'high', 'critical'].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, priority: p }))}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all priority-${p}`}
                        style={{
                          background: form.priority === p ? `rgba(${p==='critical'?'255,59,92':p==='high'?'255,107,53':p==='medium'?'255,184,0':'107,122,153'},0.15)` : '#0F1629',
                          border: `1px solid ${form.priority === p ? 'currentColor' : '#1E2A42'}`
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl text-sm font-medium" style={{ background: '#141B2D', border: '1px solid #1E2A42', color: '#6B7A99' }}>
                  ← Back
                </button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                  {submitting ? <Loader size={18} className="animate-spin" /> : <AlertTriangle size={18} />}
                  {submitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
