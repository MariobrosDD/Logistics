import {
  allowedTargetsFor,
  canAssign,
  canTransition,
  isFinalStatus,
  OrderStatus,
  UserRole,
} from '@logistica/shared';

describe('máquina de estados de pedidos', () => {
  it('sigue el recorrido normal de una entrega', () => {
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

  it('no permite saltear etapas', () => {
    expect(canTransition(OrderStatus.Created, OrderStatus.Delivered)).toBe(
      false,
    );
    expect(canTransition(OrderStatus.Assigned, OrderStatus.OnTheWay)).toBe(
      false,
    );
  });

  it('no permite salir de un estado final', () => {
    for (const status of [
      OrderStatus.Delivered,
      OrderStatus.Failed,
      OrderStatus.Cancelled,
    ]) {
      expect(isFinalStatus(status)).toBe(true);
      expect(allowedTargetsFor(UserRole.Admin, status)).toEqual([]);
    }
  });

  it('permite reasignar solo antes del retiro', () => {
    expect(canAssign(OrderStatus.Created)).toBe(true);
    expect(canAssign(OrderStatus.Assigned)).toBe(true);
    expect(canAssign(OrderStatus.PickedUp)).toBe(false);
  });

  it('el repartidor no puede cancelar', () => {
    expect(allowedTargetsFor(UserRole.Driver, OrderStatus.Assigned)).toEqual([
      OrderStatus.PickedUp,
    ]);
    expect(allowedTargetsFor(UserRole.Driver, OrderStatus.OnTheWay)).toEqual([
      OrderStatus.Delivered,
      OrderStatus.Failed,
    ]);
  });

  it('el operador puede cancelar un pedido en curso', () => {
    expect(
      allowedTargetsFor(UserRole.Operator, OrderStatus.OnTheWay),
    ).toContain(OrderStatus.Cancelled);
  });

  it('la asignación no se hace por cambio de estado', () => {
    expect(allowedTargetsFor(UserRole.Admin, OrderStatus.Created)).toEqual([
      OrderStatus.Cancelled,
    ]);
  });
});
