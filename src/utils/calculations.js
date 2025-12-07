// 计算年化利率(APR)
export const calculateAPR = (principal, monthlyPayment, periods) => {
  // 转换为数字类型
  const p = parseFloat(principal);
  const m = parseFloat(monthlyPayment);
  const n = parseInt(periods);
  
  // 边界情况检查
  if (p <= 0 || m <= 0 || n <= 0) {
    return 0;
  }
  
  // 使用牛顿-拉夫逊方法计算月利率
  let rate = 0.1; // 初始猜测值 10%
  let maxIterations = 100;
  let tolerance = 0.0001;
  
  for (let i = 0; i < maxIterations; i++) {
    // 计算函数值 f(rate) = p - m * (1 - (1+rate)^-n) / rate
    let f = p - m * (1 - Math.pow(1 + rate, -n)) / rate;
    
    // 计算导数 f'(rate)
    let df = m * (1 - Math.pow(1 + rate, -n)) / (rate * rate) - 
             m * n * Math.pow(1 + rate, -n - 1) / rate;
    
    // 更新利率
    let newRate = rate - f / df;
    
    // 检查收敛
    if (Math.abs(newRate - rate) < tolerance) {
      break;
    }
    
    rate = newRate;
  }
  
  // 转换为年化利率(百分比)
  const apr = rate * 12 * 100;
  
  // 确保返回合理的值
  return isNaN(apr) || apr < 0 ? 0 : Math.round(apr * 100) / 100;
};

// 评估贷款风险
export const assessRisk = (apr) => {
  // 根据中国法律规定，民间借贷利率不得超过LPR的4倍
  // 目前一年期LPR约为3.65%，所以4倍约为14.6%
  // 我们设置几个风险等级
  
  if (apr > 24) {
    return {
      level: 'high',
      color: '#ff4d4f',
      text: '高风险',
      description: '此贷款利率远超法律保护范围，存在极高的法律风险',
      legalBasis: '根据《最高人民法院关于审理民间借贷案件适用法律若干问题的规定》，借贷利率超过合同成立时一年期LPR四倍的部分，法律不予保护。'
    };
  } else if (apr > 14.6) {
    return {
      level: 'medium',
      color: '#faad14',
      text: '中等风险',
      description: '此贷款利率超过司法保护上限，部分利息可能不受法律保护',
      legalBasis: '根据《最高人民法院关于审理民间借贷案件适用法律若干问题的规定》，借贷利率超过合同成立时一年期LPR四倍的部分，法律不予保护。'
    };
  } else if (apr > 10) {
    return {
      level: 'low-medium',
      color: '#1890ff',
      text: '中低风险',
      description: '此贷款利率在法律保护范围内，但仍相对较高',
      legalBasis: '此利率在法律保护范围内，但建议比较其他贷款选项。'
    };
  } else {
    return {
      level: 'low',
      color: '#52c41a',
      text: '低风险',
      description: '此贷款利率在合理范围内',
      legalBasis: '此利率在法律保护范围内，风险较低。'
    };
  }
};

// 计算总还款额
export const calculateTotalPayment = (monthlyPayment, periods) => {
  const m = parseFloat(monthlyPayment);
  const n = parseInt(periods);
  
  if (m <= 0 || n <= 0) {
    return 0;
  }
  
  return m * n;
};

// 计算总利息
export const calculateTotalInterest = (principal, monthlyPayment, periods) => {
  const totalPayment = calculateTotalPayment(monthlyPayment, periods);
  const p = parseFloat(principal);
  
  if (totalPayment <= 0 || p <= 0) {
    return 0;
  }
  
  return totalPayment - p;
};