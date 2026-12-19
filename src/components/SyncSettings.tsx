// 同期の設定：合言葉をこの端末に保存し、同期の状態を表示する（APIのURLはコード側に決め打ち）
import { useEffect, useState, type RefObject } from 'react';
import { SYNC_STATUS_EVENT, getSyncSettingsForForm, getSyncStatus, saveSyncSettings, syncNow } from '../lib/sync';

export default function SyncSettings({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const [passphrase, setPassphrase] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState(getSyncStatus());

  useEffect(() => {
    const s = getSyncSettingsForForm();
    setPassphrase(s.passphrase);
    const onStatus = () => setStatus(getSyncStatus());
    addEventListener(SYNC_STATUS_EVENT, onStatus);
    return () => removeEventListener(SYNC_STATUS_EVENT, onStatus);
  }, []);

  const save = () => setError(saveSyncSettings(passphrase));

  return (
    <dialog ref={dialogRef} className="syncdlg" aria-label="記録の同期">
      <div className="syncbody">
        <div className="synchead">
          <h2>記録の同期</h2>
          <form method="dialog">
            <button aria-label="閉じる">閉じる</button>
          </form>
        </div>
        <p className="hnote">同じ合言葉を入れた端末どうしで、解いた記録をそろえます。合言葉はこの端末だけに保存します。</p>
        <label className="syncfield">
          合言葉
          <span className="syncpass">
            <input type={showPass ? 'text' : 'password'} value={passphrase} onChange={(e) => setPassphrase(e.target.value)} autoComplete="off" />
            <button type="button" className="synceye" aria-label={showPass ? '合言葉を隠す' : '合言葉を表示'} aria-pressed={showPass} onClick={() => setShowPass((v) => !v)}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                {showPass && <line x1="4" y1="4" x2="20" y2="20" />}
              </svg>
            </button>
          </span>
        </label>
        {error && <p className="syncerr">{error}</p>}
        <p className="syncstate">状態：{status.message}（版番号 {status.revision}{status.dirty ? '・未送信あり' : ''}）</p>
        <div className="syncrow">
          <button onClick={save}>保存して同期</button>
          <button onClick={() => void syncNow()} disabled={!status.configured}>今すぐ同期</button>
        </div>
      </div>
    </dialog>
  );
}
