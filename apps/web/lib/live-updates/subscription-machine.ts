export type InitializeRequest = {
  requestId: number;
  homeId: string;
  connectionGeneration: number;
};

export type InitializeResult =
  | { type: 'ignore' }
  | { type: 'initialized'; homeId: string }
  | { type: 'failed'; homeId: string; reason: string }
  | { type: 'initialize-next' };

export function resolveInitializeResult({
  activeRequest,
  desiredHomeId,
  connectionGeneration,
  result,
  reason = '',
}: {
  activeRequest: InitializeRequest | null;
  desiredHomeId: string | null;
  connectionGeneration: number;
  result: 'initialized' | 'failed';
  reason?: string;
}): InitializeResult {
  if (!activeRequest || activeRequest.connectionGeneration !== connectionGeneration) return { type: 'ignore' };
  if (activeRequest.homeId !== desiredHomeId) return { type: 'initialize-next' };
  return result === 'initialized'
    ? { type: 'initialized', homeId: activeRequest.homeId }
    : { type: 'failed', homeId: activeRequest.homeId, reason };
}

export function shouldStartInitialize({
  desiredHomeId,
  initializedHomeId,
  failedHomeId,
  activeRequest,
  isConnected,
}: {
  desiredHomeId: string | null;
  initializedHomeId: string | null;
  failedHomeId: string | null;
  activeRequest: InitializeRequest | null;
  isConnected: boolean;
}) {
  if (!desiredHomeId || initializedHomeId === desiredHomeId || failedHomeId === desiredHomeId || !isConnected) {
    return false;
  }
  return activeRequest === null;
}
