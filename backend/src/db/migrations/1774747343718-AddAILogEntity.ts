import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAILogEntity1774747343718 implements MigrationInterface {
    name = 'AddAILogEntity1774747343718'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "ai_logs" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid, "action" character varying NOT NULL, "prompt" text, "response" text, "tokenCount" integer NOT NULL DEFAULT '0', "siteId" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ac5fbcd483f233f6d9a4cf0b49c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "ai_logs" ADD CONSTRAINT "FK_d3087a9b4b359a61a05a0f2773c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "ai_logs" DROP CONSTRAINT "FK_d3087a9b4b359a61a05a0f2773c"`);
        await queryRunner.query(`DROP TABLE "ai_logs"`);
    }

}
