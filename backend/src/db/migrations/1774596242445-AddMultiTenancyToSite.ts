import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMultiTenancyToSite1774596242445 implements MigrationInterface {
  name = 'AddMultiTenancyToSite1774596242445';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sites" ADD "tenantId" character varying`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."sites_plan_enum" AS ENUM('starter', 'pro', 'enterprise')`,
    );
    await queryRunner.query(
      `ALTER TABLE "sites" ADD "plan" "public"."sites_plan_enum" NOT NULL DEFAULT 'starter'`,
    );
    await queryRunner.query(`ALTER TABLE "sites" ADD "limits" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "sites" DROP COLUMN "limits"`);
    await queryRunner.query(`ALTER TABLE "sites" DROP COLUMN "plan"`);
    await queryRunner.query(`DROP TYPE "public"."sites_plan_enum"`);
    await queryRunner.query(`ALTER TABLE "sites" DROP COLUMN "tenantId"`);
  }
}
