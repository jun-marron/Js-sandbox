import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageContext } from '../contexts/PageContext';
import { useAgent, Action } from '../hooks/useAgent';
import { ActionCard } from './ActionCard';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:18080';

export function AgentSidebar() {
    const { uiTitle, route } = usePageContext();
    const navigate = useNavigate();
    const { sendMessage, loading } = useAgent();

    const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
    const [input, setInput] = useState('');
    const [pendingActions, setPendingActions] = useState<Action[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, pendingActions, loading]);

    const handleSendMessage = async (e: React.FormEvent | null, text: string = input) => {
        if (e) e.preventDefault();
        if (!text.trim()) return;

        const userMsg = { role: 'user' as const, content: text };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setPendingActions([]); // Clear previous pending actions on new turn

        const response = await sendMessage([...messages, userMsg]);

        if (response) {
            setMessages(prev => [...prev, { role: 'assistant', content: response.assistant_message }]);
            if (response.proposed_actions && response.proposed_actions.length > 0) {
                setPendingActions(response.proposed_actions);
            }
        } else {
            setMessages(prev => [...prev, { role: 'assistant', content: 'エラーが発生しました。' }]);
        }
    };

    const executeAction = async (action: Action) => {
        try {
            let res;
            switch (action.type) {
                case 'create_task':
                    res = await fetch(`${API_BASE_URL}/todos`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(action.payload),
                    });
                    if (res.ok) {
                        alert('タスクを作成しました');
                        if (route === 'tasks:list') window.location.reload();
                        else navigate('/');
                    }
                    break;

                case 'update_task':
                    const updateId = (action.payload as any).id || (route === 'tasks:edit' ? (window.location.pathname.split('/').pop()) : null);
                    if (!updateId) throw new Error('Target ID not found');

                    res = await fetch(`${API_BASE_URL}/todos/${updateId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(action.payload),
                    });
                    if (res.ok) {
                        alert('タスクを更新しました');
                        window.location.reload();
                    }
                    break;

                case 'navigate':
                    const path = (action.payload as any).path;
                    if (path) navigate(path);
                    break;

                case 'summarize_page':
                    // Client side action logic if needed, but usually handled by AI message.
                    // Maybe invalid action type for client execution?
                    // Actually, summarize is just a request.
                    break;

                default:
                    console.warn('Unknown action type:', action.type);
            }

            setPendingActions(prev => prev.filter(a => a !== action));

        } catch (err: any) {
            alert(`実行エラー: ${err.message}`);
        }
    };

    return (
        <div className="agent-sidebar">
            <div className="sidebar-header">
                <h2>AIアシスタント</h2>
                <div className="context-badge">
                    <span className="context-route">{route || 'Home'}</span>
                    <span className="context-title">{uiTitle || 'No Context'}</span>
                </div>
            </div>

            <div className="chat-log">
                {messages.map((msg, i) => (
                    <div key={i} className={`chat-message ${msg.role}`}>
                        <div className="message-content">{msg.content}</div>
                    </div>
                ))}

                {loading && (
                    <div className="chat-message assistant">
                        <div className="message-content">詳細を確認中...</div>
                    </div>
                )}

                {pendingActions.map((action, i) => (
                    <ActionCard
                        key={i}
                        action={action}
                        onExecute={() => executeAction(action)}
                        onCancel={() => setPendingActions(prev => prev.filter(a => a !== action))}
                    />
                ))}

                {messages.length === 0 && !loading && (
                    <div className="empty-chat">
                        何かお手伝いしましょうか？<br />
                        「この画面を要約して」<br />
                        「新しいタスクを作って」
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
                <div className="quick-actions">
                    <button className="quick-btn" onClick={(e) => handleSendMessage(e, 'この画面を要約して')}>要約</button>
                    <button className="quick-btn" onClick={(e) => handleSendMessage(e, '次にやるべきことは？')}>提案</button>
                </div>
                <form onSubmit={(e) => handleSendMessage(e)} className="input-form">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="AIに指示する..."
                        disabled={loading}
                    />
                    <button type="submit" disabled={loading}>送信</button>
                </form>
            </div>
        </div>
    );
}
