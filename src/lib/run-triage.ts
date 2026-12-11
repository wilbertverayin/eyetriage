export const NO_RESPONSE_ERROR = 'The server did not respond. Check your connection and try again.';

type TriageOutcome<R> = R | { error: string };

export interface RunTriageSteps<R> {
  hasRecentlyRead: () => boolean;
  hasConsent: boolean;
  setIsProcessing: (isProcessing: boolean) => void;
  onTriageResult: (result: TriageOutcome<R> | null) => void;
  onReadExpired: () => void;
  onConsentMissing: () => void;
  analyse: () => Promise<TriageOutcome<R>>;
}

export async function runTriage<R>(steps: RunTriageSteps<R>): Promise<void> {
  if (!steps.hasRecentlyRead()) {
    steps.onReadExpired();
    return;
  }
  if (!steps.hasConsent) {
    steps.onConsentMissing();
    return;
  }

  steps.setIsProcessing(true);
  steps.onTriageResult(null);

  let result: TriageOutcome<R>;
  try {
    result = await steps.analyse();
  } catch {
    result = { error: NO_RESPONSE_ERROR };
  }
  steps.onTriageResult(result);
  steps.setIsProcessing(false);
}
