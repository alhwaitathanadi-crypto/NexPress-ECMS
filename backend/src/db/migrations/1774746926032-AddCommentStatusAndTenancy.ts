import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCommentStatusAndTenancy1774746926032 implements MigrationInterface {
    name = 'AddCommentStatusAndTenancy1774746926032'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."comments_status_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'SPAM')`);
        await queryRunner.query(`ALTER TABLE "comments" ADD "status" "public"."comments_status_enum" NOT NULL DEFAULT 'APPROVED'`);
        await queryRunner.query(`ALTER TABLE "comments" ADD "siteId" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "siteId"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."comments_status_enum"`);
    }

}
