import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSubscriptionFinancials1774747090213 implements MigrationInterface {
    name = 'AddSubscriptionFinancials1774747090213'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "amount" numeric(10,2) NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "subscriptions" ADD "currency" character varying(3) NOT NULL DEFAULT 'USD'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "currency"`);
        await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "amount"`);
    }

}
