import { createContext, useContext, useState, ReactNode } from 'react';

export interface PageEntity {
    type: 'list' | 'new' | 'edit';
    data: any; // Flexible data for now
}

export interface PageContextState {
    route: string;
    uiTitle: string;
    entity: PageEntity | null;
    availableActions: string[];
    setPageContext: (ctx: Partial<PageContextState>) => void;
}

const defaultState: PageContextState = {
    route: '',
    uiTitle: '',
    entity: null,
    availableActions: [],
    setPageContext: () => { },
};

const PageContext = createContext<PageContextState>(defaultState);

export function PageContextProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<Omit<PageContextState, 'setPageContext'>>({
        route: '',
        uiTitle: '',
        entity: null,
        availableActions: [],
    });

    const setPageContext = (ctx: Partial<PageContextState>) => {
        setState((prev) => ({ ...prev, ...ctx }));
    };

    return (
        <PageContext.Provider value={{ ...state, setPageContext }}>
            {children}
        </PageContext.Provider>
    );
}

export function usePageContext() {
    return useContext(PageContext);
}
