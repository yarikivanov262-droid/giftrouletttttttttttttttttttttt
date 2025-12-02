import { User, Case, Prize, Currency, Task, PromoCode, Withdrawal, RatingEntry, AdminStats } from './types';
declare class DataStore {
    users: Map<number, User>;
    cases: Map<string, Case>;
    prizes: Map<string, Prize>;
    currencies: Map<string, Currency>;
    tasks: Map<string, Task>;
    promoCodes: Map<string, PromoCode>;
    withdrawals: Map<string, Withdrawal>;
    caseOpenings: Array<{
        userId: number;
        caseId: string;
        timestamp: number;
    }>;
    topUps: Array<{
        userId: number;
        amount: number;
        timestamp: number;
    }>;
    init(): void;
    getUser(userId: number): User | undefined;
    createUser(userId: number, username: string, firstName: string, lastName?: string, avatar?: string): User;
    updateUser(userId: number, updates: Partial<User>): void;
    getCase(caseId: string): Case | undefined;
    getAllCases(): Case[];
    getCasesByRarity(rarity: string): Case[];
    addCase(caseItem: Case): void;
    updateCase(caseId: string, updates: Partial<Case>): void;
    getPrize(prizeId: string): Prize | undefined;
    getAllPrizes(): Prize[];
    addPrize(prize: Prize): void;
    getCurrency(currencyId: string): Currency | undefined;
    getAllCurrencies(): Currency[];
    addCurrency(currency: Currency): void;
    getTask(taskId: string): Task | undefined;
    getAllTasks(): Task[];
    addTask(task: Task): void;
    updateTask(taskId: string, updates: Partial<Task>): void;
    getPromoCode(code: string): PromoCode | undefined;
    getAllPromoCodes(): PromoCode[];
    addPromoCode(promoCode: PromoCode): void;
    usePromoCode(code: string, userId: number): boolean;
    getAllWithdrawals(): Withdrawal[];
    getPendingWithdrawals(): Withdrawal[];
    addWithdrawal(withdrawal: Withdrawal): void;
    completeWithdrawal(withdrawalId: string): void;
    getAdminStats(): AdminStats;
    getRating(period: 'week' | 'all'): RatingEntry[];
    saveToStorage(): void;
    loadFromStorage(): void;
}
export declare const dataStore: DataStore;
export {};
//# sourceMappingURL=data.d.ts.map