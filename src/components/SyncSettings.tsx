// 同期の設定：APIのURLと合言葉をこの端末に保存し、同期の状態を表示する
import { useEffect, useState, type RefObject } from 'react';
import { SYNC_STATUS_EVENT, getSyncSettingsForForm, getSyncStatus, saveSyncSettings, syncNow } from '../lib/sync';

export default function SyncSettings({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const [apiUrl, setApiUrl] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState(getSyncStatus());

  useEffect(() => {
    const s = getSyncSettingsForForm();
    setApiUrl(s.apiUrl);
    setPassphrase(s.passphrase);
    const onStatus = () => setStatus(getSyncStatus());
    addEventListener(SYNC_STATUS_EVENT, onStatus);
    return () => removeEventListener(SYNC_STATUS_EVENT, onStatus);
  }, []);

  const save = () => setError(saveSyncSettings(apiUrl, passphrase));

  return (
    <dialog ref={dialogRef} className="syncdlg" aria-label="記録の同期">
      <div className="syncbody">
        <div className="synchead">
          <h2>記録の同期</h2>
          <form method="dialog">
            <button aria-label="閉じる">閉じる</button>
          </form>
        </div>
        <p className="hnote">APIのURLと合言葉を入れた端末どうしで、解いた記録をそろえます。合言葉はこの端末だけに保存します。</p>
        <label className="syncfield">
          APIのURL
          <input value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} placeholder="https://...workers.dev" autoComplete="off" />
        </label>
        <label className="syncfield">
          合言葉
          <input type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} autoComplete="off" />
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
