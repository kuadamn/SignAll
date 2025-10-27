'use client';

import { useEffect, useState } from 'react';
import { listAttempts, type StoredAttempt } from '@/lib/db';

export default function AttemptList({ name }: { name: string }) {
  const [attempts, setAttempts] = useState<StoredAttempt[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const list = await listAttempts(name);
      if (mounted) setAttempts(list.sort((a, b) => b.createdAt - a.createdAt));
    })();
    return () => { mounted = false; };
  }, [name]);

  if (attempts.length === 0) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="text-xs uppercase tracking-wide text-gray-500">Saved attempts</div>
      <ul className="space-y-2">
        {attempts.map(a => {
          const blob = new Blob([a.videoBytes], { type: a.videoType });
          const url = URL.createObjectURL(blob);
          const date = new Date(a.createdAt).toLocaleString();
          return (
            <li key={a.id} className="text-sm flex items-center gap-3">
              <span className="text-gray-400">{date}</span>
              <a className="underline" href={url} download={`${name}-${a.id}.webm`}>Download video</a>
              <span className="text-gray-500">{a.tokens.length} tokens</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}


