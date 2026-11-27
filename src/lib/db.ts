import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

export interface CertificateRecord {
  id: string;
  certificate_id: string;
  file_name: string;
  file_size: number;
  hash_sha256: string;
  registered_at: string;
}

/**
 * Fetches registry records. The Supabase table is the source of truth;
 * a localStorage mirror keeps verification working if the network is unavailable.
 */
export function useCertificates() {
  const [records, setRecords] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFromCache = useCallback(() => {
    try {
      const cached = localStorage.getItem('notarhash_records');
      if (cached) setRecords(JSON.parse(cached) as CertificateRecord[]);
    } catch {
      // corrupted cache — ignore, records stay empty
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadFromCache();
    supabase
      .from('certificates')
      .select('id, certificate_id, file_name, file_size, hash_sha256, registered_at')
      .order('registered_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (!error && data) {
          setRecords(data);
          localStorage.setItem('notarhash_records', JSON.stringify(data));
        }
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadFromCache]);

  const addRecord = useCallback(
    async (record: Omit<CertificateRecord, 'id' | 'registered_at'> & { registered_at: string }) => {
      const { data, error } = await supabase
        .from('certificates')
        .insert({
          certificate_id: record.certificate_id,
          file_name: record.file_name,
          file_size: record.file_size,
          hash_sha256: record.hash_sha256,
          registered_at: record.registered_at,
        })
        .select('id, certificate_id, file_name, file_size, hash_sha256, registered_at')
        .maybeSingle();

      if (error || !data) return false;

      setRecords((prev) => {
        if (prev.some((r) => r.hash_sha256 === data.hash_sha256)) return prev;
        const next = [data, ...prev];
        localStorage.setItem('notarhash_records', JSON.stringify(next));
        return next;
      });
      return true;
    },
    []
  );

  const hasHash = useCallback(
    (hash: string) => records.some((r) => r.hash_sha256 === hash),
    [records]
  );

  return { records, loading, addRecord, hasHash };
}
