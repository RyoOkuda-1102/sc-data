// 同期の設定：合言葉をこの端末に保存し、同期の状態を表示する（APIのURLはコード側に決め打ち）
//   「同期しない」にチェックを入れると、その場で同期を止め、合言葉の欄と「同期」を暗くして使えなくする
import { useEffect, useState, type RefObject } from 'react';
import { SYNC_STATUS_EVENT, getSyncSettingsForForm, getSyncStatus, saveAndSync, setSyncOff, type SyncStatus } from '../lib/sync';

export default function SyncSettings({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  return (
    <dialog ref={dialogRef} className="syncdlg" aria-label="記録の同期">
      <SyncForm />
    </dialog>
  );
}

/** 窓の中身。sample は見本の合言葉と状態（使い方の図用）。渡したときは本物の設定を読まない */
export function SyncForm({ sample }: { sample?: { passphrase: string; status: SyncStatus } }) {
  const [passphrase, setPassphrase] = useState(sample?.passphrase ?? '');
  const [showPass, setShowPass] = useState(false);
  const [status, setStatus] = useState(sample?.status ?? getSyncStatus());

  useEffect(() => {
    if (sample) return;
    const s = getSyncSettingsForForm();
    setPassphrase(s.passphrase);
    const onStatus = () => setStatus(getSyncStatus());
    addEventListener(SYNC_STATUS_EVENT, onStatus);
    return () => removeEventListener(SYNC_STATUS_EVENT, onStatus);
  }, [sample]);

  return (
    <div className="syncbody">
      <div className="synchead">
        <h2>記録の同期</h2>
        <form method="dialog">
          <button aria-label="閉じる">閉じる</button>
        </form>
      </div>
      <p className="hnote">同じ合言葉を入れた端末どうしで、解いた記録をそろえます。合言葉はこの端末だけに保存します。</p>
      <label className="syncoff">
        <input type="checkbox" checked={status.off} onChange={(e) => setSyncOff(e.target.checked)} />
        同期しない
      </label>
      <fieldset className="syncset" disabled={status.off}>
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
        <p className="hnote syncwarn">※ほかの人と同じだと記録が混ざります。かぶらないものにしてください。</p>
      </fieldset>
      <p className="syncstate">状態：{status.message}（版番号 {status.revision}{status.dirty ? '・未送信あり' : ''}）</p>
      <div className="syncrow">
        <button onClick={() => saveAndSync(passphrase)} disabled={status.off || !passphrase.trim()}>
          同期
        </button>
      </div>
    </div>
  );
}
