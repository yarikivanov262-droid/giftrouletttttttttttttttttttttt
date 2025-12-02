// API Client for PHP Backend
const API_BASE = '/api';
async function apiRequest(endpoint, method = 'GET', data) {
    const options = {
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
    getUser: (userId) => apiRequest('get_user.php', 'POST', { user_id: userId }),
    createUser: (userData) => apiRequest('create_user.php', 'POST', userData),
    // Cases
    getCases: (rarity = 'all') => apiRequest(`get_cases.php?rarity=${rarity}`),
    openCase: (userId, caseId, openCount = 1) => apiRequest('open_case.php', 'POST', { user_id: userId, case_id: caseId, open_count: openCount }),
    // Prizes
    getPrizes: () => apiRequest('get_prizes.php'),
    // Inventory & Withdrawals
    withdraw: (userId, inventoryId) => apiRequest('withdraw.php', 'POST', { user_id: userId, inventory_id: inventoryId }),
    // Promo codes
    usePromo: (userId, code) => apiRequest('use_promo.php', 'POST', { user_id: userId, code }),
    // Tasks
    getTasks: (userId) => apiRequest('get_tasks.php', 'POST', { user_id: userId }),
    completeTask: (userId, taskId) => apiRequest('complete_task.php', 'POST', { user_id: userId, task_id: taskId }),
    // Rating
    getRating: (period = 'all') => apiRequest(`get_rating.php?period=${period}`),
    // Admin
    adminLogin: (username, password) => apiRequest('admin_login.php', 'POST', { username, password }),
    adminStats: () => apiRequest('admin_stats.php'),
    adminAddPrize: (prizeData) => apiRequest('admin_add_prize.php', 'POST', prizeData),
    adminAddCase: (caseData) => apiRequest('admin_add_case.php', 'POST', caseData),
    adminAddPromo: (promoData) => apiRequest('admin_add_promo.php', 'POST', promoData),
    adminAddTask: (taskData) => apiRequest('admin_add_task.php', 'POST', taskData),
    adminAddPrizeToCase: (data) => apiRequest('admin_add_prize_to_case.php', 'POST', data),
    adminGetWithdrawals: (status = 'pending') => apiRequest(`admin_get_withdrawals.php?status=${status}`),
    adminCompleteWithdrawal: (withdrawalId) => apiRequest('admin_complete_withdrawal.php', 'POST', { withdrawal_id: withdrawalId }),
};
//# sourceMappingURL=api.js.map