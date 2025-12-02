export declare const api: {
    getUser: (userId: number) => Promise<any>;
    createUser: (userData: any) => Promise<any>;
    getCases: (rarity?: string) => Promise<any>;
    openCase: (userId: number, caseId: string, openCount?: number) => Promise<any>;
    getPrizes: () => Promise<any>;
    withdraw: (userId: number, inventoryId: string) => Promise<any>;
    usePromo: (userId: number, code: string) => Promise<any>;
    getTasks: (userId: number) => Promise<any>;
    completeTask: (userId: number, taskId: string) => Promise<any>;
    getRating: (period?: "week" | "all") => Promise<any>;
    adminLogin: (username: string, password: string) => Promise<any>;
    adminStats: () => Promise<any>;
    adminAddPrize: (prizeData: any) => Promise<any>;
    adminAddCase: (caseData: any) => Promise<any>;
    adminAddPromo: (promoData: any) => Promise<any>;
    adminAddTask: (taskData: any) => Promise<any>;
    adminAddPrizeToCase: (data: any) => Promise<any>;
    adminGetWithdrawals: (status?: string) => Promise<any>;
    adminCompleteWithdrawal: (withdrawalId: string) => Promise<any>;
};
//# sourceMappingURL=api.d.ts.map