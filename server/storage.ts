import { type User, type InsertUser, type CarPost, type InsertCarPost } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Car post methods
  getCarPost(id: string): Promise<CarPost | undefined>;
  getCarPostsByUser(userId: string): Promise<CarPost[]>;
  getAllCarPosts(): Promise<CarPost[]>;
  getActiveCarPosts(): Promise<CarPost[]>;
  searchCarPosts(brand?: string, model?: string): Promise<CarPost[]>;
  createCarPost(userId: string, post: InsertCarPost): Promise<CarPost>;
  updateCarPostStatus(id: string, status: string): Promise<CarPost | undefined>;
  
  // Generate user ID
  generateUserId(): string;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private carPosts: Map<string, CarPost>;

  constructor() {
    this.users = new Map();
    this.carPosts = new Map();
    
    // Create a default user for demo
    const defaultUser: User = {
      id: "SD-12345",
      username: "demo_user",
      joinDate: new Date("2024-01-15"),
      postsCount: "3",
      soldCount: "1",
    };
    this.users.set(defaultUser.id, defaultUser);
    
    // Add some sample car posts
    this.addSamplePosts();
  }

  private addSamplePosts() {
    const samplePosts: CarPost[] = [
      {
        id: randomUUID(),
        userId: "SD-12345",
        carType: "sedan",
        carBrand: "toyota",
        carModel: "كامري",
        year: "2023",
        currency: "usd",
        priceRange: "$25,000-$35,000",
        images: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=300"],
        status: "active",
        createdAt: new Date("2024-01-20"),
        soldAt: null,
        commissionAmount: "1250",
      },
      {
        id: randomUUID(),
        userId: "SD-12345",
        carType: "suv",
        carBrand: "nissan",
        carModel: "باترول",
        year: "2022",
        currency: "usd",
        priceRange: "$35,000-$50,000",
        images: ["https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=300"],
        status: "active",
        createdAt: new Date("2024-01-22"),
        soldAt: null,
        commissionAmount: "2250",
      },
      {
        id: randomUUID(),
        userId: "SD-12345",
        carType: "hatchback",
        carBrand: "honda",
        carModel: "سيفيك",
        year: "2021",
        currency: "usd",
        priceRange: "$15,000-$25,000",
        images: ["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=300"],
        status: "sold",
        createdAt: new Date("2024-01-15"),
        soldAt: new Date("2024-01-18"),
        commissionAmount: "900",
      },
      {
        id: randomUUID(),
        userId: "SD-12345",
        carType: "truck",
        carBrand: "ford",
        carModel: "رينجر",
        year: "2023",
        currency: "usd",
        priceRange: "$25,000-$35,000",
        images: ["https://images.unsplash.com/photo-1544636331-e26879cd4d9b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=300"],
        status: "active",
        createdAt: new Date("2024-01-25"),
        soldAt: null,
        commissionAmount: "1600",
      },
      {
        id: randomUUID(),
        userId: "SD-12345",
        carType: "coupe",
        carBrand: "bmw",
        carModel: "M4",
        year: "2024",
        currency: "usd",
        priceRange: "$75,000-$100,000",
        images: ["https://images.unsplash.com/photo-1503376780353-7e6692767b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&h=300"],
        status: "pending_payment",
        createdAt: new Date("2024-01-26"),
        soldAt: null,
        commissionAmount: "3750",
      },
      {
        id: randomUUID(),
        userId: "SD-12345",
        carType: "wagon",
        carBrand: "chevrolet",
        carModel: "تاهو",
        year: "2022",
        currency: "usd",
        priceRange: "$50,000-$75,000",
        images: ["https://pixabay.com/get/gd74c91c0c3f01dce905df74928732d3cc9312c5d2d4aceb9a57dc2e2e394f2c7b4173af8c9822770c8924fd249cac87f9dfe2aa79d179ac187fcc4457f98a789_1280.jpg"],
        status: "active",
        createdAt: new Date("2024-01-23"),
        soldAt: null,
        commissionAmount: "2750",
      },
    ];

    samplePosts.forEach(post => {
      this.carPosts.set(post.id, post);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.generateUserId();
    const user: User = { 
      ...insertUser, 
      id,
      joinDate: new Date(),
      postsCount: "0",
      soldCount: "0",
    };
    this.users.set(id, user);
    return user;
  }

  async getCarPost(id: string): Promise<CarPost | undefined> {
    return this.carPosts.get(id);
  }

  async getCarPostsByUser(userId: string): Promise<CarPost[]> {
    return Array.from(this.carPosts.values())
      .filter(post => post.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getAllCarPosts(): Promise<CarPost[]> {
    return Array.from(this.carPosts.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getActiveCarPosts(): Promise<CarPost[]> {
    return Array.from(this.carPosts.values())
      .filter(post => post.status === "active")
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async searchCarPosts(brand?: string, model?: string): Promise<CarPost[]> {
    return Array.from(this.carPosts.values())
      .filter(post => {
        if (post.status !== "active") return false;
        if (brand && post.carBrand !== brand) return false;
        if (model && post.carModel !== model) return false;
        return true;
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createCarPost(userId: string, insertPost: InsertCarPost): Promise<CarPost> {
    const id = randomUUID();
    
    // Calculate commission (5% of average price)
    let commissionAmount = "0";
    if (insertPost.priceRange) {
      const priceText = insertPost.priceRange;
      if (priceText.includes('$')) {
        const match = priceText.match(/\$(\d+(?:,\d+)*)/);
        if (match) {
          const price = parseInt(match[1].replace(/,/g, ''));
          commissionAmount = (price * 0.05).toString();
        }
      } else if (priceText.includes('SDG')) {
        const match = priceText.match(/(\d+)M/);
        if (match) {
          const price = parseInt(match[1]) * 1000000;
          commissionAmount = (price * 0.05).toString();
        }
      }
    }

    const post: CarPost = {
      ...insertPost,
      id,
      userId,
      status: "pending_payment",
      createdAt: new Date(),
      soldAt: null,
      commissionAmount,
    };
    
    this.carPosts.set(id, post);
    
    // Update user's post count
    const user = await this.getUser(userId);
    if (user) {
      user.postsCount = (parseInt(user.postsCount) + 1).toString();
      this.users.set(userId, user);
    }
    
    return post;
  }

  async updateCarPostStatus(id: string, status: string): Promise<CarPost | undefined> {
    const post = this.carPosts.get(id);
    if (!post) return undefined;
    
    post.status = status;
    if (status === "sold") {
      post.soldAt = new Date();
      
      // Update user's sold count
      const user = await this.getUser(post.userId);
      if (user) {
        user.soldCount = (parseInt(user.soldCount) + 1).toString();
        this.users.set(post.userId, user);
      }
    }
    
    this.carPosts.set(id, post);
    return post;
  }

  generateUserId(): string {
    const prefix = "SD-";
    const number = Math.floor(10000 + Math.random() * 90000);
    return `${prefix}${number}`;
  }
}

export const storage = new MemStorage();
