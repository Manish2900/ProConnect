import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, AlertTriangle, Bot, User } from 'lucide-react';
import { processSimpleModeText } from './SimpleModeToggle';
import styles from './AIChatInterface.module.css';

export default function AIChatInterface({ initialMessages = [], simpleModeOn, onSendMessage }) {
  const [messages, setMessages] = useState(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamedText]);

  const handleSend = () => {
    const text = inputValue.trim();
    if (!text || isStreaming) return;

    const userMsg = { id: `msg-${Date.now()}`, role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');

    onSendMessage?.(text);
    simulateStream(text);
  };

  const simulateStream = (userText) => {
    setIsStreaming(true);
    setStreamedText('');

    const response = generateMockResponse(userText);
    let idx = 0;

    const interval = setInterval(() => {
      if (idx < response.length) {
        setStreamedText((prev) => prev + response[idx]);
        idx++;
      } else {
        clearInterval(interval);
        setMessages((prev) => [
          ...prev,
          { id: `msg-${Date.now()}`, role: 'ai', content: response },
        ]);
        setStreamedText('');
        setIsStreaming(false);
        inputRef.current?.focus();
      }
    }, 20);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div id="ai-chat-interface" className={styles.chatContainer}>
      <div className={styles.messagesArea}>
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            simpleModeOn={simpleModeOn}
          />
        ))}

        {isStreaming && streamedText && (
          <div className={`${styles.bubbleWrapper} ${styles.bubbleWrapperAi}`}>
            <span className={`${styles.avatar} ${styles.avatarAi}`}>
              <Bot size={18} className="text-white" />
            </span>
            <div className={`${styles.bubble} ${styles.bubbleAi}`}>
              <p className="typing-cursor" style={{whiteSpace: 'pre-wrap', margin: 0}}>
                {streamedText}
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className={styles.inputArea}>
        <div className={styles.inputRow}>
          <textarea
            ref={inputRef}
            id="chat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your legal situation..."
            rows={1}
            className={styles.textarea}
          />
          <button
            id="chat-send-btn"
            onClick={handleSend}
            disabled={!inputValue.trim() || isStreaming}
            className={styles.sendBtn}
          >
            <Send size={18} />
          </button>
        </div>

        <div className={styles.disclaimer}>
          <AlertTriangle size={14} className={styles.disclaimerIcon} />
          <span>
            This is general guidance. Case outcomes depend on specific facts and judicial discretion.
          </span>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, simpleModeOn }) {
  const isUser = message.role === 'user';

  const content =
    !isUser && simpleModeOn
      ? processSimpleModeText(message.content, true)
      : message.content;

  const useHtml = !isUser && simpleModeOn;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`${styles.bubbleWrapper} ${isUser ? styles.bubbleWrapperUser : styles.bubbleWrapperAi}`}
    >
      <span className={`${styles.avatar} ${isUser ? styles.avatarUser : styles.avatarAi}`}>
        {isUser ? (
          <User size={18} className="text-white" />
        ) : (
          <Bot size={18} className="text-white" />
        )}
      </span>

      <div className={`${styles.bubble} ${isUser ? styles.bubbleUser : styles.bubbleAi}`}>
        {useHtml ? (
          <span dangerouslySetInnerHTML={{ __html: content }} />
        ) : (
          formatMarkdown(content)
        )}

        {!isUser && (
          <div className={styles.bubbleAiDisclaimer}>
            <AlertTriangle size={12} />
            <span>General guidance only</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function formatMarkdown(text) {
  if (!text) return null;
  const parts = text.split(/\n/);

  return parts.map((line, i) => {
    const processed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    if (line.startsWith('- ') || line.startsWith('* ')) {
      return (
        <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
          <span style={{ color: 'var(--color-amber-accent)' }}>•</span>
          <span dangerouslySetInnerHTML={{ __html: processed.slice(2) }} />
        </div>
      );
    }

    const numMatch = line.match(/^(\d+)\.\s(.+)/);
    if (numMatch) {
      return (
        <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
          <span style={{ color: 'var(--color-amber-accent)', fontWeight: 600 }}>{numMatch[1]}.</span>
          <span dangerouslySetInnerHTML={{ __html: processed.replace(/^\d+\.\s/, '') }} />
        </div>
      );
    }

    if (line.trim() === '') return <div key={i} style={{ height: '8px' }} />;

    return <p key={i} style={{ marginBottom: '4px' }} dangerouslySetInnerHTML={{ __html: processed }} />;
  });
}

function generateMockResponse(userText) {
  const lower = userText.toLowerCase();

  if (lower.includes('deposit') || lower.includes('landlord') || lower.includes('rent')) {
    return `Here's what I recommend for your rental deposit issue:

1. **Send a Legal Notice** — Draft a formal demand notice giving the landlord 15 days to return your deposit.

2. **File in Consumer Forum** — If no response, file a complaint under the Consumer Protection Act, 2019.

3. **Small Causes Court** — You can also file a recovery suit in Small Causes Court.

**Estimated timeline:** 30–90 days for Consumer Forum resolution.
**Estimated cost:** ₹200 (DIY) to ₹5,000 (Lawyer-assisted)`;
  }

  if (lower.includes('divorce') || lower.includes('custody')) {
    return `For family law matters, here are key steps:

1. **Mutual vs. Contested** — Determine if both parties agree to the divorce.

2. **File a Petition** — Under the Hindu Marriage Act or Special Marriage Act, as applicable.

3. **Mediation** — Courts often refer cases to mediation first.

**Timeline:** Mutual consent divorce takes minimum 6 months. Contested can take 1–3 years.`;
  }

  return `Thank you for your question. Based on the information provided:

1. **Identify the legal category** — Your issue falls under general civil matters.

2. **Gather key documents** — Collect all relevant correspondence, agreements, and receipts.

3. **Consult a professional** — For specifics, consider a 30-minute consultation with a lawyer in your district.

I can help you create a step-by-step roadmap once you select a legal category from the options above.`;
}
