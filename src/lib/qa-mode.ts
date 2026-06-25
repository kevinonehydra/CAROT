import { toast } from '@/hooks/use-toast';

/**
 * QA full-app read-only preview mode.
 *
 * Controlled exclusively by the build-time feature flag VITE_ENABLE_QA_PREVIEW.
 * When the flag is not exactly "true", the /qa-preview route renders a 404 and
 * NONE of this code path is reachable. This layer never touches the live app,
 * never queries Supabase, and never performs any write.
 */
export const QA_PREVIEW_ENABLED =
  import.meta.env.VITE_ENABLE_QA_PREVIEW === 'true';

/** Standard message shown when a disabled action is triggered in QA mode. */
export const QA_DISABLED_MESSAGE = 'QA Preview Mode: this action is disabled.';

/** Show the read-only notice. Use as the onClick for any mock action button. */
export function qaBlockedAction() {
  toast({
    title: 'QA Preview Mode',
    description: 'This action is disabled. No production data was changed.',
  });
}
