// 入口：CSSを読み込み、画面全体（App）を表示する
import { createRoot } from 'react-dom/client';
import './legacy.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
