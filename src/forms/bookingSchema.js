import * as Yup from "yup";

/**
 * Validation schema for booking form
 * Handles complex validation rules for football pitch and equipment bookings
 */
export const bookingSchema = Yup.object().shape({
  // Resource selection
  resourceId: Yup.string()
    .required("Please select a pitch or facility")
    .test(
      "is-available",
      "This resource is currently unavailable",
      function (value) {
        // This would typically check against an API or context
        // For demo purposes, we'll assume all resources are available
        return true;
      }
    ),

  // Date selection
  bookingDate: Yup.date()
    .required("Booking date is required")
    .min(
      new Date(new Date().setHours(0, 0, 0, 0)),
      "Booking date cannot be in the past"
    )
    .max(
      new Date(new Date().setMonth(new Date().getMonth() + 3)),
      "Bookings can only be made up to 3 months in advance"
    ),

  // Time selection
  startTime: Yup.date()
    .required("Start time is required")
    .test("is-after-now", "Start time must be in the future", function (value) {
      return value > new Date();
    }),

  endTime: Yup.date()
    .required("End time is required")
    .test(
      "is-after-start",
      "End time must be after start time",
      function (value) {
        const { startTime } = this.parent;
        return startTime && value > startTime;
      }
    )
    .test("min-duration", "Booking must be at least 1 hour", function (value) {
      const { startTime } = this.parent;
      if (!startTime || !value) return false;

      // Calculate duration in minutes
      const durationMs = value.getTime() - startTime.getTime();
      const durationMinutes = durationMs / (1000 * 60);

      return durationMinutes >= 60;
    })
    .test("max-duration", "Booking cannot exceed 3 hours", function (value) {
      const { startTime } = this.parent;
      if (!startTime || !value) return true;

      // Calculate duration in minutes
      const durationMs = value.getTime() - startTime.getTime();
      const durationMinutes = durationMs / (1000 * 60);

      return durationMinutes <= 180;
    }),

  // Customer information
  customerName: Yup.string()
    .required("Customer name is required")
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name cannot exceed 100 characters"),

  customerEmail: Yup.string()
    .email("Please enter a valid email address")
    .required("Email address is required"),

  customerPhone: Yup.string()
    .required("Phone number is required")
    .matches(
      /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/,
      "Please enter a valid phone number"
    ),

  // Additional options
  numberOfPlayers: Yup.number()
    .integer("Number of players must be a whole number")
    .min(2, "Minimum 2 players required")
    .max(22, "Maximum 22 players allowed")
    .required("Number of players is required"),

  equipmentRequests: Yup.array().of(
    Yup.object().shape({
      equipmentId: Yup.string().required("Equipment ID is required"),
      quantity: Yup.number()
        .integer("Quantity must be a whole number")
        .min(1, "Minimum quantity is 1")
        .required("Quantity is required"),
    })
  ),

  // Payment information
  paymentMethod: Yup.string()
    .oneOf(["credit_card", "cash", "bank_transfer"], "Invalid payment method")
    .required("Payment method is required"),

  // Terms and conditions
  termsAccepted: Yup.boolean()
    .oneOf([true], "You must accept the terms and conditions")
    .required("You must accept the terms and conditions"),
});

/**
 * Custom validation function to check if a booking conflicts with existing bookings
 *
 * @param {Object} bookingData - The booking data to validate
 * @param {Array} existingBookings - Array of existing bookings
 * @returns {Promise<boolean>} - Returns true if valid, throws error if invalid
 */
export const validateBookingAvailability = async (
  bookingData,
  existingBookings
) => {
  try {
    // First validate the booking data against the schema
    await bookingSchema.validate(bookingData);

    // Then check for conflicts
    const { startTime, endTime, resourceId } = bookingData;

    // Create proposed booking object
    const proposedBooking = {
      startTime,
      endTime,
      resourceId,
    };

    // Import the conflict checking utility
    const { checkBookingConflict } = require("../utils/checkConflict");

    // Check for conflicts with a 15-minute buffer
    const hasConflict = checkBookingConflict(
      proposedBooking,
      existingBookings,
      15
    );

    if (hasConflict) {
      throw new Error(
        "This time slot is already booked. Please select another time."
      );
    }

    return true;
  } catch (error) {
    throw error;
  }
};