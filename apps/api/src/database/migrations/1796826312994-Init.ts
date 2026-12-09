import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1796826312994 implements MigrationInterface {
  name = 'Init1796826312994';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS postgis`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
    await queryRunner.query(
      `CREATE TYPE "public"."user_role" AS ENUM('ADMIN', 'OPERADOR', 'REPARTIDOR')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "organization_id" uuid NOT NULL, "email" character varying(160) NOT NULL, "password_hash" character varying NOT NULL, "full_name" character varying(120) NOT NULL, "role" "public"."user_role" NOT NULL, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_21a659804ed7bf61eb91688dea" ON "users"  ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "organizations" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(120) NOT NULL, "slug" character varying(140) NOT NULL, CONSTRAINT "UQ_963693341bd612aa01ddf3a4b68" UNIQUE ("slug"), CONSTRAINT "PK_6b031fcd0863e3f6b44230163f9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vehicle_type" AS ENUM('BICICLETA', 'MOTO', 'AUTO', 'CAMIONETA')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."driver_status" AS ENUM('DISPONIBLE', 'OCUPADO', 'DESCONECTADO')`,
    );
    await queryRunner.query(
      `CREATE TABLE "drivers" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "organization_id" uuid NOT NULL, "user_id" uuid NOT NULL, "phone" character varying(30), "vehicle_type" "public"."vehicle_type" NOT NULL DEFAULT 'MOTO', "license_plate" character varying(20), "status" "public"."driver_status" NOT NULL DEFAULT 'DESCONECTADO', "last_location" geography(Point,4326), "last_seen_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "REL_8e224f1b8f05ace7cfc7c76d03" UNIQUE ("user_id"), CONSTRAINT "PK_92ab3fb69e566d3eb0cae896047" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e29422b83b65a47618c3cd5d27" ON "drivers"  ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_469247378d6f49f580c69a9bca" ON "drivers" USING gist ("last_location") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."order_status" AS ENUM('CREADO', 'ASIGNADO', 'RETIRADO', 'EN_CAMINO', 'ENTREGADO', 'FALLIDO', 'CANCELADO')`,
    );
    await queryRunner.query(
      `CREATE TABLE "orders" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "organization_id" uuid NOT NULL, "code" character varying(20) NOT NULL, "status" "public"."order_status" NOT NULL DEFAULT 'CREADO', "recipient_name" character varying(120) NOT NULL, "recipient_phone" character varying(30) NOT NULL, "pickup_address" character varying(255) NOT NULL, "pickup_location" geography(Point,4326) NOT NULL, "dropoff_address" character varying(255) NOT NULL, "dropoff_location" geography(Point,4326) NOT NULL, "instructions" text, "driver_id" uuid, "tracking_token" character varying(64) NOT NULL, "assigned_at" TIMESTAMP WITH TIME ZONE, "delivered_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_3e413c10c595c04c6c70e58a4dc" UNIQUE ("code"), CONSTRAINT "UQ_fbfeba6de4a6ffaabb9db558c80" UNIQUE ("tracking_token"), CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7c3cefb34252dcf77f95e6c53c" ON "orders" USING gist ("pickup_location") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_cc334eb11671ec822ecc0970c5" ON "orders" USING gist ("dropoff_location") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_222cd7bf166a2d7a6aad9cdebe" ON "orders"  ("driver_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_96faf054764324b00b7f338ef1" ON "orders"  ("organization_id", "status") `,
    );
    await queryRunner.query(
      `CREATE TABLE "order_events" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "order_id" uuid NOT NULL, "status" "public"."order_status" NOT NULL, "location" geography(Point,4326), "created_by_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_cc1b82b0fcf1be577d9d7ecbf8b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_b33cbf9a59cbee112d94bcb59d" ON "order_events"  ("order_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_21a659804ed7bf61eb91688dea7" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "drivers" ADD CONSTRAINT "FK_e29422b83b65a47618c3cd5d278" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "drivers" ADD CONSTRAINT "FK_8e224f1b8f05ace7cfc7c76d03b" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "orders" ADD CONSTRAINT "FK_3b13df1eb3b062fd5ed4ebc53bf" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "orders" ADD CONSTRAINT "FK_222cd7bf166a2d7a6aad9cdebee" FOREIGN KEY ("driver_id") REFERENCES "drivers"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_events" ADD CONSTRAINT "FK_b33cbf9a59cbee112d94bcb59de" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_events" ADD CONSTRAINT "FK_16178e8c8b7696f806ec4b77b45" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "order_events" DROP CONSTRAINT "FK_16178e8c8b7696f806ec4b77b45"`,
    );
    await queryRunner.query(
      `ALTER TABLE "order_events" DROP CONSTRAINT "FK_b33cbf9a59cbee112d94bcb59de"`,
    );
    await queryRunner.query(
      `ALTER TABLE "orders" DROP CONSTRAINT "FK_222cd7bf166a2d7a6aad9cdebee"`,
    );
    await queryRunner.query(
      `ALTER TABLE "orders" DROP CONSTRAINT "FK_3b13df1eb3b062fd5ed4ebc53bf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drivers" DROP CONSTRAINT "FK_8e224f1b8f05ace7cfc7c76d03b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "drivers" DROP CONSTRAINT "FK_e29422b83b65a47618c3cd5d278"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_21a659804ed7bf61eb91688dea7"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b33cbf9a59cbee112d94bcb59d"`,
    );
    await queryRunner.query(`DROP TABLE "order_events"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_96faf054764324b00b7f338ef1"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_222cd7bf166a2d7a6aad9cdebe"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_cc334eb11671ec822ecc0970c5"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7c3cefb34252dcf77f95e6c53c"`,
    );
    await queryRunner.query(`DROP TABLE "orders"`);
    await queryRunner.query(`DROP TYPE "public"."order_status"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_469247378d6f49f580c69a9bca"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e29422b83b65a47618c3cd5d27"`,
    );
    await queryRunner.query(`DROP TABLE "drivers"`);
    await queryRunner.query(`DROP TYPE "public"."driver_status"`);
    await queryRunner.query(`DROP TYPE "public"."vehicle_type"`);
    await queryRunner.query(`DROP TABLE "organizations"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_21a659804ed7bf61eb91688dea"`,
    );
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."user_role"`);
  }
}
