import './index.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/lib/theme';
import Workspace from '@/pages/Workspace';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Workspace />} />
          <Route path="*" element={<Workspace />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="bottom-left"
        theme="system"
        toastOptions={{ style: { fontFamily: 'IBM Plex Sans, sans-serif' } }}
      />
    </ThemeProvider>
  );
}

export default App;
