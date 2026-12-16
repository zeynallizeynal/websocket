import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameUserIdSessions1797450202375 implements MigrationInterface {
    name = 'RenameUserIdSessions1797450202375';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "sessions" DROP CONSTRAINT "FK_57de40bc620f456c7311aa3a1e6"`,
        );
        await queryRunner.query(
            `ALTER TABLE "sessions" RENAME COLUMN "userId" TO "user_id"`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" ADD "password" character varying NOT NULL`,
        );
        await queryRunner.query(
            `ALTER TABLE "sessions" ADD CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "sessions" DROP CONSTRAINT "FK_085d540d9f418cfbdc7bd55bb19"`,
        );
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password"`);
        await queryRunner.query(
            `ALTER TABLE "sessions" RENAME COLUMN "user_id" TO "userId"`,
        );
        await queryRunner.query(
            `ALTER TABLE "sessions" ADD CONSTRAINT "FK_57de40bc620f456c7311aa3a1e6" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
        );
    }
}
