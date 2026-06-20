import { MigrationInterface, QueryRunner } from 'typeorm';

export class Add2FAToUser1774598109459 implements MigrationInterface {
  name = 'Add2FAToUser1774598109459';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "is_2fa_enabled" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "two_factor_secret" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "notifications" ADD "message" text`);
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD "relatedArticleId" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "type"`);
    await queryRunner.query(
      `CREATE TYPE "public"."notifications_type_enum" AS ENUM('article_status', 'article_comment', 'task_assigned', 'task_status', 'system_alert', 'mention')`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD "type" "public"."notifications_type_enum" NOT NULL DEFAULT 'system_alert'`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ALTER COLUMN "title" DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "notifications" ALTER COLUMN "title" SET NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "type"`);
    await queryRunner.query(`DROP TYPE "public"."notifications_type_enum"`);
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD "type" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP COLUMN "relatedArticleId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP COLUMN "message"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "two_factor_secret"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_2fa_enabled"`);
  }
}
