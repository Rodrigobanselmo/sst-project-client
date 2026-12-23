import { reviewSessionItems } from './exam-risk-review-session.util';
const risk = (riskId: string, missingCount: number, adoptedCount: number) => ({ riskId, riskName:riskId, missingCount, adoptedCount }) as any;
describe('risk review session', () => {
  it('keeps an opened risk when adoption removes it from the current filter, using live detail counters', () => {
    const opened = risk('reviewed', 8, 0), latest = risk('reviewed', 7, 1), other = risk('other', 3, 0);
    expect(reviewSessionItems([other], {reviewed:opened}, {reviewed:latest})).toEqual([other, latest]);
    expect(reviewSessionItems([], {reviewed:opened}, {reviewed:risk('reviewed',0,8)})).toHaveLength(1);
  });
  it('releases an out-of-filter risk only when review ends, preserving remaining risks', () => {
    const other = risk('other',3,0);
    expect(reviewSessionItems([other], {}, {reviewed:risk('reviewed',0,8)})).toEqual([other]);
  });
  it('does not duplicate risks still matching the filter or retain old details without an active session', () => {
    const item = risk('reviewed',7,1);
    expect(reviewSessionItems([item],{reviewed:risk('reviewed',8,0)},{reviewed:item})).toEqual([item]);
    expect(reviewSessionItems([],{}, {reviewed:item})).toEqual([]);
  });
});
