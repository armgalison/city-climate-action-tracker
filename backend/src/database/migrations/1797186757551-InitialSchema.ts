import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1797186757551 implements MigrationInterface {
  name = 'InitialSchema1797186757551';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "admin_user" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "password_hash" character varying NOT NULL, CONSTRAINT "UQ_840ac5cd67be99efa5cd989bf9f" UNIQUE ("email"), CONSTRAINT "PK_a28028ba709cd7e5053a86857b4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "city" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "slug" character varying NOT NULL, "name" character varying(120) NOT NULL, "baseline_emissions" integer NOT NULL, "target_year" smallint NOT NULL, CONSTRAINT "UQ_12c33d73f8702451fe40e4387ef" UNIQUE ("slug"), CONSTRAINT "city_baseline_emissions_positive" CHECK ("baseline_emissions" > 0), CONSTRAINT "PK_b222f51ce26f7e5ca86944a6739" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."sector" AS ENUM('transport', 'energy', 'buildings', 'waste', 'land_use')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."action_status" AS ENUM('planned', 'in_progress', 'completed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "climate_action" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "city_id" uuid NOT NULL, "title" character varying(200) NOT NULL, "sector" "public"."sector" NOT NULL, "annual_reduction" integer NOT NULL, "status" "public"."action_status" NOT NULL, "start_year" smallint NOT NULL, CONSTRAINT "climate_action_annual_reduction_positive" CHECK ("annual_reduction" > 0), CONSTRAINT "PK_a1166698775f498923e7305ff70" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a00a2ced9d887c17fc833614ee" ON "climate_action"  ("city_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "climate_action" ADD CONSTRAINT "FK_a00a2ced9d887c17fc833614eef" FOREIGN KEY ("city_id") REFERENCES "city"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "climate_action" DROP CONSTRAINT "FK_a00a2ced9d887c17fc833614eef"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a00a2ced9d887c17fc833614ee"`,
    );
    await queryRunner.query(`DROP TABLE "climate_action"`);
    await queryRunner.query(`DROP TYPE "public"."action_status"`);
    await queryRunner.query(`DROP TYPE "public"."sector"`);
    await queryRunner.query(`DROP TABLE "city"`);
    await queryRunner.query(`DROP TABLE "admin_user"`);
  }
}
