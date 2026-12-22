import { toast } from "sonner"

/**
 * Phase 1A is a UI-only preview. Actions that need the backend call this helper
 * so the user gets honest feedback instead of a dead button or a fake success.
 */
export function previewAction(action: string, phase: string): void {
  toast.info(`${action} — preview only`, {
    description: `Nothing was saved. This becomes functional in ${phase}.`,
  })
}
