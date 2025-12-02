// API Client for PHP Backend
const API_BASE = '/api';

async function apiRequest(endpoint: string, method: string = 'GET', data?: any): Promise<any> {
    const options: RequestInit = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_BASE}/${endpoint}`, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || 'API request failed');
    }

    return result;
}

export const api = {
    // User
    getUser: (userId: number) => apiRequest('get_user.php', 'POST', { user_id: userId }),
    createUser: (userData: any) => apiRequest('create_user.php', 'POST', userData),

    // Cases
    getCases: (rarity: string = 'all') => apiRequest(`get_cases.php?rarity=${rarity}`),
    openCase: (userId: number, caseId: string, openCount: number = 1) =>
        apiRequest('open_case.php', 'POST', { user_id: userId, case_id: caseId, open_count: openCount }),

    // Prizes
    getPrizes: () => apiRequest('get_prizes.php'),

    // Inventory & Withdrawals
    withdraw: (userId: number, inventoryId: string) =>
        apiRequest('withdraw.php', 'POST', { user_id: userId, inventory_id: inventoryId }),

    // Promo codes
    usePromo: (userId: number, code: string) =>
        apiRequest('use_promo.php', 'POST', { user_id: userId, code }),

    // Tasks
    getTasks: (userId: number) => apiRequest('get_tasks.php', 'POST', { user_id: userId }),
    completeTask: (userId: number, taskId: string) =>
        apiRequest('complete_task.php', 'POST', { user_id: userId, task_id: taskId }),

    // Rating
    getRating: (period: 'week' | 'all' = 'all') => apiRequest(`get_rating.php?period=${period}`),

    // Admin
    adminLogin: (username: string, password: string) =>
        apiRequest('admin_login.php', 'POST', { username, password }),
    adminStats: () => apiRequest('admin_stats.php'),
    adminAddPrize: (prizeData: any) => apiRequest('admin_add_prize.php', 'POST', prizeData),
    adminAddCase: (caseData: any) => apiRequest('admin_add_case.php', 'POST', caseData),
    adminAddPromo: (promoData: any) => apiRequest('admin_add_promo.php', 'POST', promoData),
    adminAddTask: (taskData: any) => apiRequest('admin_add_task.php', 'POST', taskData),
    adminAddPrizeToCase: (data: any) => apiRequest('admin_add_prize_to_case.php', 'POST', data),
    adminGetWithdrawals: (status: string = 'pending') =>
        apiRequest(`admin_get_withdrawals.php?status=${status}`),
    adminCompleteWithdrawal: (withdrawalId: string) =>
        apiRequest('admin_complete_withdrawal.php', 'POST', { withdrawal_id: withdrawalId }),
};

