import { distanceM } from '@/utils/distance';

describe('distanceM', () => {
  it('returns 0 for identical coordinates', () => {
    expect(distanceM(8.4542, 124.6319, 8.4542, 124.6319)).toBe(0);
  });

  it('measures nearby campus buildings within 200 meters', () => {
    // ICT Building to Science Hall (~102 m apart)
    const meters = distanceM(8.4542, 124.6319, 8.4549, 124.6325);
    expect(meters).toBeGreaterThan(80);
    expect(meters).toBeLessThan(200);
  });

  it('measures distant coordinates as greater than 200 meters', () => {
    // Roughly ~550 m north of ICT Building
    const meters = distanceM(8.4542, 124.6319, 8.4592, 124.6319);
    expect(meters).toBeGreaterThan(500);
    expect(meters).toBeLessThan(600);
  });

  it('is symmetric regardless of point order', () => {
    const ab = distanceM(8.4542, 124.6319, 8.4536, 124.6312);
    const ba = distanceM(8.4536, 124.6312, 8.4542, 124.6319);
    expect(ab).toBeCloseTo(ba, 6);
  });
});
