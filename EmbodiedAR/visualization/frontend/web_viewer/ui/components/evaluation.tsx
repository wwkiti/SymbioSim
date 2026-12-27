import { Badge, Button, IconButton, Kbd, Popover, TextField } from '@radix-ui/themes';
import { useMemo, useState } from 'react';
import { Bookmark, Download, LocateFixed, Trash2, X } from 'lucide-react';
import { FPS, seek, timecode, type Track } from '../track';

const tags = ['待复核', '高度偏差', '接触异常', '姿态抖动', '接触检查'];
export type Mark = { seconds: number; frame: number; tag: string; note: string };

function readMarks(key: string): Mark[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data.filter(mark => mark && Number.isFinite(mark.seconds) && mark.seconds >= 0 &&
      Number.isInteger(mark.frame) && tags.includes(mark.tag) && typeof mark.note === 'string') : [];
  } catch {
    return [];
  }
}

export function useMarks(track: Track | null) {
  const key = track?.filename ? `symbiosim:marks:${track.mode}:${track.filename}` : '';
  // Keep edits available for export even when browser storage is unavailable.
  const [changes, setChanges] = useState(new Map<string, Mark[]>());
  const [unsaved, setUnsaved] = useState(false);
  const marks = useMemo(() => changes.get(key) ?? (key ? readMarks(key) : []), [key, changes]);
  const save = (next: Mark[]) => {
    setChanges(new Map(changes).set(key, next));
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  };
  const add = () => {
    if (!key || !track?.canSeek || track.source.progress.disabled) return;
    const seconds = Number(track.source.progress.value);
    if (marks.some(mark => mark.seconds === seconds)) return;
    const mark = { seconds, frame: track.frame, tag: tags[0], note: '' };
    save([...marks, mark].sort((a, b) => a.seconds - b.seconds));
  };
  return { marks, add, save, unsaved };
}

function download(track: Track, scene: string, marks: Mark[]) {
  const report = {
    version: 1, exportedAt: new Date().toISOString(), scene,
    track: { mode: track.mode, filename: track.filename, durationSeconds: track.duration, fps: FPS },
    marks,
  };
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
  link.download = `${track.filename}.marks.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

type Props = Pick<ReturnType<typeof useMarks>, 'marks' | 'save' | 'unsaved'> & {
  track: Track; scene: string;
};

export function Evaluation({ track, scene, marks, save, unsaved }: Props) {
  const update = (target: Mark, change: Partial<Mark>) =>
    save(marks.map(mark => mark === target ? { ...mark, ...change } : mark));
  return <>
    <header>
      <h2><Bookmark />评测标记 <Badge>{marks.length}</Badge></h2>
      <Popover.Close><IconButton variant="ghost" color="gray" className="tool" aria-label="关闭评测标记"><X /></IconButton></Popover.Close>
    </header>
    <p className="evaluation-file" title={track.filename}>{track.filename}</p>
    <ol>
      {marks.map(mark => {
        const label = timecode(mark.seconds);
        return <li key={mark.seconds}>
          <div>
            <Button variant="ghost" className="jump" aria-label={`跳转到 ${label}`} disabled={!track.canSeek}
              onClick={() => seek(track, mark.seconds)}><LocateFixed />{label}</Button>
            <select aria-label={`${label} 标签`} value={mark.tag} onChange={e => update(mark, { tag: e.target.value })}>
              {tags.map(tag => <option key={tag}>{tag}</option>)}
            </select>
            <IconButton variant="ghost" color="gray" className="tool remove" aria-label={`删除标记 ${label}`} onClick={() => save(marks.filter(item => item !== mark))}>
              <Trash2 />
            </IconButton>
          </div>
          <TextField.Root size="2" aria-label={`${label} 备注`} maxLength={160} placeholder="添加备注…" value={mark.note}
            onChange={e => update(mark, { note: e.target.value })} />
        </li>;
      })}
    </ol>
    {!marks.length && <p className="marks-empty">按 <Kbd size="1">M</Kbd> 标记当前时刻</p>}
    <footer>
      <span>{unsaved ? '本地保存失败，请导出' : '保存在此浏览器'}</span>
      <Button disabled={!marks.length} onClick={() => download(track, scene, marks)}>
        <Download />导出 JSON
      </Button>
    </footer>
  </>;
}
