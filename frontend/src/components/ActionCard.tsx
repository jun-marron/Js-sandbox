import { Action } from '../hooks/useAgent';

export interface ActionCardProps {
    action: Action;
    onExecute: () => void;
    onCancel: () => void;
    disabled?: boolean;
}

export function ActionCard({ action, onExecute, onCancel, disabled }: ActionCardProps) {
    return (
        <div className={`action-card ${disabled ? 'disabled' : ''}`}>
            <div className="action-header">
                <span className="action-type">{action.type}</span>
                <span className="action-title">提案された操作</span>
            </div>
            <div className="action-description">
                {action.description}
            </div>
            <div className="action-preview">
                <pre>{JSON.stringify(action.payload, null, 2)}</pre>
            </div>
            <div className="action-buttons">
                <button onClick={onCancel} className="btn-cancel" disabled={disabled}>キャンセル</button>
                <button onClick={onExecute} className="btn-execute" disabled={disabled}>実行</button>
            </div>
        </div>
    );
}
