// app.js
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Use JSON body parsing middleware
app.use(express.json());

// Simple in-memory array to hold bookings
let bookings = [
  // example booking
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@example.com",
    phone: "9876543210",
    event: "Synergia Tech Meetup",
    seats: 1,
    createdAt: new Date().toISOString()
  }
];

// helper: generate next id
function getNextId() {
  if (bookings.length === 0) return 1;
  return Math.max(...bookings.map(b => b.id)) + 1;
}

// helper: basic validation
function validateBookingPayload(payload) {
  const errors = [];
  if (!payload.name || typeof payload.name !== 'string' || payload.name.trim().length < 2) {
    errors.push("name (string, min 2 chars) is required");
  }
  if (!payload.email || typeof payload.email !== 'string' || !/^\S+@\S+\.\S+$/.test(payload.email)) {
    errors.push("valid email is required");
  }
  if (!payload.phone || typeof payload.phone !== 'string' || payload.phone.trim().length < 7) {
    errors.push("phone (string) is required");
  }
  if (!payload.event || typeof payload.event !== 'string' || payload.event.trim().length < 2) {
    errors.push("event (string) is required");
  }
  if (payload.seats == null || typeof payload.seats !== 'number' || payload.seats < 1) {
    errors.push("seats (number >= 1) is required");
  }
  return errors;
}

/**
 * 1. GET /api/bookings - Get all event bookings
 */
app.get('/api/bookings', (req, res) => {
  res.json({
    success: true,
    count: bookings.length,
    data: bookings
  });
});

/**
 * 2. POST /api/bookings - Create a new booking
 * Body JSON: { name, email, phone, event, seats }
 */
app.post('/api/bookings', (req, res) => {
  const payload = req.body;
  const errors = validateBookingPayload(payload);
  if (errors.length) {
    return res.status(400).json({ success: false, errors });
  }

  const newBooking = {
    id: getNextId(),
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    event: payload.event.trim(),
    seats: payload.seats,
    createdAt: new Date().toISOString()
  };

  bookings.push(newBooking);
  res.status(201).json({ success: true, data: newBooking });
});

/**
 * 3. GET /api/bookings/:id - Get booking by ID
 */
app.get('/api/bookings/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const b = bookings.find(x => x.id === id);
  if (!b) {
    return res.status(404).json({ success: false, message: `Booking with id ${id} not found` });
  }
  res.json({ success: true, data: b });
});

/**
 * 4. PUT /api/bookings/:id - Update participant details
 * Accepts same fields as POST; only provided fields are updated (partial update).
 */
app.put('/api/bookings/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const idx = bookings.findIndex(x => x.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: `Booking with id ${id} not found` });
  }

  const existing = bookings[idx];
  const payload = req.body;

  // If you want full validation on update, combine existing + payload and validate.
  const updated = {
    ...existing,
    name: payload.name !== undefined ? String(payload.name).trim() : existing.name,
    email: payload.email !== undefined ? String(payload.email).trim() : existing.email,
    phone: payload.phone !== undefined ? String(payload.phone).trim() : existing.phone,
    event: payload.event !== undefined ? String(payload.event).trim() : existing.event,
    seats: payload.seats !== undefined ? Number(payload.seats) : existing.seats,
    updatedAt: new Date().toISOString()
  };

  // Validate updated data (to avoid corrupting)
  const errors = validateBookingPayload(updated);
  if (errors.length) {
    return res.status(400).json({ success: false, errors });
  }

  bookings[idx] = updated;
  res.json({ success: true, data: updated });
});

/**
 * 5. DELETE /api/bookings/:id - Cancel a booking
 */
app.delete('/api/bookings/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const idx = bookings.findIndex(x => x.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: `Booking with id ${id} not found` });
  }
  const removed = bookings.splice(idx, 1)[0];
  res.json({ success: true, message: `Booking ${id} cancelled`, data: removed });
});

// Basic 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Synergia Booking API running on http://localhost:${PORT}`);
});
