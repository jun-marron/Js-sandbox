import { useState } from 'react';
import { usePageContext } from '../contexts/PageContext';

export interface Action {
    type: string;
    description: string;
    payload: any;
}

export interface AgentResponse {
    assistant_message: string;
    proposed_actions: Action[];
}

export function useAgent() {
    const { route, uiTitle, entity, availableActions } = usePageContext();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendMessage = async (messages: { role: string, content: string }[]) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/agent/chat', { // using proxy or relative path if configured, else full URL
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages,
                    page_context: {
                        route,
                        ui_title: uiTitle,
                        entity,
                        available_actions: availableActions
                    }
                })
            });

            if (!res.ok) throw new Error('Agent API failed');
            const data: AgentResponse = await res.json();
            return data;
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { sendMessage, loading, error };
}
