import { MigrationInterface, QueryRunner } from 'typeorm';

export class CityMap1797189511454 implements MigrationInterface {
  name = 'CityMap1797189511454';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "city_map" ("city_id" uuid NOT NULL, "image" bytea NOT NULL, CONSTRAINT "PK_25a0d8313bd95cc5b6591a5c157" PRIMARY KEY ("city_id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "city" ADD "map_version" character varying(12)`,
    );
    await queryRunner.query(
      `ALTER TABLE "city_map" ADD CONSTRAINT "FK_25a0d8313bd95cc5b6591a5c157" FOREIGN KEY ("city_id") REFERENCES "city"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "city_map" DROP CONSTRAINT "FK_25a0d8313bd95cc5b6591a5c157"`,
    );
    await queryRunner.query(`ALTER TABLE "city" DROP COLUMN "map_version"`);
    await queryRunner.query(`DROP TABLE "city_map"`);
  }
}
