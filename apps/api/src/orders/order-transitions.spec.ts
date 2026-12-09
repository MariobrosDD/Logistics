import {
  allowedTargetsFor,
  canAssign,
  canTransition,
  isFinalStatus,
  OrderStatus,
  UserRole,
} from '@logistics/shared';

describe('order state machine', () => {
  it('follows the normal delivery path', () => {
    expect(canTransition(OrderStatus.Created, OrderStatus.Assigned)).toBe(true);
    expect(canTransition(OrderStatus.Assigned, OrderStatus.PickedUp)).toBe(
      true,
    );
    expect(canTransition(OrderStatus.PickedUp, OrderStatus.OnTheWay)).toBe(
      true,
    );
    expect(canTransition(OrderStatus.OnTheWay, OrderStatus.Delivered)).toBe(
      true,
    );
  });

  it('does not allow skipping steps', () => {
    expect(canTransition(OrderStatus.Created, OrderStatus.Delivered)).toBe(
      false,
    );
    expect(canTransition(OrderStatus.Assigned, OrderStatus.OnTheWay)).toBe(
      false,
    );
  });

  it('does not allow leaving a final state', () => {
    for (const status of [
      OrderStatus.Delivered,
      OrderStatus.Failed,
      OrderStatus.Cancelled,
    ]) {
      expect(isFinalStatus(status)).toBe(true);
      expect(allowedTargetsFor(UserRole.Admin, status)).toEqual([]);
    }
  });

  it('allows reassigning only before pickup', () => {
    expect(canAssign(OrderStatus.Created)).toBe(true);
    expect(canAssign(OrderStatus.Assigned)).toBe(true);
    expect(canAssign(OrderStatus.PickedUp)).toBe(false);
  });

  it('the driver cannot cancel', () => {
    expect(allowedTargetsFor(UserRole.Driver, OrderStatus.Assigned)).toEqual([
      OrderStatus.PickedUp,
    ]);
    expect(allowedTargetsFor(UserRole.Driver, OrderStatus.OnTheWay)).toEqual([
      OrderStatus.Delivered,
      OrderStatus.Failed,
    ]);
  });

  it('the operator can cancel an order in progress', () => {
    expect(
      allowedTargetsFor(UserRole.Operator, OrderStatus.OnTheWay),
    ).toContain(OrderStatus.Cancelled);
  });

  it('assignment is not done through a status change', () => {
    expect(allowedTargetsFor(UserRole.Admin, OrderStatus.Created)).toEqual([
      OrderStatus.Cancelled,
    ]);
  });
});
