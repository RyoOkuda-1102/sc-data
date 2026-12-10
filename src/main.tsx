// 入口：古い保存キーの記録を引き継ぎ、CSSを読み込み、画面全体（App）を表示する
import { createRoot } from 'react-dom/client';
import App from './App';
import { installKeys } from './lib/keys';
import { installRouting } from './lib/route';
import { migrateLegacyStorage } from './lib/storage';
import './style.css';

migrateLegacyStorage();
installRouting();
installKeys();
createRoot(document.getElementById('root')!).render(<App />);
