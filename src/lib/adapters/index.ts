import { DateLibraryAdapter, LibraryId } from '../types';
import { dateFnsAdapter } from './dateFnsAdapter';
import { dayjsAdapter } from './dayjsAdapter';
import { luxonAdapter } from './luxonAdapter';
import { momentAdapter } from './momentAdapter';
import { nativeAdapter } from './nativeAdapter';

export const ADAPTERS: Record<LibraryId, DateLibraryAdapter> = {
  'date-fns': dateFnsAdapter,
  dayjs: dayjsAdapter,
  luxon: luxonAdapter,
  moment: momentAdapter,
  native: nativeAdapter,
};

export function getAdapter(id: LibraryId): DateLibraryAdapter {
  return ADAPTERS[id];
}
