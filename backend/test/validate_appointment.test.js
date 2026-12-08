const test = require('node:test');
const assert = require('node:assert/strict');
const validate_appointment = require('../middleware/validate_appointment');

function run_validation(body) {
  const req = { body };
  const res = {
    status_code: 200,
    status(code) {
      this.status_code = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    }
  };
  let continued = false;
  validate_appointment(req, res, () => { continued = true; });
  return { req, res, continued };
}

function valid_body(overrides = {}) {
  const future = new Date();
  future.setUTCDate(future.getUTCDate() + 1);
  return {
    doctorId: '507f1f77bcf86cd799439011',
    date: future.toISOString().slice(0, 10),
    timeSlot: '09:00',
    visitType: 'in-person',
    ...overrides
  };
}

test('accepts a valid appointment and normalizes its date to UTC midnight', () => {
  const result = run_validation(valid_body());
  assert.equal(result.continued, true);
  assert.equal(result.req.appointment_date.getUTCHours(), 0);
  assert.equal(result.req.appointment_date.getUTCMinutes(), 0);
});

test('rejects invalid doctor ids before continuing', () => {
  const result = run_validation(valid_body({ doctorId: 'not-an-object-id' }));
  assert.equal(result.continued, false);
  assert.equal(result.res.status_code, 400);
});

test('rejects an impossible calendar date', () => {
  const result = run_validation(valid_body({ date: '2026-02-30' }));
  assert.equal(result.continued, false);
  assert.equal(result.res.status_code, 400);
});

test('rejects past dates, unsupported time slots and visit types', () => {
  for (const body of [
    valid_body({ date: '2000-01-01' }),
    valid_body({ timeSlot: '13:00' }),
    valid_body({ visitType: 'telephone' })
  ]) {
    const result = run_validation(body);
    assert.equal(result.continued, false);
    assert.equal(result.res.status_code, 400);
  }
});
