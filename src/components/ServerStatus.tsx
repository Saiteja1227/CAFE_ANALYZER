import { useEffect, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function ServerStatus({ className }: { className?: string }) {
  const [status, setStatus] = useState<'ok' | 'down' | 'unknown'>('unknown');

  useEffect(() => {
    const controller = new AbortController();
    const check = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/health`, { signal: controller.signal });
        if (res.ok) {
          setStatus('ok');
        } else {
          setStatus('down');
        }
      } catch {
        setStatus('down');
      }
    };
    check();
    return () => controller.abort();
  }, []);

  if (status === 'ok') return null;

  return (
    <div className={className}>
      <Alert>
        <AlertDescription>
          {status === 'down' ? `Backend server not reachable at ${import.meta.env.VITE_API_URL}/api/health. Some features may be limited.` : 'Checking backend server status...'}
        </AlertDescription>
      </Alert>
    </div>
  );
}
