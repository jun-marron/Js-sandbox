import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Markdown from 'react-markdown';
import { Todo, STATUS_OPTIONS } from '../types';
import { usePageContext } from '../contexts/PageContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:18080';

export function TaskForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const isEdit = Boolean(id);
    const { setPageContext } = usePageContext();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<Todo['status']>('未着手');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEdit);
    const [error, setError] = useState<string | null>(null);
    const [isAgentAction, setIsAgentAction] = useState(false);

    // Agent Auto-Fill Effect
    useEffect(() => {
        let timeoutId: NodeJS.Timeout;

        if (!isEdit && location.state?.agentDraft) {
            const draft = location.state.agentDraft;
            setTitle(draft.title || '');
            setDescription(draft.description || '');
            if (draft.status) setStatus(draft.status);
            setIsAgentAction(true);

            if (location.state.autoSave) {
                // Visual delay then save
                timeoutId = setTimeout(() => {
                    handleSubmit(null, draft);
                }, 1500);
            }
        }

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
        };
    }, [location.state]);

    useEffect(() => {
        const route = isEdit ? 'tasks:edit' : 'tasks:new';
        const uiTitle = isEdit ? 'タスク編集' : '新規作成';
        const actions = isEdit
            ? ['update_task', 'delete_task', 'summarize_page']
            : ['create_task', 'summarize_page'];

        setPageContext({ route, uiTitle, availableActions: actions });
    }, [isEdit]);

    useEffect(() => {
        if (isEdit && id) {
            fetchTodo(id);
        }
    }, [id]);

    const fetchTodo = async (todoId: string) => {
        try {
            const res = await fetch(`${API_BASE_URL}/todos/${todoId}`);
            if (!res.ok) throw new Error('タスクの読み込みに失敗しました');
            const data = await res.json();
            setTitle(data.title);
            setDescription(data.description);
            setStatus(data.status);

            setPageContext({
                entity: {
                    type: 'edit',
                    data: { id: data.id, title: data.title, status: data.status, description_len: data.description.length }
                }
            });
        } catch (err: any) {
            setError(err.message);
        } finally {
            setInitialLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent | null, overrideData?: any) => {
        if (e) e.preventDefault();
        const data = overrideData || { title, description, status };

        if (!data.title?.trim()) {
            setError('タイトルは必須です');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const url = isEdit ? `${API_BASE_URL}/todos/${id}` : `${API_BASE_URL}/todos`;
            const method = isEdit ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || '保存に失敗しました');
            }

            const savedTodo = await res.json();
            navigate(`/edit/${savedTodo.id}`);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('本当に削除しますか？')) return;

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/todos/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('削除に失敗しました');
            navigate('/');
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    if (initialLoading) return <div className="loading">ロード中...</div>;

    const agentClass = isAgentAction ? 'agent-active-field' : '';

    return (
        <div className={`page-container ${isAgentAction ? 'agent-highlight-anim' : ''}`}>
            <header className="page-header">
                <h1>{isEdit ? 'タスク編集' : '新規作成'}</h1>
                <button onClick={() => navigate('/')} className="btn btn-secondary">一覧へ戻る</button>
            </header>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={(e) => handleSubmit(e)} className="task-form">
                <div className="form-group">
                    <label>タイトル <span className="required">*</span></label>
                    <input
                        type="text"
                        className={agentClass}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="タスクのタイトル"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>ステータス <span className="required">*</span></label>
                    <select
                        className={agentClass}
                        value={status}
                        onChange={(e) => setStatus(e.target.value as any)}
                    >
                        {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group description-group">
                    <label>詳細 (Markdown対応)</label>
                    <div className="markdown-editor">
                        <textarea
                            className={`markdown-input ${agentClass}`}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="# 見出し&#13;&#10;- リスト&#13;&#10;詳細はここに..."
                        />
                        <div className="markdown-preview">
                            <div className="preview-label">プレビュー</div>
                            <div className="markdown-content">
                                <Markdown>{description}</Markdown>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? '保存中...' : '保存'}
                    </button>

                    {isEdit && (
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="btn btn-danger"
                            disabled={loading}
                        >
                            削除
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}
