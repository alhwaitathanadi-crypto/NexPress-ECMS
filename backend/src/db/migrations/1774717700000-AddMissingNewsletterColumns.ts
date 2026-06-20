import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMissingNewsletterColumns1774717700000 implements MigrationInterface {
    name = 'AddMissingNewsletterColumns1774717700000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add columns to newsletter_campaigns
        await queryRunner.query(`ALTER TABLE "newsletter_campaigns" ADD "open_count" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "newsletter_campaigns" ADD "click_count" integer NOT NULL DEFAULT 0`);
        await queryRunner.query(`ALTER TABLE "newsletter_campaigns" ADD "channel_stats" jsonb`);

        // Add columns to subscribers
        await queryRunner.query(`ALTER TABLE "subscribers" ADD "tags" jsonb`);
        await queryRunner.query(`ALTER TABLE "subscribers" ADD "channels" jsonb`);
        await queryRunner.query(`ALTER TABLE "subscribers" ADD "preferences" jsonb`);
        await queryRunner.query(`ALTER TABLE "subscribers" ADD "delivery_timing" character varying DEFAULT 'any'`);
        await queryRunner.query(`ALTER TABLE "subscribers" ADD "push_subscription" jsonb`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove columns from subscribers
        await queryRunner.query(`ALTER TABLE "subscribers" DROP COLUMN "push_subscription"`);
        await queryRunner.query(`ALTER TABLE "subscribers" DROP COLUMN "delivery_timing"`);
        await queryRunner.query(`ALTER TABLE "subscribers" DROP COLUMN "preferences"`);
        await queryRunner.query(`ALTER TABLE "subscribers" DROP COLUMN "channels"`);
        await queryRunner.query(`ALTER TABLE "subscribers" DROP COLUMN "tags"`);

        // Remove columns from newsletter_campaigns
        await queryRunner.query(`ALTER TABLE "newsletter_campaigns" DROP COLUMN "channel_stats"`);
        await queryRunner.query(`ALTER TABLE "newsletter_campaigns" DROP COLUMN "click_count"`);
        await queryRunner.query(`ALTER TABLE "newsletter_campaigns" DROP COLUMN "open_count"`);
    }

}
