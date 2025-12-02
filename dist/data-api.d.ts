import { User, Case, Prize, Task, PromoCode, RatingEntry, AdminStats } from './types';
declare class DataStoreAPI {
    private currentUser;
    init(): Promise<void>;
    getUser(userId: number): Promise<User | null>;
    createUser(userId: number, username: string, firstName: string, lastName?: string, avatar?: string): Promise<User>;
    updateUser(userId: number, updates: Partial<User>): void;
    getAllCases(): Promise<Case[]>;
    getCasesByRarity(rarity: string): Promise<Case[]>;
    getCase(caseId: string): Case | undefined;
    openCase(userId: number, caseId: string, openCount?: number): Promise<any>;
    getAllPrizes(): Promise<Prize[]>;
    getPrize(prizeId: string): Prize | undefined;
    getAllTasks(userId: number): Promise<Task[]>;
    completeTask(userId: number, taskId: string): Promise<void>;
    usePromoCode(userId: number, code: string): Promise<boolean>;
    withdrawItem(userId: number, inventoryId: string): Promise<void>;
    getRating(period?: 'week' | 'all'): Promise<RatingEntry[]>;
    private mapCaseFromDB;
    private mapPrizeFromDB;
    private mapTaskFromDB;
    private mapRatingFromDB;
    getAdminStats(): Promise<AdminStats>;
    addPrize(prize: Prize): Promise<void>;
    addCase(caseItem: Case): Promise<void>;
    addPromoCode(promo: PromoCode): Promise<void>;
    addTask(task: Task): Promise<void>;
    updateCase(caseId: string, updates: Partial<Case>): Promise<void>;
    getAllPromoCodes(): PromoCode[];
    getCurrency(currencyId: string): any;
    getCurrentUser(): User | null;
    setCurrentUser(user: User | null): void;
}
export declare const dataStore: DataStoreAPI;
export {};
//# sourceMappingURL=data-api.d.ts.map