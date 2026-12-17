import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AudioWaveform,
  BookOpen,
  MessageSquare,
  Mic,
  MicOff,
  Plus,
  Send,
  SlidersHorizontal,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { adminApi } from '../lib/api';

type AiOverviewData = Awaited<ReturnType<typeof adminApi.getAiOverview>>;
type KnowledgeDoc = Awaited<ReturnType<typeof adminApi.listAiKnowledge>>[number];
type ConversationItem = Awaited<
  ReturnType<typeof adminApi.listAiConversations>
>[number];

export function AiControlCentrePanel({
  isSuperAdmin,
  onNotify,
}: {
  isSuperAdmin: boolean;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [data, setData] = useState<AiOverviewData | null>(null);
  const [knowledge, setKnowledge] = useState<KnowledgeDoc[]>([]);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editGreeting, setEditGreeting] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [editDirectives, setEditDirectives] = useState('');

  // Knowledge form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<
    'FAQ' | 'POLICY' | 'CATALOG' | 'SAFETY'
  >('FAQ');
  const [docSlug, setDocSlug] = useState('corporate');
  const [docKeywords, setDocKeywords] = useState('');
  const [docContent, setDocContent] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  // Executive J.A.R.V.I.S. Copilot
  const [copilotPrompt, setCopilotPrompt] = useState('');
  const [copilotReply, setCopilotReply] = useState(
    'Ready for briefing. Ask by voice or text about enquiries, division readiness, or escalated visitor questions.',
  );
  const [copilotBusy, setCopilotBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailTestNote, setEmailTestNote] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [ov, docs, convos] = await Promise.all([
        adminApi.getAiOverview(),
        adminApi.listAiKnowledge(),
        adminApi.listAiConversations(),
      ]);
      setData(ov);
      setKnowledge(docs);
      setConversations(convos);
      if (!isSuperAdmin && ov.assistants[0]?.slug) {
        setDocSlug(ov.assistants[0].slug);
      }
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Unable to load MiztahAI data',
        'err',
      );
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, onNotify]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const speakBrief = async (text: string) => {
    window.speechSynthesis?.cancel();
    setSpeaking(true);
    try {
      const res = await adminApi.synthesizeAiSpeech(text);
      if (res.audioBase64) {
        const audio = new Audio(
          `data:${res.mimeType || 'audio/wav'};base64,${res.audioBase64}`,
        );
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      }
    } catch {
      // Fallback below
    }
    if (!('speechSynthesis' in window)) {
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) =>
        /Google UK English Male|Microsoft George|Microsoft Ryan|Daniel/i.test(
          v.name,
        ),
      ) || voices.find((v) => /en-GB|en_GB/i.test(v.lang));
    if (preferred) utter.voice = preferred;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const askCopilot = async (text: string, speakReply = false) => {
    const q = text.trim();
    if (!q || copilotBusy) return;
    setCopilotBusy(true);
    try {
      const res = await adminApi.askAiCopilot({ prompt: q });
      setCopilotReply(res.reply);
      setCopilotPrompt('');
      if (speakReply) speakBrief(res.reply);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Copilot request failed',
        'err',
      );
    } finally {
      setCopilotBusy(false);
    }
  };

  const handleCopilotVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      onNotify('Voice dictation requires Chrome, Edge, or Safari.', 'err');
      return;
    }
    const rec = new Ctor();
    rec.lang = 'en-NG';
    setListening(true);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript?.trim();
      setListening(false);
      if (transcript) {
        setCopilotPrompt(transcript);
        void askCopilot(transcript, true);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const toggleAssistantFlag = async (
    slug: string,
    field: 'enabled' | 'voiceEnabled' | 'autoReplyEnabled',
    val: boolean,
  ) => {
    try {
      await adminApi.updateAiAssistant(slug, { [field]: val });
      onNotify(
        field === 'autoReplyEnabled'
          ? `AI Inquiry Auto-Reply ${val ? 'enabled' : 'disabled'} under your directives.`
          : 'Assistant setting updated.',
      );
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed', 'err');
    }
  };

  const saveAssistantEdit = async (slug: string) => {
    try {
      await adminApi.updateAiAssistant(slug, {
        greeting: editGreeting,
        systemPrompt: editPrompt,
        autoReplyDirectives: editDirectives,
      });
      setEditingSlug(null);
      onNotify('Assistant prompt, greeting & auto-reply directives saved.');
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed', 'err');
    }
  };

  const addKnowledge = async (e: FormEvent) => {
    e.preventDefault();
    setSavingDoc(true);
    try {
      await adminApi.createAiKnowledge({
        title: docTitle,
        category: docCategory,
        assistantSlug: docSlug,
        keywords: docKeywords,
        content: docContent,
      });
      setDocTitle('');
      setDocKeywords('');
      setDocContent('');
      onNotify('Approved knowledge entry added to MiztahAI.');
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save', 'err');
    } finally {
      setSavingDoc(false);
    }
  };

  const removeKnowledge = async (id: string) => {
    try {
      await adminApi.deleteAiKnowledge(id);
      onNotify('Knowledge entry removed.');
      await loadAll();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed', 'err');
    }
  };

  const runEmailTest = async () => {
    setTestingEmail(true);
    setEmailTestNote('');
    try {
      const res = await adminApi.sendTestEmail();
      if (res.sent) {
        const msg = `Test alert delivered to ${res.recipient} via ${res.provider.toUpperCase()} (from ${res.senderEmail}). Check your phone Gmail inbox or Spam folder.`;
        setEmailTestNote(msg);
        onNotify('Live test alert sent!');
      } else {
        const msg = `Delivery failed (${res.provider}): ${res.error || 'Unknown error'}`;
        setEmailTestNote(msg);
        onNotify(msg, 'err');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Email test request failed';
      setEmailTestNote(msg);
      onNotify(msg, 'err');
    } finally {
      setTestingEmail(false);
    }
  };

  if (loading || !data) {
    return <div className="admin-card">Loading MiztahAI Control Centre...</div>;
  }

  return (
    <div className="admin-stack">
      <div className="admin-card ai-engine-banner">
        <div>
          <small className="ai-banner-kicker">MIZTAHAI ENGINE STATUS</small>
          <h3>
            Provider: <code>{data.engine.provider.toUpperCase()}</code> · Model:{' '}
            <code>{data.engine.model}</code>
          </h3>
          <p className="muted-copy" style={{ marginBottom: 0 }}>
            {data.engine.hasLiveKey
              ? 'Live generative AI and voice intelligence active across connected websites.'
              : 'Database-Grounded Responder active now. Add GEMINI_API_KEY (or OPENAI_API_KEY) to server/.env to enable full generative + multimodal voice intelligence.'}
          </p>
        </div>
        <span
          className={
            data.engine.hasLiveKey
              ? 'status-badge badge-success'
              : 'status-badge badge-gold'
          }
        >
          {data.engine.hasLiveKey ? 'LIVE AI CONNECTED' : 'DB GROUNDED READY'}
        </span>
      </div>

      <div className="admin-card ai-engine-banner">
        <div style={{ flex: 1, minWidth: 240 }}>
          <small className="ai-banner-kicker">PHONE EMAIL ALERTS &amp; CUSTOMER REPLY ENGINE</small>
          <h3>
            Delivery Transport:{' '}
            <code>{(data.email?.provider || 'NONE').toUpperCase()}</code>
          </h3>
          <p className="muted-copy" style={{ marginBottom: 0 }}>
            {data.email?.configured
              ? `Live email alerts to division Gmail inboxes (+ CC to miztahrankingenterprisesltd@gmail.com) are active from ${data.email.senderEmail}.`
              : 'Add BREVO_API_KEY (recommended on Render Free Tier) or SMTP_USER + SMTP_PASS on Render so every inquiry alerts your phone Gmail inbox and sends customer replies automatically.'}
          </p>
          {emailTestNote && (
            <p className="muted-copy" style={{ marginTop: 8, marginBottom: 0, fontWeight: 600 }}>
              {emailTestNote}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            className={
              data.email?.configured
                ? 'status-badge badge-success'
                : 'status-badge badge-gold'
            }
          >
            {data.email?.configured ? 'EMAIL ALERTS LIVE' : 'AWAITING EMAIL KEY'}
          </span>
          <button
            type="button"
            className="filter-pill"
            disabled={testingEmail}
            onClick={() => void runEmailTest()}
          >
            {testingEmail ? 'Sending Test...' : 'Send Test Alert'}
          </button>
        </div>
      </div>

      <div className="stat-grid ai-stat-grid">
        <div className="stat-card">
          <small>Total Conversations</small>
          <strong>{data.counts.totalConversations}</strong>
        </div>
        <div className="stat-card">
          <small>Enquiries Handed Over</small>
          <strong>{data.counts.totalHandovers}</strong>
        </div>
        <div className="stat-card">
          <small>Active Assistants</small>
          <strong>
            {data.counts.activeAssistants}/{data.counts.totalAssistants}
          </strong>
        </div>
        <div className="stat-card">
          <small>Escalated Questions</small>
          <strong>{data.counts.unansweredCount}</strong>
        </div>
      </div>

      {/* Executive J.A.R.V.I.S. Founder / Manager Copilot */}
      <div className="admin-card ai-copilot-card">
        <div className="admin-card-head">
          <div>
            <h3>
              <AudioWaveform size={17} /> MiztahAI Executive Copilot (Voice &amp; Briefing)
            </h3>
            <p className="muted-copy" style={{ margin: '4px 0 0' }}>
              Ask for live summaries of unread enquiries, escalated visitor questions,
              or division activity.
            </p>
          </div>
          {speaking && (
            <button
              type="button"
              className="filter-pill"
              onClick={() => {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
              }}
            >
              <VolumeX size={14} /> Stop Audio
            </button>
          )}
        </div>

        <div className="ai-copilot-reply">
          <p>{copilotReply}</p>
          <button
            type="button"
            className="filter-pill"
            onClick={() => speakBrief(copilotReply)}
          >
            <Volume2 size={14} /> Read Aloud
          </button>
        </div>

        <form
          className="ai-copilot-form"
          onSubmit={(e) => {
            e.preventDefault();
            void askCopilot(copilotPrompt, false);
          }}
        >
          <button
            type="button"
            className={listening ? 'filter-pill active' : 'filter-pill'}
            onClick={handleCopilotVoice}
            title="Speak command"
          >
            {listening ? <MicOff size={15} /> : <Mic size={15} />}
            {listening ? ' Listening...' : ' Voice Command'}
          </button>
          <input
            value={copilotPrompt}
            onChange={(e) => setCopilotPrompt(e.target.value)}
            placeholder="e.g. Brief me on unread enquiries and escalated MiztahAI questions..."
            disabled={copilotBusy}
          />
          <button className="btn-gold" type="submit" disabled={copilotBusy}>
            <Send size={15} /> {copilotBusy ? 'Thinking...' : 'Ask Copilot'}
          </button>
        </form>
      </div>

      {/* Assistant Management */}
      <div className="admin-card">
        <div className="admin-card-head">
          <h3>
            <SlidersHorizontal size={17} /> Specialized Website Assistants
          </h3>
        </div>
        <div className="admin-list">
          {data.assistants.map((ast) => (
            <div className="admin-list-row" key={ast.id}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row-head">
                  <b>{ast.name}</b>
                  <span className="status-badge badge-gold">{ast.slug}</span>
                  <span
                    className={
                      ast.enabled
                        ? 'status-badge badge-success'
                        : 'status-badge badge-muted'
                    }
                  >
                    {ast.enabled ? 'Enabled' : 'Paused'}
                  </span>
                  <span
                    className={
                      ast.autoReplyEnabled
                        ? 'status-badge badge-success'
                        : 'status-badge badge-muted'
                    }
                  >
                    {ast.autoReplyEnabled ? 'Auto-Reply: ON' : 'Auto-Reply: OFF'}
                  </span>
                </div>
                <small>{ast.subtitle}</small>
                <p>{ast.greeting}</p>
                {ast.autoReplyDirectives && (
                  <p className="muted-copy" style={{ fontSize: 12, marginTop: 4 }}>
                    <b>Auto-Reply Directives:</b> {ast.autoReplyDirectives}
                  </p>
                )}

                {editingSlug === ast.slug && (
                  <div className="admin-form" style={{ marginTop: 12 }}>
                    <label>
                      Welcome Greeting
                      <textarea
                        rows={2}
                        value={editGreeting}
                        onChange={(e) => setEditGreeting(e.target.value)}
                      />
                    </label>
                    <label>
                      System Instructions &amp; Safeguards
                      <textarea
                        rows={4}
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                      />
                    </label>
                    <label>
                      Inquiry Auto-Reply Directives (Controls Which Emails AI Can Answer Automatically)
                      <textarea
                        rows={4}
                        value={editDirectives}
                        onChange={(e) => setEditDirectives(e.target.value)}
                        placeholder="Specify ALLOW and HOLD FOR HUMAN REVIEW rules..."
                      />
                    </label>
                    <div className="form-actions-row">
                      <button
                        type="button"
                        className="btn-gold"
                        onClick={() => void saveAssistantEdit(ast.slug)}
                      >
                        Save Instructions
                      </button>
                      <button
                        type="button"
                        className="filter-pill"
                        onClick={() => setEditingSlug(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="row-actions" style={{ flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() =>
                    void toggleAssistantFlag(ast.slug, 'enabled', !ast.enabled)
                  }
                >
                  {ast.enabled ? 'Disable' : 'Enable'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void toggleAssistantFlag(
                      ast.slug,
                      'voiceEnabled',
                      !ast.voiceEnabled,
                    )
                  }
                >
                  {ast.voiceEnabled ? 'Voice: On' : 'Voice: Off'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void toggleAssistantFlag(
                      ast.slug,
                      'autoReplyEnabled',
                      !ast.autoReplyEnabled,
                    )
                  }
                >
                  {ast.autoReplyEnabled ? 'Auto-Reply: On' : 'Auto-Reply: Off'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSlug(ast.slug);
                    setEditGreeting(ast.greeting);
                    setEditPrompt(ast.systemPrompt);
                    setEditDirectives(ast.autoReplyDirectives || '');
                  }}
                >
                  Edit Prompt &amp; Directives
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Knowledge Base + Conversations Two-Column */}
      <div className="admin-two-col">
        <div className="admin-card">
          <h3>
            <BookOpen size={17} /> Add Approved Knowledge / FAQ
          </h3>
          <form className="admin-form" onSubmit={addKnowledge}>
            <label>
              Title *
              <input
                required
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. Salon Consultation & Booking Guide"
              />
            </label>
            <div className="form-row-2">
              <label>
                Category
                <select
                  value={docCategory}
                  onChange={(e) =>
                    setDocCategory(
                      e.target.value as 'FAQ' | 'POLICY' | 'CATALOG' | 'SAFETY',
                    )
                  }
                >
                  <option value="FAQ">FAQ</option>
                  <option value="POLICY">POLICY</option>
                  <option value="CATALOG">CATALOG</option>
                  <option value="SAFETY">SAFETY</option>
                </select>
              </label>
              <label>
                Target Assistant
                <select
                  value={docSlug}
                  onChange={(e) => setDocSlug(e.target.value)}
                >
                  {isSuperAdmin && (
                    <>
                      <option value="corporate">Corporate AI</option>
                      <option value="global">All Websites (Global)</option>
                    </>
                  )}
                  {data.assistants
                    .filter((a) => a.slug !== 'corporate')
                    .map((a) => (
                      <option key={a.slug} value={a.slug}>
                        {a.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <label>
              Keywords (comma or space separated)
              <input
                value={docKeywords}
                onChange={(e) => setDocKeywords(e.target.value)}
                placeholder="e.g. booking bridal hours pricing"
              />
            </label>
            <label>
              Approved Facts / Policy Details *
              <textarea
                required
                rows={4}
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
                placeholder="Only verified facts that MiztahAI is authorized to share..."
              />
            </label>
            <button className="btn-gold" type="submit" disabled={savingDoc}>
              <Plus size={15} /> {savingDoc ? 'Saving...' : 'Add Knowledge'}
            </button>
          </form>
        </div>

        <div className="admin-card">
          <h3>Approved Knowledge Base ({knowledge.length})</h3>
          <div className="admin-list">
            {knowledge.map((doc) => (
              <div className="admin-list-row" key={doc.id}>
                <div>
                  <div className="row-head">
                    <b>{doc.title}</b>
                    <span className="status-badge badge-info">{doc.category}</span>
                    <span className="status-badge badge-gold">
                      {doc.assistantSlug}
                    </span>
                  </div>
                  <p>{doc.content}</p>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="danger"
                    onClick={() => void removeKnowledge(doc.id)}
                    aria-label="Delete knowledge entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Conversations Log */}
      <div className="admin-card">
        <h3>
          <MessageSquare size={17} /> Recent Visitor Conversations ({conversations.length})
        </h3>
        {conversations.length === 0 ? (
          <p className="muted-copy">
            No public MiztahAI conversations logged yet. Open any website and
            send a message or voice note to test.
          </p>
        ) : (
          <div className="admin-list">
            {conversations.slice(0, 12).map((c) => (
              <div className="admin-list-row" key={c.id}>
                <div style={{ width: '100%' }}>
                  <div className="row-head">
                    <b>{c.assistantSlug}</b>
                    <span className="status-badge badge-info">{c.channel}</span>
                    {c.handedOver && (
                      <span className="status-badge badge-success">
                        Handed Over to Team
                      </span>
                    )}
                    <small style={{ marginTop: 0 }}>
                      {new Date(c.createdAt).toLocaleString('en-NG')}
                    </small>
                  </div>
                  <div className="ai-convo-preview">
                    {c.messages.slice(-4).map((m) => (
                      <div key={m.id} className="ai-convo-line">
                        <b>{m.role === 'user' ? 'Visitor' : 'MiztahAI'}:</b>{' '}
                        <span>{m.content}</span>
                        {m.unanswered && (
                          <em className="ai-escalated-flag"> (Escalated)</em>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
