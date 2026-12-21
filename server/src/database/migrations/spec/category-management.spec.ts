// types
import type { mongo } from "mongoose";
// others
import {
  down,
  up
} from "@/database/migrations/20261004220757-category-management";

/**
 * A stand-in for the native driver's Db, holding only what the migration
 * calls. A collection that does not exist answers listIndexes the way
 * MongoDB does, with NamespaceNotFound.
 */
const fakeDb = (existing: Record<string, string[]>) => {
  const collections = new Map<string, ReturnType<typeof fakeCollection>>();

  function fakeCollection(name: string) {
    const exists = () => name in existing;
    return {
      collectionName: name,
      find: jest.fn(() => ({ toArray: jest.fn(async () => []) })),
      countDocuments: jest.fn(async () => 0),
      updateOne: jest.fn(async () => ({})),
      updateMany: jest.fn(async () => ({})),
      indexExists: jest.fn(async (index: string) => {
        if (!exists()) {
          throw Object.assign(new Error(`ns does not exist: db.${name}`), {
            code: 26,
            codeName: "NamespaceNotFound"
          });
        }
        return existing[name].includes(index);
      }),
      dropIndex: jest.fn(async () => ({})),
      createIndex: jest.fn(async () => "")
    };
  }

  const db = {
    collection: jest.fn((name: string) => {
      if (!collections.has(name)) collections.set(name, fakeCollection(name));
      return collections.get(name)!;
    }),
    listCollections: jest.fn((filter: { name: string }) => ({
      hasNext: jest.fn(async () => filter.name in existing)
    }))
  };

  return {
    db: db as unknown as mongo.Db,
    of: (name: string) => db.collection(name)
  };
};

describe("category-management migration", () => {
  describe("on an empty database", () => {
    it("runs up without dropping anything and creates the new indexes", async () => {
      const { db, of } = fakeDb({});

      await expect(up(db)).resolves.toBeUndefined();

      expect(of("web_app_categories").dropIndex).not.toHaveBeenCalled();
      expect(of("web_apps").dropIndex).not.toHaveBeenCalled();
      expect(of("web_app_categories").createIndex.mock.calls).toEqual([
        [{ slug: 1 }, { unique: true }],
        [
          { "name.en": 1 },
          { unique: true, collation: { locale: "en", strength: 2 } }
        ],
        [{ sortOrder: 1, _id: 1 }]
      ]);
      expect(of("web_apps").createIndex.mock.calls).toEqual([
        [{ categoryIds: 1, sortOrder: 1 }]
      ]);
    });

    it("runs down without throwing", async () => {
      const { db } = fakeDb({});

      await expect(down(db)).resolves.toBeUndefined();
    });
  });

  describe("on a database still in the old shape", () => {
    it("drops the old indexes before creating the new ones", async () => {
      const { db, of } = fakeDb({
        web_app_categories: ["_id_", "name_1", "sortOrder_1_name_1"],
        web_apps: ["_id_", "categoryId_1_sortOrder_1"]
      });

      await up(db);

      expect(of("web_app_categories").dropIndex.mock.calls).toEqual([
        ["name_1"],
        ["sortOrder_1_name_1"]
      ]);
      expect(of("web_apps").dropIndex.mock.calls).toEqual([
        ["categoryId_1_sortOrder_1"]
      ]);
    });

    it("leaves alone an old index that is already gone", async () => {
      const { db, of } = fakeDb({
        web_app_categories: ["_id_", "name_1"],
        web_apps: ["_id_"]
      });

      await up(db);

      expect(of("web_app_categories").dropIndex.mock.calls).toEqual([
        ["name_1"]
      ]);
      expect(of("web_apps").dropIndex).not.toHaveBeenCalled();
    });
  });

  describe("down on a migrated database", () => {
    it("drops the new indexes before restoring the old shape", async () => {
      const { db, of } = fakeDb({
        web_app_categories: [
          "_id_",
          "slug_1",
          "name.en_1",
          "sortOrder_1__id_1"
        ],
        web_apps: ["_id_", "categoryIds_1_sortOrder_1"]
      });

      await down(db);

      expect(of("web_app_categories").dropIndex.mock.calls).toEqual([
        ["name.en_1"],
        ["slug_1"],
        ["sortOrder_1__id_1"]
      ]);
      expect(of("web_apps").dropIndex.mock.calls).toEqual([
        ["categoryIds_1_sortOrder_1"]
      ]);
    });
  });
});
