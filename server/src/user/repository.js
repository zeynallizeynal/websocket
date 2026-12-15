import { db } from "../db.js";

export const UserRepository = {
  async findAll() {
    var res = await db.query("SELECT * FROM users");
    return {
      rows: res.rows,
      rowCount: res.rowCount,
    };
  },
};
