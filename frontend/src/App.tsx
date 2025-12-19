import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TaskList } from './pages/TaskList';
import { TaskForm } from './pages/TaskForm';
import { PageContextProvider, usePageContext } from './contexts/PageContext';
import { AgentSidebar } from './components/AgentSidebar';
import './index.css';

function AppContent() {
    const { isSidebarOpen, toggleSidebar } = usePageContext();

    return (
        <div className={`app-layout ${isSidebarOpen ? 'layout-sidebar-open' : 'layout-sidebar-closed'}`}>
            <header className="main-header mobile-only">
                <span className="brand">ToDo App</span>
                <button className="toggle-btn" onClick={toggleSidebar}>
                    {isSidebarOpen ? '閉じる' : 'AIアシスタント'}
                </button>
            </header>

            {!isSidebarOpen && (
                <button className="desktop-toggle-btn" onClick={toggleSidebar} aria-label="Open AI Assistant">
                    🤖
                </button>
            )}

            <div className="main-content">
                <div className="container">
                    <Routes>
                        <Route path="/" element={<TaskList />} />
                        <Route path="/create" element={<TaskForm />} />
                        <Route path="/edit/:id" element={<TaskForm />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </div>
            </div>
            <AgentSidebar />
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <PageContextProvider>
                <AppContent />
            </PageContextProvider>
        </BrowserRouter>
    );
}

export default App;
