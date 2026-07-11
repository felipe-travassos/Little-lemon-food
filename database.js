import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("little_lemon.db");

export async function createTable() {
  await db.execAsync(
    "create table if not exists menuitems (id integer primary key not null, name text, price text, description text, image text, category text);"
  );
}

export async function getMenuItems() {
  return db.getAllAsync("select * from menuitems");
}

export async function saveMenuItems(menuItems) {
  if (!menuItems.length) {
    return;
  }

  await db.withExclusiveTransactionAsync(async (txn) => {
    for (const item of menuItems) {
      await txn.runAsync(
        "insert into menuitems (id, name, price, description, image, category) values (?, ?, ?, ?, ?, ?)",
        item.id,
        item.name,
        item.price,
        item.description,
        item.image,
        item.category
      );
    }
  });
}

export async function filterByQueryAndCategories(query, activeCategories) {
  if (!activeCategories.length) {
    return [];
  }

  const placeholders = activeCategories.map(() => "?").join(", ");

  return db.getAllAsync(
    `select * from menuitems where name like ? and category in (${placeholders})`,
    `%${query}%`,
    ...activeCategories
  );
}
