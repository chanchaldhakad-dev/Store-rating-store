import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";

// Database File Path
const DB_DIR = path.join(process.cwd(), "backend", "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// Core Type Definitions
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  address: string;
  role: "admin" | "user" | "store_owner";
  createdAt: string;
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string | null; // Associated store owner user ID
  createdAt: string;
}

export interface Rating {
  id: string;
  userId: string;
  storeId: string;
  rating: number; // 1 to 5
  createdAt: string;
}

export interface Schema {
  users: User[];
  stores: Store[];
  ratings: Rating[];
}

// Relational database driver simulation with transaction logging
class SqlEngine {
  private schema: Schema | null = null;
  private isLoaded = false;

  private logSql(query: string, params: any[] = []) {
    console.log(`\x1b[36m[MySQL Simulated Engine]\x1b[0m \x1b[33m${query}\x1b[0m`);
    if (params.length > 0) {
      console.log(`\x1b[90m  ↳ Parameters: ${JSON.stringify(params)}\x1b[90m`);
    }
  }

  async load(): Promise<Schema> {
    if (this.isLoaded && this.schema) {
      return this.schema;
    }

    try {
      await fs.mkdir(DB_DIR, { recursive: true });
      const content = await fs.readFile(DB_FILE, "utf-8");
      this.schema = JSON.parse(content);
      this.isLoaded = true;
      return this.schema!;
    } catch (error) {
      // Create seed data if database file does not exist
      return await this.seed();
    }
  }

  async save(schema: Schema): Promise<void> {
    this.schema = schema;
    await fs.mkdir(DB_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(schema, null, 2), "utf-8");
  }

  private async seed(): Promise<Schema> {
    console.log("\x1b[35m[MySQL Simulated Engine] Running Database Migrations & Seeding Initial Data...\x1b[0m");

    // Standard Passwords (validating 8-16 characters, uppercase, special character)
    const rawPassword = "Password123!";
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(rawPassword, salt);

    const initialUsers: User[] = [
      {
        id: "usr_admin_1",
        name: "System Administrator Account", // 30 characters (20 to 60 validation)
        email: "admin@store-rating.com",
        passwordHash,
        address: "Global System Admin Headquarters, Suite 100, California",
        role: "admin",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr_owner_1",
        name: "Alexander John Storeowner", // 25 characters (20 to 60 validation)
        email: "owner1@store-rating.com",
        passwordHash,
        address: "123 Store Owner Lane, Market District, San Francisco",
        role: "store_owner",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr_owner_2",
        name: "Christopher Michael Owner", // 25 characters (20 to 60 validation)
        email: "owner2@store-rating.com",
        passwordHash,
        address: "456 Store Owner Blvd, Shopping District, Los Angeles",
        role: "store_owner",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr_user_1",
        name: "Jonathan David NormalUser", // 25 characters (20 to 60 validation)
        email: "user1@store-rating.com",
        passwordHash,
        address: "789 Regular Customer Road, Resident Zone, San Diego",
        role: "user",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr_user_2",
        name: "Elizabeth Susan NormalUser", // 26 characters (20 to 60 validation)
        email: "user2@store-rating.com",
        passwordHash,
        address: "101 Shoppers Avenue, Commercial Area, Seattle",
        role: "user",
        createdAt: new Date().toISOString(),
      }
    ];

    const initialStores: Store[] = [
      {
        id: "str_store_1",
        name: "Premium Electronics Emporium",
        email: "electronics@emporium.com",
        address: "Building B, Tech Plaza, Downtown Area, San Francisco",
        ownerId: "usr_owner_1",
        createdAt: new Date().toISOString(),
      },
      {
        id: "str_store_2",
        name: "Organic Fresh Groceries",
        email: "contact@organicfresh.com",
        address: "Green Market Square, Eco Valley, Los Angeles",
        ownerId: "usr_owner_2",
        createdAt: new Date().toISOString(),
      },
      {
        id: "str_store_3",
        name: "Elite Fashion Boutique",
        email: "fashion@eliteboutique.com",
        address: "Luxury Retail Avenue, Fashion District, New York",
        ownerId: "usr_owner_1",
        createdAt: new Date().toISOString(),
      }
    ];

    const initialRatings: Rating[] = [
      {
        id: "rat_1",
        userId: "usr_user_1",
        storeId: "str_store_1",
        rating: 5,
        createdAt: new Date().toISOString(),
      },
      {
        id: "rat_2",
        userId: "usr_user_2",
        storeId: "str_store_1",
        rating: 4,
        createdAt: new Date().toISOString(),
      },
      {
        id: "rat_3",
        userId: "usr_user_1",
        storeId: "str_store_2",
        rating: 4,
        createdAt: new Date().toISOString(),
      }
    ];

    const seededSchema: Schema = {
      users: initialUsers,
      stores: initialStores,
      ratings: initialRatings,
    };

    await this.save(seededSchema);
    this.isLoaded = true;

    this.logSql("CREATE TABLE users (id VARCHAR(50) PRIMARY KEY, name VARCHAR(60), email VARCHAR(255) UNIQUE, passwordHash VARCHAR(255), address VARCHAR(400), role VARCHAR(20))");
    this.logSql("CREATE TABLE stores (id VARCHAR(50) PRIMARY KEY, name VARCHAR(255), email VARCHAR(255) UNIQUE, address VARCHAR(400), ownerId VARCHAR(50), FOREIGN KEY (ownerId) REFERENCES users(id))");
    this.logSql("CREATE TABLE ratings (id VARCHAR(50) PRIMARY KEY, userId VARCHAR(50), storeId VARCHAR(50), rating INT, UNIQUE(userId, storeId), FOREIGN KEY (userId) REFERENCES users(id), FOREIGN KEY (storeId) REFERENCES stores(id))");

    return seededSchema;
  }

  // --- USERS OPERATIONS ---
  async findUserByEmail(email: string): Promise<User | null> {
    const db = await this.load();
    this.logSql("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  }

  async findUserById(id: string): Promise<User | null> {
    const db = await this.load();
    this.logSql("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
    const user = db.users.find((u) => u.id === id);
    return user || null;
  }

  async getUsers(): Promise<User[]> {
    const db = await this.load();
    this.logSql("SELECT * FROM users");
    return db.users;
  }

  async createUser(user: Omit<User, "id" | "createdAt">): Promise<User> {
    const db = await this.load();
    const existing = db.users.find((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (existing) {
      throw new Error(`Duplicate entry '${user.email}' for key 'users.email'`);
    }

    const newUser: User = {
      ...user,
      id: `usr_${Math.random().toString(36).substring(2, 11)}`,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    await this.save(db);

    this.logSql("INSERT INTO users (id, name, email, passwordHash, address, role, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)", [
      newUser.id,
      newUser.name,
      newUser.email,
      "HASHED_PW_REDACTED",
      newUser.address,
      newUser.role,
      newUser.createdAt,
    ]);

    return newUser;
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<boolean> {
    const db = await this.load();
    const userIndex = db.users.findIndex((u) => u.id === userId);
    if (userIndex === -1) return false;

    db.users[userIndex].passwordHash = passwordHash;
    await this.save(db);

    this.logSql("UPDATE users SET passwordHash = ? WHERE id = ?", ["HASHED_PW_REDACTED", userId]);
    return true;
  }

  // --- STORES OPERATIONS ---
  async getStores(): Promise<Store[]> {
    const db = await this.load();
    this.logSql("SELECT * FROM stores");
    return db.stores;
  }

  async findStoreById(id: string): Promise<Store | null> {
    const db = await this.load();
    this.logSql("SELECT * FROM stores WHERE id = ? LIMIT 1", [id]);
    const store = db.stores.find((s) => s.id === id);
    return store || null;
  }

  async findStoreByOwnerId(ownerId: string): Promise<Store | null> {
    const db = await this.load();
    this.logSql("SELECT * FROM stores WHERE ownerId = ? LIMIT 1", [ownerId]);
    const store = db.stores.find((s) => s.ownerId === ownerId);
    return store || null;
  }

  async createStore(store: Omit<Store, "id" | "createdAt">): Promise<Store> {
    const db = await this.load();
    const existing = db.stores.find((s) => s.email.toLowerCase() === store.email.toLowerCase());
    if (existing) {
      throw new Error(`Duplicate entry '${store.email}' for key 'stores.email'`);
    }

    const newStore: Store = {
      ...store,
      id: `str_${Math.random().toString(36).substring(2, 11)}`,
      createdAt: new Date().toISOString(),
    };

    db.stores.push(newStore);
    await this.save(db);

    this.logSql("INSERT INTO stores (id, name, email, address, ownerId, createdAt) VALUES (?, ?, ?, ?, ?, ?)", [
      newStore.id,
      newStore.name,
      newStore.email,
      newStore.address,
      newStore.ownerId,
      newStore.createdAt,
    ]);

    return newStore;
  }

  // --- RATINGS OPERATIONS ---
  async getRatings(): Promise<Rating[]> {
    const db = await this.load();
    this.logSql("SELECT * FROM ratings");
    return db.ratings;
  }

  async getRatingsForStore(storeId: string): Promise<Rating[]> {
    const db = await this.load();
    this.logSql("SELECT * FROM ratings WHERE storeId = ?", [storeId]);
    return db.ratings.filter((r) => r.storeId === storeId);
  }

  async findRating(userId: string, storeId: string): Promise<Rating | null> {
    const db = await this.load();
    this.logSql("SELECT * FROM ratings WHERE userId = ? AND storeId = ? LIMIT 1", [userId, storeId]);
    const rating = db.ratings.find((r) => r.userId === userId && r.storeId === storeId);
    return rating || null;
  }

  async submitOrUpdateRating(userId: string, storeId: string, ratingValue: number): Promise<Rating> {
    const db = await this.load();

    // Verify foreign key constraints
    const userExists = db.users.some((u) => u.id === userId);
    const storeExists = db.stores.some((s) => s.id === storeId);

    if (!userExists || !storeExists) {
      throw new Error("Foreign Key Constraint Failure: Invalid User ID or Store ID.");
    }

    const existingIndex = db.ratings.findIndex((r) => r.userId === userId && r.storeId === storeId);

    if (existingIndex !== -1) {
      // UPDATE
      db.ratings[existingIndex].rating = ratingValue;
      db.ratings[existingIndex].createdAt = new Date().toISOString();
      const updatedRating = db.ratings[existingIndex];
      await this.save(db);

      this.logSql("UPDATE ratings SET rating = ? WHERE userId = ? AND storeId = ?", [ratingValue, userId, storeId]);
      return updatedRating;
    } else {
      // INSERT
      const newRating: Rating = {
        id: `rat_${Math.random().toString(36).substring(2, 11)}`,
        userId,
        storeId,
        rating: ratingValue,
        createdAt: new Date().toISOString(),
      };

      db.ratings.push(newRating);
      await this.save(db);

      this.logSql("INSERT INTO ratings (id, userId, storeId, rating, createdAt) VALUES (?, ?, ?, ?, ?)", [
        newRating.id,
        newRating.userId,
        newRating.storeId,
        newRating.rating,
        newRating.createdAt,
      ]);

      return newRating;
    }
  }
}

export const db = new SqlEngine();
