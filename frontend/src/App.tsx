import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TaskList } from './pages/TaskList';
import { TaskForm } from './pages/TaskForm';
import { PageContextProvider } from './contexts/PageContext';
import { AgentSidebar } from './components/AgentSidebar';
import './index.css';

function App() {
    return (
        <BrowserRouter>
            <PageContextProvider>
                <div className="app-layout">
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
            </PageContextProvider>
        </BrowserRouter>
    );
}

export default App;
