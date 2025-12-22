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
    isSidebarOpen: boolean;
    setPageContext: (ctx: Partial<PageContextState>) => void;
    toggleSidebar: () => void;
}

const defaultState: PageContextState = {
    route: '',
    uiTitle: '',
    entity: null,
    availableActions: [],
    isSidebarOpen: true,
    setPageContext: () => { },
    toggleSidebar: () => { },
};

const PageContext = createContext<PageContextState>(defaultState);

export function PageContextProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<Omit<PageContextState, 'setPageContext' | 'toggleSidebar'>>({
        route: '',
        uiTitle: '',
        entity: null,
        availableActions: [],
        isSidebarOpen: localStorage.getItem('agent_sidebar_open') !== 'false',
    });

    const setPageContext = (ctx: Partial<PageContextState>) => {
        setState((prev) => ({ ...prev, ...ctx }));
    };

    const toggleSidebar = () => {
        setState((prev) => {
            const newState = !prev.isSidebarOpen;
            localStorage.setItem('agent_sidebar_open', String(newState));
            return { ...prev, isSidebarOpen: newState };
        });
    };

    return (
        <PageContext.Provider value={{ ...state, setPageContext, toggleSidebar }}>
            {children}
        </PageContext.Provider>
    );
}

export function usePageContext() {
    return useContext(PageContext);
}
