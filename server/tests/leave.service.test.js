const { startTestDb, stopTestDb, clearTestDb } = require('./setup');
const { User } = require('../src/models/User');
const { LeaveRequest } = require('../src/models/LeaveRequest');
const { applyForLeave, cancelLeave } = require('../src/services/leave.service');

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function nextMonday() {
  let d = addDays(new Date(), 7);
  while (d.getDay() !== 1) d = addDays(d, 1);
  return d;
}

async function createManagerAndEmployee(balances) {
  const manager = await User.create({
    name: 'Manager',
    email: `manager-${Date.now()}-${Math.random()}@example.com`,
    passwordHash: 'x',
    role: 'manager',
  });
  const employee = await User.create({
    name: 'Employee',
    email: `employee-${Date.now()}-${Math.random()}@example.com`,
    passwordHash: 'x',
    role: 'employee',
    manager: manager._id,
    ...(balances ? { leaveBalances: balances } : {}),
  });
  return { manager, employee };
}

beforeAll(async () => {
  await startTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

describe('applyForLeave', () => {
  test('rejects a start date in the past', async () => {
    const { employee } = await createManagerAndEmployee();
    await expect(
      applyForLeave({
        employeeId: employee._id,
        leaveType: 'casual',
        startDate: addDays(new Date(), -1),
        endDate: addDays(new Date(), 1),
        reason: 'x',
      })
    ).rejects.toMatchObject({ statusCode: 422 });
  });

  test('rejects an end date before the start date', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    await expect(
      applyForLeave({
        employeeId: employee._id,
        leaveType: 'casual',
        startDate: monday,
        endDate: addDays(monday, -1),
        reason: 'x',
      })
    ).rejects.toMatchObject({ statusCode: 422 });
  });

  test('rejects a range with zero business days (a weekend)', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const saturday = addDays(monday, -2);
    const sunday = addDays(monday, -1);
    await expect(
      applyForLeave({
        employeeId: employee._id,
        leaveType: 'casual',
        startDate: saturday,
        endDate: sunday,
        reason: 'x',
      })
    ).rejects.toMatchObject({ statusCode: 422 });
  });

  test('creates a Pending request with the correct business-day count', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    const request = await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'vacation',
    });
    expect(request.status).toBe('Pending');
    expect(request.days).toBe(5);
  });

  test('rejects a request overlapping an existing Pending/Approved request', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'first',
    });

    await expect(
      applyForLeave({
        employeeId: employee._id,
        leaveType: 'casual',
        startDate: addDays(monday, 2),
        endDate: addDays(friday, 2),
        reason: 'second',
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('allows a back-to-back request that does not overlap', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'first',
    });

    const nextWeekMonday = addDays(monday, 7);
    const nextWeekFriday = addDays(friday, 7);
    const second = await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: nextWeekMonday,
      endDate: nextWeekFriday,
      reason: 'second',
    });
    expect(second.status).toBe('Pending');
  });

  test('allows a request for exactly the remaining balance', async () => {
    const { employee } = await createManagerAndEmployee({ casual: 5, sick: 10, earned: 15 });
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    const request = await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'exact balance',
    });
    expect(request.days).toBe(5);
  });

  test('rejects a request above the remaining balance', async () => {
    const { employee } = await createManagerAndEmployee({ casual: 4, sick: 10, earned: 15 });
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    await expect(
      applyForLeave({
        employeeId: employee._id,
        leaveType: 'casual',
        startDate: monday,
        endDate: friday,
        reason: 'over balance',
      })
    ).rejects.toMatchObject({ statusCode: 422 });
  });
});

describe('cancelLeave', () => {
  test('cancelling a Pending request succeeds with no balance change', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    const request = await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'x',
    });

    const cancelled = await cancelLeave({ requestId: request._id, requesterId: employee._id });
    expect(cancelled.status).toBe('Cancelled');

    const reloaded = await User.findById(employee._id);
    expect(reloaded.leaveBalances.casual).toBe(12);
  });

  test('cancelling an Approved request before its start date restores the balance', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    const request = await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'x',
    });

    request.status = 'Approved';
    await request.save();
    employee.leaveBalances.casual -= request.days;
    await employee.save();

    const cancelled = await cancelLeave({ requestId: request._id, requesterId: employee._id });
    expect(cancelled.status).toBe('Cancelled');

    const reloaded = await User.findById(employee._id);
    expect(reloaded.leaveBalances.casual).toBe(12);
  });

  test('cancelling an Approved request on/after its start date is rejected', async () => {
    const { manager, employee } = await createManagerAndEmployee();
    const startedRequest = await LeaveRequest.create({
      employee: employee._id,
      manager: manager._id,
      leaveType: 'casual',
      startDate: new Date(),
      endDate: addDays(new Date(), 1),
      days: 2,
      reason: 'already started',
      status: 'Approved',
    });

    await expect(
      cancelLeave({ requestId: startedRequest._id, requesterId: employee._id })
    ).rejects.toMatchObject({ statusCode: 422 });
  });

  test('cancelling someone else\'s request is rejected', async () => {
    const { manager, employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    const request = await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'x',
    });

    await expect(
      cancelLeave({ requestId: request._id, requesterId: manager._id })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  test('cancelling an already-cancelled request is rejected', async () => {
    const { employee } = await createManagerAndEmployee();
    const monday = nextMonday();
    const friday = addDays(monday, 4);
    const request = await applyForLeave({
      employeeId: employee._id,
      leaveType: 'casual',
      startDate: monday,
      endDate: friday,
      reason: 'x',
    });
    await cancelLeave({ requestId: request._id, requesterId: employee._id });

    await expect(
      cancelLeave({ requestId: request._id, requesterId: employee._id })
    ).rejects.toMatchObject({ statusCode: 409 });
  });
});
