import type { AgentCommandInput } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';

export async function spawnWorker(bridge: Pick<Bridge, 'invoke'>, input: AgentCommandInput<'agent.spawn'>) {
  const result = await bridge.invoke('agent.spawn', input);
  if (!result.ok && result.error.reason === 'worktree_failed') {
    if (window.confirm(t('add.confirmSharedFolder', { error: errorText(result.error) })))
      return bridge.invoke('agent.spawn', { ...input, allowSharedFolder: true });
  }
  return result;
}
