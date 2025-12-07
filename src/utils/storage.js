// 本地存储工具函数
const STORAGE_KEY = 'debt-tracker-data';
const REPAYMENT_PLANS_KEY = 'repayment-plans-data';
const BUDGET_DATA_KEY = 'budget-management-data';

// 加载贷款数据
export const loadDebts = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('加载数据失败:', error);
    return [];
  }
};

// 保存贷款数据
export const saveDebts = (debts) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(debts));
    return true;
  } catch (error) {
    console.error('保存数据失败:', error);
    return false;
  }
};

// 加载还款计划数据
export const loadRepaymentPlans = () => {
  try {
    const data = localStorage.getItem(REPAYMENT_PLANS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('加载还款计划数据失败:', error);
    return [];
  }
};

// 保存还款计划数据
export const saveRepaymentPlans = (plans) => {
  try {
    localStorage.setItem(REPAYMENT_PLANS_KEY, JSON.stringify(plans));
    return true;
  } catch (error) {
    console.error('保存还款计划数据失败:', error);
    return false;
  }
};

// 加载预算管理数据
export const loadBudgetData = () => {
  try {
    const data = localStorage.getItem(BUDGET_DATA_KEY);
    return data ? JSON.parse(data) : {
      monthlyIncome: 0,
      budgetItems: [],
      savingsGoal: 0,
      savingsTarget: 0
    };
  } catch (error) {
    console.error('加载预算管理数据失败:', error);
    return {
      monthlyIncome: 0,
      budgetItems: [],
      savingsGoal: 0,
      savingsTarget: 0
    };
  }
};

// 保存预算管理数据
export const saveBudgetData = (budgetData) => {
  try {
    localStorage.setItem(BUDGET_DATA_KEY, JSON.stringify(budgetData));
    return true;
  } catch (error) {
    console.error('保存预算管理数据失败:', error);
    return false;
  }
};

// 清除所有数据
export const clearAllData = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(REPAYMENT_PLANS_KEY);
    localStorage.removeItem(BUDGET_DATA_KEY);
    return true;
  } catch (error) {
    console.error('清除数据失败:', error);
    return false;
  }
};

// 导出数据为JSON
export const exportData = () => {
  try {
    const debts = loadDebts();
    const repaymentPlans = loadRepaymentPlans();
    const budgetData = loadBudgetData();
    const data = {
      debts,
      repaymentPlans,
      budgetData,
      exportDate: new Date().toISOString()
    };
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `financial-data-${new Date().toISOString().slice(0, 10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    return true;
  } catch (error) {
    console.error('导出数据失败:', error);
    return false;
  }
};