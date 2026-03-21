import { joinSplitBooking, type JoinResponse } from './payments';

export const joinByCode = (code: string): Promise<JoinResponse> =>
  joinSplitBooking(code);
