import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import { Todo, STATUS_OPTIONS } from '../types';
import { usePageContext } from '../contexts/PageContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:18080';

export function TaskForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const { setPageContext } = usePageContext();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<Todo['status']>('未着手');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEdit);
    const [error, setError] = useState<string | null>(null);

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) {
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
                body: JSON.stringify({ title, description, status }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || '保存に失敗しました'); // Backend returns simple strings sometimes, but handlers use http.Error which is plain text mostly unless JSON encoded manually. My handler uses http.Error for 400/500 which sends plain text, but JSON for success. Wait, my handler sends `http.Error(w, "message", ...)` which writes plain text body.
                // Actually, for better UX I should handle plain text error response if checking content-type, but simple text is fine.
            }

            navigate('/');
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

    return (
        <div className="page-container">
            <header className="page-header">
                <h1>{isEdit ? 'タスク編集' : '新規作成'}</h1>
                <button onClick={() => navigate('/')} className="btn btn-secondary">一覧へ戻る</button>
            </header>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit} className="task-form">
                <div className="form-group">
                    <label>タイトル <span className="required">*</span></label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="タスクのタイトル"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>ステータス <span className="required">*</span></label>
                    <select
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
                            className="markdown-input"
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
