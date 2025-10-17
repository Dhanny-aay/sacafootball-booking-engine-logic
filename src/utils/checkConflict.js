/**
 * Utility function to check if a proposed booking conflicts with existing bookings
 *
 * @param {Object} proposedBooking - The booking to check for conflicts
 * @param {Date} proposedBooking.startTime - Start time of the proposed booking
 * @param {Date} proposedBooking.endTime - End time of the proposed booking
 * @param {string} proposedBooking.resourceId - ID of the resource being booked
 * @param {Array} existingBookings - Array of existing bookings to check against
 * @param {number} bufferMinutes - Buffer time between bookings in minutes (default: 0)
 * @returns {boolean} - Returns true if there is a conflict, false otherwise
 */
export const checkBookingConflict = (
  proposedBooking,
  existingBookings,
  bufferMinutes = 0
) => {
  // Validate inputs
  if (
    !proposedBooking ||
    !proposedBooking.startTime ||
    !proposedBooking.endTime ||
    !proposedBooking.resourceId
  ) {
    console.error("Invalid proposed booking data");
    return true; // Treat invalid data as a conflict for safety
  }

  if (!Array.isArray(existingBookings)) {
    console.error("Existing bookings must be an array");
    return true; // Treat invalid data as a conflict for safety
  }

  // Convert proposed booking times to milliseconds for comparison
  const proposedStart = new Date(proposedBooking.startTime).getTime();
  const proposedEnd = new Date(proposedBooking.endTime).getTime();

  // Add buffer time (in milliseconds)
  const bufferTime = bufferMinutes * 60 * 1000;
  const proposedStartWithBuffer = proposedStart - bufferTime;
  const proposedEndWithBuffer = proposedEnd + bufferTime;

  // Basic validation
  if (proposedEnd <= proposedStart) {
    console.error(
      "Invalid booking time range: end time must be after start time"
    );
    return true; // Invalid time range is treated as a conflict
  }

  // Filter bookings for the same resource
  const relevantBookings = existingBookings.filter(
    (booking) => booking.resourceId === proposedBooking.resourceId
  );

  // Check for conflicts with each existing booking
  return relevantBookings.some((booking) => {
    const existingStart = new Date(booking.startTime).getTime();
    const existingEnd = new Date(booking.endTime).getTime();

    // Check if the proposed booking overlaps with an existing booking
    // A conflict exists if:
    // 1. Proposed start time falls within an existing booking
    // 2. Proposed end time falls within an existing booking
    // 3. Proposed booking completely encompasses an existing booking
    const hasOverlap =
      (proposedStartWithBuffer >= existingStart &&
        proposedStartWithBuffer < existingEnd) ||
      (proposedEndWithBuffer > existingStart &&
        proposedEndWithBuffer <= existingEnd) ||
      (proposedStartWithBuffer <= existingStart &&
        proposedEndWithBuffer >= existingEnd);

    return hasOverlap;
  });
};

/**
 * Utility function to find available time slots for a resource on a specific date
 *
 * @param {string} resourceId - ID of the resource to check
 * @param {Date} date - The date to check for availability
 * @param {Array} existingBookings - Array of existing bookings
 * @param {Object} operatingHours - Operating hours for the resource
 * @param {number} minDuration - Minimum booking duration in minutes
 * @returns {Array} - Array of available time slots {start, end}
 */
export const findAvailableTimeSlots = (
  resourceId,
  date,
  existingBookings,
  operatingHours,
  minDuration = 60
) => {
  // Get operating hours for the day
  const dayOfWeek = new Date(date).getDay();
  const hours = operatingHours[dayOfWeek];

  if (!hours || !hours.open || !hours.close) {
    return []; // Facility closed on this day
  }

  // Create Date objects for opening and closing times
  const dateStr = new Date(date).toISOString().split("T")[0];
  const openTime = new Date(`${dateStr}T${hours.open}`);
  const closeTime = new Date(`${dateStr}T${hours.close}`);

  // Filter bookings for this resource and date
  const bookingsOnDate = existingBookings.filter((booking) => {
    const bookingDate = new Date(booking.startTime).toISOString().split("T")[0];
    return booking.resourceId === resourceId && bookingDate === dateStr;
  });

  // Sort bookings by start time
  bookingsOnDate.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  // Find available slots
  const availableSlots = [];
  let currentTime = openTime;

  // Check each existing booking and find gaps
  for (const booking of bookingsOnDate) {
    const bookingStart = new Date(booking.startTime);

    // If there's a gap before this booking, add it as an available slot
    if (
      bookingStart.getTime() - currentTime.getTime() >=
      minDuration * 60 * 1000
    ) {
      availableSlots.push({
        start: new Date(currentTime),
        end: new Date(bookingStart),
      });
    }

    // Move current time to the end of this booking
    currentTime = new Date(booking.endTime);
  }

  // Check if there's available time after the last booking
  if (closeTime.getTime() - currentTime.getTime() >= minDuration * 60 * 1000) {
    availableSlots.push({
      start: new Date(currentTime),
      end: new Date(closeTime),
    });
  }

  return availableSlots;
};