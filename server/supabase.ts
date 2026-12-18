/**
 * Lightweight Supabase REST integration for ARROSA.
 * - Saves public website inquiries (`contact_inquiries`) using SUPABASE_URL + publishable/anon key.
 * - Syncs authenticated workspace records (users, business_profiles, customers, invoices,
 *   invoice_items, payments, expenses, notifications) when SUPABASE_SERVICE_ROLE_KEY
 *   (or SUPABASE_SECRET_KEY) is configured on the backend server.
 */

interface SupabaseConfig {
  url: string;
  publicKey: string;
  serviceKey: string;
}

function getSupabaseConfig(): SupabaseConfig | null {
  if (process.env.ARROSA_DISABLE_SUPABASE_SYNC === '1') {
    return null;
  }
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const publicKey = (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();

  if (!url || (!publicKey && !serviceKey)) {
    return null;
  }
  return { url, publicKey, serviceKey };
}

export function isSupabaseInquiryConfigured(): boolean {
  const cfg = getSupabaseConfig();
  return Boolean(cfg && (cfg.publicKey || cfg.serviceKey));
}

export function isSupabaseAdminSyncConfigured(): boolean {
  const cfg = getSupabaseConfig();
  return Boolean(cfg && cfg.serviceKey);
}

function buildHeaders(apiKey: string, extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Legacy JWT keys use Authorization: Bearer <jwt>. Opaque sb_ keys use the apikey header alone.
  if (!apiKey.startsWith('sb_')) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  source_page: string;
  status?: 'NEW';
  metadata?: Record<string, unknown>;
}

/**
 * Inserts a public website contact/inquiry submission into Supabase `public.contact_inquiries`.
 */
export async function saveInquiryToSupabase(
  inquiry: InquiryRecord
): Promise<{ synced: boolean; error?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { synced: false, error: 'Supabase not configured' };
  }

  const key = cfg.serviceKey || cfg.publicKey;
  const endpoint = `${cfg.url}/rest/v1/contact_inquiries`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(key, { Prefer: 'return=minimal' }),
      body: JSON.stringify({
        id: inquiry.id,
        name: inquiry.name,
        email: inquiry.email,
        subject: inquiry.subject,
        message: inquiry.message,
        source_page: inquiry.source_page,
        status: 'NEW',
        metadata: inquiry.metadata ?? {},
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[supabase] contact_inquiries insert failed (${res.status}): ${detail}`);
      return { synced: false, error: `Supabase error (${res.status})` };
    }
    return { synced: true };
  } catch (err) {
    console.error('[supabase] contact_inquiries network error:', (err as Error).message);
    return { synced: false, error: (err as Error).message };
  }
}

/**
 * Upserts one or more rows into a Supabase table using the server-side secret/service_role key.
 * No-ops gracefully if SUPABASE_SERVICE_ROLE_KEY is not configured.
 */
export async function syncUpsertToSupabase(
  table: string,
  rows: Record<string, unknown> | Array<Record<string, unknown>>,
  onConflict = 'id'
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg || !cfg.serviceKey) return;

  const payload = Array.isArray(rows) ? rows : [rows];
  if (payload.length === 0) return;

  const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(table)}?on_conflict=${encodeURIComponent(onConflict)}`;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(cfg.serviceKey, {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[supabase] upsert ${table} failed (${res.status}): ${detail}`);
    }
  } catch (err) {
    console.error(`[supabase] upsert ${table} network error:`, (err as Error).message);
  }
}

/**
 * Updates matching rows in a Supabase table using the server-side secret/service_role key.
 */
export async function syncPatchToSupabase(
  table: string,
  filters: Record<string, string>,
  patch: Record<string, unknown>
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg || !cfg.serviceKey) return;

  const query = new URLSearchParams();
  for (const [col, val] of Object.entries(filters)) {
    query.set(col, `eq.${val}`);
  }

  const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(table)}?${query.toString()}`;
  try {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: buildHeaders(cfg.serviceKey, { Prefer: 'return=minimal' }),
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[supabase] patch ${table} failed (${res.status}): ${detail}`);
    }
  } catch (err) {
    console.error(`[supabase] patch ${table} network error:`, (err as Error).message);
  }
}

/**
 * Deletes matching rows in a Supabase table using the server-side secret/service_role key.
 */
export async function syncDeleteFromSupabase(
  table: string,
  filters: Record<string, string>
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg || !cfg.serviceKey) return;

  const query = new URLSearchParams();
  for (const [col, val] of Object.entries(filters)) {
    query.set(col, `eq.${val}`);
  }

  const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(table)}?${query.toString()}`;
  try {
    const res = await fetch(endpoint, {
      method: 'DELETE',
      headers: buildHeaders(cfg.serviceKey, { Prefer: 'return=minimal' }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[supabase] delete ${table} failed (${res.status}): ${detail}`);
    }
  } catch (err) {
    console.error(`[supabase] delete ${table} network error:`, (err as Error).message);
  }
}
