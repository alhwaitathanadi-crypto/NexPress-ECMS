import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTenancyAndBranding1774614134410 implements MigrationInterface {
  name = 'AddTenancyAndBranding1774614134410';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "article_revisions" DROP CONSTRAINT "FK_1bd801757181b575874ccd019ca"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" DROP CONSTRAINT "FK_6b4e3d18f9b38344fd177175445"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sites" RENAME COLUMN "tenantId" TO "tenant_id"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."tenants_status_enum" AS ENUM('active', 'suspended', 'trial')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."tenants_plan_enum" AS ENUM('starter', 'pro', 'enterprise')`,
    );
    await queryRunner.query(
      `CREATE TABLE "tenants" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "slug" character varying NOT NULL, "status" "public"."tenants_status_enum" NOT NULL DEFAULT 'trial', "plan" "public"."tenants_plan_enum" NOT NULL DEFAULT 'starter', "expires_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_2310ecc5cb8be427097154b18fc" UNIQUE ("slug"), CONSTRAINT "PK_53be67a04681c66b87ee27c9321" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "media_folders" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "parent_id" uuid, "site_id" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_219645188a391081a10cd4004ce" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "article_versions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "article_id" uuid NOT NULL, "snapshot" jsonb NOT NULL, "saved_by_id" uuid NOT NULL, "change_note" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_92c2c17e3890d1457414a9b8537" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6f13230b812dda9b137e00edff" ON "article_versions" ("article_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1807fa9394ba1e03db78045678" ON "article_versions" ("saved_by_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "article_locks" ("article_id" uuid NOT NULL, "locked_by_id" uuid NOT NULL, "expires_at" TIMESTAMP NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7bc7f7c0970033df96c04290098" PRIMARY KEY ("article_id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" RENAME COLUMN "articleId" TO "article_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" RENAME COLUMN "authorId" TO "author_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" RENAME COLUMN "createdAt" TO "created_at"`,
    );
    await queryRunner.query(`ALTER TABLE "assets" ADD "folder_id" uuid`);
    await queryRunner.query(`ALTER TABLE "assets" ADD "tags" text`);
    await queryRunner.query(`ALTER TABLE "assets" ADD "site_ids" text`);
    await queryRunner.query(`ALTER TABLE "sites" DROP COLUMN "tenant_id"`);
    await queryRunner.query(`ALTER TABLE "sites" ADD "tenant_id" uuid`);
    await queryRunner.query(
      `ALTER TYPE "public"."articles_status_enum" RENAME TO "articles_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."articles_status_enum" AS ENUM('DRAFT', 'SUBMITTED', 'EDITOR_REVIEW', 'REVISION_REQUESTED', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ALTER COLUMN "status" TYPE "public"."articles_status_enum" USING "status"::"text"::"public"."articles_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ALTER COLUMN "status" SET DEFAULT 'DRAFT'`,
    );
    await queryRunner.query(`DROP TYPE "public"."articles_status_enum_old"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_d710c0a22d74814285c06f8994" ON "article_revisions" ("article_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "sites" ADD CONSTRAINT "FK_bee73a348dcf70a5e113e865bb4" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "assets" ADD CONSTRAINT "FK_960be8e0d463cfedabec1bd21fd" FOREIGN KEY ("folder_id") REFERENCES "media_folders"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_folders" ADD CONSTRAINT "FK_43ff389c80b4187ad60b4d5deb3" FOREIGN KEY ("parent_id") REFERENCES "media_folders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_versions" ADD CONSTRAINT "FK_6f13230b812dda9b137e00edff7" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_versions" ADD CONSTRAINT "FK_1807fa9394ba1e03db780456784" FOREIGN KEY ("saved_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" ADD CONSTRAINT "FK_d710c0a22d74814285c06f8994d" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" ADD CONSTRAINT "FK_31c9825d33ae4fbddd77f99c717" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_locks" ADD CONSTRAINT "FK_7bc7f7c0970033df96c04290098" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_locks" ADD CONSTRAINT "FK_d29f47715fe79675873b813dd62" FOREIGN KEY ("locked_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "article_locks" DROP CONSTRAINT "FK_d29f47715fe79675873b813dd62"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_locks" DROP CONSTRAINT "FK_7bc7f7c0970033df96c04290098"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" DROP CONSTRAINT "FK_31c9825d33ae4fbddd77f99c717"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" DROP CONSTRAINT "FK_d710c0a22d74814285c06f8994d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_versions" DROP CONSTRAINT "FK_1807fa9394ba1e03db780456784"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_versions" DROP CONSTRAINT "FK_6f13230b812dda9b137e00edff7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_folders" DROP CONSTRAINT "FK_43ff389c80b4187ad60b4d5deb3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assets" DROP CONSTRAINT "FK_960be8e0d463cfedabec1bd21fd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sites" DROP CONSTRAINT "FK_bee73a348dcf70a5e113e865bb4"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d710c0a22d74814285c06f8994"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."articles_status_enum_old" AS ENUM('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'PUBLISHED', 'REJECTED')`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ALTER COLUMN "status" TYPE "public"."articles_status_enum_old" USING "status"::"text"::"public"."articles_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ALTER COLUMN "status" SET DEFAULT 'DRAFT'`,
    );
    await queryRunner.query(`DROP TYPE "public"."articles_status_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."articles_status_enum_old" RENAME TO "articles_status_enum"`,
    );
    await queryRunner.query(`ALTER TABLE "sites" DROP COLUMN "tenant_id"`);
    await queryRunner.query(
      `ALTER TABLE "sites" ADD "tenant_id" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" DROP COLUMN "author_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" DROP COLUMN "article_id"`,
    );
    await queryRunner.query(`ALTER TABLE "assets" DROP COLUMN "site_ids"`);
    await queryRunner.query(`ALTER TABLE "assets" DROP COLUMN "tags"`);
    await queryRunner.query(`ALTER TABLE "assets" DROP COLUMN "folder_id"`);
    await queryRunner.query(
      `ALTER TABLE "article_revisions" ADD "createdAt" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" ADD "authorId" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" ADD "articleId" uuid NOT NULL`,
    );
    await queryRunner.query(`DROP TABLE "article_locks"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1807fa9394ba1e03db78045678"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6f13230b812dda9b137e00edff"`,
    );
    await queryRunner.query(`DROP TABLE "article_versions"`);
    await queryRunner.query(`DROP TABLE "media_folders"`);
    await queryRunner.query(`DROP TABLE "tenants"`);
    await queryRunner.query(`DROP TYPE "public"."tenants_plan_enum"`);
    await queryRunner.query(`DROP TYPE "public"."tenants_status_enum"`);
    await queryRunner.query(
      `ALTER TABLE "sites" RENAME COLUMN "tenant_id" TO "tenantId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" ADD CONSTRAINT "FK_6b4e3d18f9b38344fd177175445" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article_revisions" ADD CONSTRAINT "FK_1bd801757181b575874ccd019ca" FOREIGN KEY ("articleId") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
