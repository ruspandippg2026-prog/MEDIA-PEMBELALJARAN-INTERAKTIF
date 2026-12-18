import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {CurriculumProvider} from './context/CurriculumContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <CurriculumProvider>
    <App />
  </CurriculumProvider>
);
