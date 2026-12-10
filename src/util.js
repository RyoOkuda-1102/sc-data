// 共通の小さな道具

// ブラウザへの保存（使えない環境でも止まらないように try で囲む）
export function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 保存できなくても画面は動かす */
  }
}

// 画面幅が1100px未満（スマホ・タブレットの並び）か
export function narrow() {
  return !(window.matchMedia && matchMedia('(min-width:1100px)').matches);
}

// 上のタブの高さをCSS変数 --tabh に入れる（固定表示の位置合わせ用）
export function syncTabHeight() {
  const t = document.querySelector('.tabs');
  if (t) document.documentElement.style.setProperty('--tabh', t.offsetHeight + 'px');
}
