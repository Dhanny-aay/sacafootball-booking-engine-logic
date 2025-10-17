# Sacafootball Booking Engine Logic

## Enterprise-Grade Resource Scheduling & Conflict Prevention System

A technical blueprint demonstrating advanced business logic implementation for football pitch and equipment booking systems. This repository showcases the core scheduling engine that powers the Sacafootball platform, with a focus on conflict prevention and resource availability management.

### The Story

This repository is a deconstructed solution based on the Sacafootball admin dashboard, specifically targeting the complex resource (pitch/equipment) scheduling and booking conflict challenges. In high-demand sports facilities, double-booking pitches or equipment can lead to significant customer dissatisfaction and operational chaos. This system implements a robust set of validation rules and conflict detection algorithms to ensure booking integrity at all times.

The code presented here has been extracted from a production system and refactored to highlight the core business logic that prevents scheduling conflicts while maintaining a smooth user experience.

### Core Technical Highlights

- **Modular Validation Framework**: Implements Yup validation schemas for strict, dynamic form validation that adapts to different booking scenarios (hourly rentals, full-day events, equipment add-ons).

- **Conflict Prevention Utility**: The core function that checks a proposed booking time against existing reserved slots, accounting for buffer times between bookings and maintenance windows.

- **React State Management**: Uses React's useState and useReducer hooks to track the multi-step booking process, maintaining data integrity between steps and providing clear user feedback.

- **Time Slot Management**: Sophisticated algorithms for calculating available time slots based on facility operating hours, existing bookings, and maintenance schedules.

- **Error Handling**: Comprehensive error states with user-friendly messages that guide customers to successful bookings without exposing system complexity.

### What I Learned

Building this booking engine taught me the discipline required for high-integrity data handling in systems where errors have real-world consequences. Every booking must be validated against multiple constraints:

1. **Data Validation**: Ensuring all required fields are present and correctly formatted
2. **Business Rule Validation**: Checking that bookings meet minimum duration requirements, fall within operating hours, etc.
3. **Conflict Validation**: Verifying that the requested time slot doesn't overlap with existing bookings
4. **Resource Availability**: Confirming that the requested resources (pitches, equipment) are available for the entire duration

The most challenging aspect was designing a system that maintains this integrity while still providing a smooth, frustration-free user experience. This required careful separation of concerns, clear error messaging, and an intuitive UI that guides users toward successful bookings.

## Repository Structure

```
sacafootball-booking-engine-logic/
├── package.json
├── README.md
└── src/
    ├── components/
    │   └── BookingForm.js // React component for multi-step booking
    ├── forms/
    │   └── bookingSchema.js // Validation logic/schema using Yup
    └── utils/
        └── checkConflict.js // Core conflict detection utility
```

## Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/sacafootball-booking-engine-logic.git

# Navigate to the project directory
cd sacafootball-booking-engine-logic

# Install dependencies
npm install

# Start the development server
npm start
```

## Usage

This repository is primarily intended as a reference implementation. The core utilities can be imported and used in your own projects:

```javascript
import { checkBookingConflict } from "./src/utils/checkConflict";
import { bookingSchema } from "./src/forms/bookingSchema";

// Validate booking data
const isValid = await bookingSchema.isValid(bookingData);

// Check for conflicts
const hasConflict = checkBookingConflict(proposedBooking, existingBookings);
```

## Key Features

### 1. Conflict Detection

The `checkBookingConflict` function is the heart of the system, ensuring that no two bookings can overlap for the same resource:

```javascript
const hasConflict = checkBookingConflict(
  proposedBooking,
  existingBookings,
  bufferMinutes
);
```

It handles edge cases like:
- Buffer times between bookings
- Same-day bookings for different resources
- Validation of booking data integrity

### 2. Available Time Slot Calculation

The system can dynamically calculate available time slots based on existing bookings:

```javascript
const availableSlots = findAvailableTimeSlots(
  resourceId,
  date,
  existingBookings,
  operatingHours,
  minDuration
);
```

### 3. Multi-Step Booking Form

The React component implements a user-friendly, multi-step booking process with comprehensive validation at each step.

## License

MIT