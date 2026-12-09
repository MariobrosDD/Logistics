import { MigrationInterface, QueryRunner } from 'typeorm';

const RENAMES: [string, string, string][] = [
  ['user_role', 'OPERADOR', 'OPERATOR'],
  ['user_role', 'REPARTIDOR', 'DRIVER'],
  ['vehicle_type', 'BICICLETA', 'BICYCLE'],
  ['vehicle_type', 'MOTO', 'MOTORCYCLE'],
  ['vehicle_type', 'AUTO', 'CAR'],
  ['vehicle_type', 'CAMIONETA', 'VAN'],
  ['driver_status', 'DISPONIBLE', 'AVAILABLE'],
  ['driver_status', 'OCUPADO', 'BUSY'],
  ['driver_status', 'DESCONECTADO', 'OFFLINE'],
  ['order_status', 'CREADO', 'CREATED'],
  ['order_status', 'ASIGNADO', 'ASSIGNED'],
  ['order_status', 'RETIRADO', 'PICKED_UP'],
  ['order_status', 'EN_CAMINO', 'ON_THE_WAY'],
  ['order_status', 'ENTREGADO', 'DELIVERED'],
  ['order_status', 'FALLIDO', 'FAILED'],
  ['order_status', 'CANCELADO', 'CANCELLED'],
];

export class EnglishEnumValues1796900000000 implements MigrationInterface {
  name = 'EnglishEnumValues1796900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const [type, from, to] of RENAMES) {
      await queryRunner.query(
        `ALTER TYPE "public"."${type}" RENAME VALUE '${from}' TO '${to}'`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const [type, from, to] of RENAMES) {
      await queryRunner.query(
        `ALTER TYPE "public"."${type}" RENAME VALUE '${to}' TO '${from}'`,
      );
    }
  }
}
