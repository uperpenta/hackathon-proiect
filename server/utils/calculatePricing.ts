export function calculateBookingPrice(
  basePricePerHour: number,
  rules: {
    dayOfTheWeek: number;
    startHour: number;
    endHour: number;
    pricePerHour: number;
  }[],
  bookingDay: number, // 0-6
  startHour: number, // e.g. 17
  endHour: number, // e.g. 20
): number {
  let total = 0;

  for (let hour = startHour; hour < endHour; hour++) {
    // Find a matching rule for this specific hour
    const rule = rules.find(
      (r) =>
        r.dayOfTheWeek === bookingDay &&
        hour >= r.startHour &&
        hour < r.endHour,
    );

    total += rule ? Number(rule.pricePerHour) : basePricePerHour;
  }

  return total;
}
