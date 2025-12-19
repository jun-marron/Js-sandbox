import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Todo } from '../types';
import { usePageContext } from '../contexts/PageContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:18080';

export function TaskList() {
    const { setPageContext } = usePageContext();
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setPageContext({
            route: 'tasks:list',
            uiTitle: 'タスク一覧',
            availableActions: ['create_task', 'summarize_page'],
        });
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/todos`);
            if (!res.ok) throw new Error('取得に失敗しました');
            const data = await res.json();
            setTodos(data);
            setPageContext({
                entity: {
                    type: 'list',
                    data: {
                        count: data.length,
                        top_items: data.slice(0, 10).map((t: Todo) => ({ id: t.id, title: t.title, status: t.status }))
                    }
                }
            });
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case '未着手': return 'bg-gray-500';
            case '進行中': return 'bg-blue-500';
            case '完了': return 'bg-green-500';
            case '保留': return 'bg-yellow-500';
            case 'クローズ': return 'bg-purple-500';
            default: return 'bg-gray-500';
        }
    };

    if (loading) return <div className="loading">ロード中...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="page-container">
            <header className="page-header">
                <h1>タスク一覧</h1>
                <Link to="/create" className="btn btn-primary">新規作成</Link>
            </header>

            <div className="task-list-container">
                {todos.length === 0 ? (
                    <p className="empty-state">タスクがありません。新規作成してください。</p>
                ) : (
                    <ul className="task-list">
                        {todos.map((todo) => (
                            <li key={todo.id} className="task-item">
                                <Link to={`/edit/${todo.id}`} className="task-link">
                                    <div className="task-header">
                                        <span className={`status-badge ${getStatusColor(todo.status)}`}>
                                            {todo.status}
                                        </span>
                                        <span className="task-date">
                                            {new Date(todo.created_at).toLocaleDateString('ja-JP')}
                                        </span>
                                    </div>
                                    <h3 className="task-title">{todo.title}</h3>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
