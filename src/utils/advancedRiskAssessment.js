// 高级风险评估算法
import { calculateAPR } from './calculations';

export const advancedRiskAssessment = (loanData) => {
  const risks = [];
  const riskScore = 0;
  let riskLevel = 'low';
  let riskColor = '#52c41a';
  
  // 1. 检查利率是否过高
  const apr = calculateAPR(loanData.amount, loanData.monthlyPayment, loanData.periods);
  if (apr > 24) {
    risks.push({
      type: 'high_interest',
      level: 'high',
      title: '利率过高',
      description: `年化利率${apr}%远超法律保护范围，属于典型高利贷`,
      legalBasis: '根据《最高人民法院关于审理民间借贷案件适用法律若干问题的规定》，借贷利率超过合同成立时一年期LPR四倍的部分，法律不予保护。',
      suggestion: '强烈建议不要申请此贷款，如已借款可向有关部门举报'
    });
  } else if (apr > 14.6) {
    risks.push({
      type: 'medium_interest',
      level: 'medium',
      title: '利率偏高',
      description: `年化利率${apr}%超过司法保护上限，部分利息可能不受法律保护`,
      legalBasis: '根据《最高人民法院关于审理民间借贷案件适用法律若干问题的规定》，借贷利率超过合同成立时一年期LPR四倍的部分，法律不予保护。',
      suggestion: '谨慎考虑，建议比较其他贷款选项'
    });
  }
  
  // 2. 检查是否存在砍头息（预扣利息）
  if (loanData.actualAmount && loanData.amount && parseFloat(loanData.actualAmount) < parseFloat(loanData.amount)) {
    const deductionRate = ((parseFloat(loanData.amount) - parseFloat(loanData.actualAmount)) / parseFloat(loanData.amount) * 100).toFixed(2);
    risks.push({
      type: 'deduction',
      level: 'high',
      title: '存在砍头息',
      description: `贷款机构预先扣除了${deductionRate}%的费用，实际到账金额低于合同金额`,
      legalBasis: '根据《民法典》第六百七十条，借款的利息不得预先在本金中扣除。利息预先在本金中扣除的，应当按照实际借款数额返还借款并计算利息。',
      suggestion: '这是违规行为，实际利率远高于宣传利率，建议拒绝此贷款'
    });
  }
  
  // 3. 检查是否存在不合理的费用
  if (loanData.serviceFee || loanData.managementFee || loanData.otherFees) {
    const totalFees = parseFloat(loanData.serviceFee || 0) + 
                     parseFloat(loanData.managementFee || 0) + 
                     parseFloat(loanData.otherFees || 0);
    
    if (totalFees > 0) {
      const feeRate = (totalFees / parseFloat(loanData.amount) * 100).toFixed(2);
      if (feeRate > 5) {
        risks.push({
          type: 'high_fees',
          level: 'medium',
          title: '费用过高',
          description: `各种费用总计${feeRate}%，变相提高了贷款成本`,
          legalBasis: '虽然收取服务费本身不违法，但过高的费用可能构成变相高利贷，监管部门对此有严格限制。',
          suggestion: '计算实际年化利率时需考虑这些费用，谨慎评估'
        });
      }
    }
  }
  
  // 4. 检查是否存在不合理的逾期罚息
  if (loanData.overdueRate) {
    if (parseFloat(loanData.overdueRate) > 0.05) { // 日利率超过0.05%（月息1.5分）
      risks.push({
        type: 'high_penalty',
        level: 'medium',
        title: '逾期罚息过高',
        description: `逾期日利率${loanData.overdueRate}%，折合年化${(parseFloat(loanData.overdueRate) * 365).toFixed(2)}%`,
        legalBasis: '根据《民法典》第六百七十六条，借款人未按照约定的期限返还借款的，应当按照约定或者国家有关规定支付逾期利息。但逾期利率不应过高。',
        suggestion: '逾期罚息过高，一旦逾期将面临巨大还款压力'
      });
    }
  }
  
  // 5. 检查是否存在不合理的提前还款违约金
  if (loanData.prepaymentPenalty) {
    if (parseFloat(loanData.prepaymentPenalty) > 0.03) { // 超过3%
      risks.push({
        type: 'high_prepayment_penalty',
        level: 'low',
        title: '提前还款违约金过高',
        description: `提前还款需支付${loanData.prepaymentPenalty}%的违约金`,
        legalBasis: '提前还款违约金本身合法，但过高的违约金可能被认定为不合理条款。',
        suggestion: '如果计划提前还款，需考虑此项成本'
      });
    }
  }
  
  // 6. 检查是否存在暴力催收条款
  if (loanData.collectionTerms && loanData.collectionTerms.includes('暴力') || 
      loanData.collectionTerms && loanData.collectionTerms.includes('威胁') ||
      loanData.collectionTerms && loanData.collectionTerms.includes('恐吓')) {
    risks.push({
      type: 'violent_collection',
      level: 'high',
      title: '存在暴力催收条款',
      description: '合同中包含可能涉及暴力催收的条款',
      legalBasis: '根据《刑法》第二百九十三条，寻衅滋事罪包括恐吓、拦截、辱骂、恐吓他人，情节严重的行为。暴力催收可能构成刑事犯罪。',
      suggestion: '这是严重违法行为，建议立即向有关部门举报'
    });
  }
  
  // 7. 检查是否涉及个人信息过度收集
  if (loanData.informationCollection && 
      (loanData.informationCollection.includes('通讯录') || 
       loanData.informationCollection.includes('通话记录') ||
       loanData.informationCollection.includes('相册'))) {
    risks.push({
      type: 'excessive_data',
      level: 'medium',
      title: '过度收集个人信息',
      description: '贷款机构要求获取与贷款无关的个人信息',
      legalBasis: '根据《个人信息保护法》，收集个人信息应当遵循合法、正当、必要原则，不得过度收集个人信息。',
      suggestion: '谨慎提供与贷款无关的个人信息，防止信息被滥用'
    });
  }
  
  // 8. 检查是否涉及不合理的担保要求
  if (loanData.guaranteeRequirements && 
      (loanData.guaranteeRequirements.includes('家人') || 
       loanData.guaranteeRequirements.includes('朋友'))) {
    risks.push({
      type: 'unreasonable_guarantee',
      level: 'medium',
      title: '不合理的担保要求',
      description: '贷款机构要求家人或朋友提供担保',
      legalBasis: '担保本身合法，但一些不良贷款机构通过这种方式扩大债务追索范围，增加借款人压力。',
      suggestion: '谨慎为他人提供担保，一旦借款人违约，担保人需承担还款责任'
    });
  }
  
  // 9. 检查贷款期限是否过短
  if (loanData.periods && parseInt(loanData.periods) < 6) {
    risks.push({
      type: 'short_term',
      level: 'medium',
      title: '贷款期限过短',
      description: `贷款期限仅${loanData.periods}个月，还款压力大`,
      legalBasis: '短期贷款本身合法，但一些不良贷款机构通过缩短期限变相提高利率，增加借款人还款压力。',
      suggestion: '确保每月还款额在可承受范围内，避免因期限过短导致还款困难'
    });
  }
  
  // 10. 检查是否涉及循环贷或以贷养贷
  if (loanData.rollingLoan || loanData.loanForLoan) {
    risks.push({
      type: 'rolling_loan',
      level: 'high',
      title: '涉及循环贷或以贷养贷',
      description: '贷款产品涉及循环贷或以贷养贷，容易陷入债务陷阱',
      legalBasis: '循环贷和以贷养贷本身不一定违法，但极易导致借款人陷入债务螺旋，是监管部门重点整治的对象。',
      suggestion: '避免此类产品，一旦陷入将难以自拔'
    });
  }
  
  // 计算总体风险等级
  const highRiskCount = risks.filter(r => r.level === 'high').length;
  const mediumRiskCount = risks.filter(r => r.level === 'medium').length;
  
  if (highRiskCount > 0) {
    riskLevel = 'high';
    riskColor = '#ff4d4f';
  } else if (mediumRiskCount > 2) {
    riskLevel = 'medium';
    riskColor = '#faad14';
  } else if (mediumRiskCount > 0) {
    riskLevel = 'low-medium';
    riskColor = '#1890ff';
  } else {
    riskLevel = 'low';
    riskColor = '#52c41a';
  }
  
  // 生成评估摘要
  let summary = '';
  if (riskLevel === 'high') {
    summary = '此贷款存在严重违规行为，强烈建议不要申请，如已借款可向有关部门举报。';
  } else if (riskLevel === 'medium') {
    summary = '此贷款存在多项风险，建议谨慎考虑，比较其他贷款选项后再做决定。';
  } else if (riskLevel === 'low-medium') {
    summary = '此贷款存在一定风险，建议仔细阅读合同条款，确保完全理解后再做决定。';
  } else {
    summary = '此贷款风险较低，但仍建议仔细阅读合同条款，了解所有费用和条件。';
  }
  
  return {
    apr,
    risks,
    riskLevel,
    riskColor,
    summary,
    riskScore: highRiskCount * 10 + mediumRiskCount * 5
  };
};

// 计算实际年化利率（考虑各种费用）
export const calculateRealAPR = (loanData) => {
  const principal = parseFloat(loanData.amount);
  const monthlyPayment = parseFloat(loanData.monthlyPayment);
  const periods = parseInt(loanData.periods);
  
  // 计算各种费用
  const serviceFee = parseFloat(loanData.serviceFee || 0);
  const managementFee = parseFloat(loanData.managementFee || 0);
  const otherFees = parseFloat(loanData.otherFees || 0);
  const totalFees = serviceFee + managementFee + otherFees;
  
  // 实际到账金额
  const actualAmount = loanData.actualAmount ? 
    parseFloat(loanData.actualAmount) : 
    principal - totalFees;
  
  // 使用实际到账金额计算APR
  return calculateAPR(actualAmount, monthlyPayment, periods);
};

// 识别常见贷款陷阱
export const identifyLoanTraps = (loanData) => {
  const traps = [];
  
  // 1. 砍头息陷阱
  if (loanData.actualAmount && loanData.amount && parseFloat(loanData.actualAmount) < parseFloat(loanData.amount)) {
    traps.push({
      type: '砍头息陷阱',
      description: '贷款机构预先扣除利息或费用，导致实际到账金额低于合同金额，但还款仍按合同金额计算，变相提高利率。',
      example: '合同借款1万元，实际到账仅8500元，但仍需按1万元还本付息。',
      risk: 'high'
    });
  }
  
  // 2. 低日利率陷阱
  if (loanData.dailyRate && parseFloat(loanData.dailyRate) < 0.05) {
    traps.push({
      type: '低日利率陷阱',
      description: '宣传"日息低至XX元"，看似利率很低，但换算成年化利率可能非常高。',
      example: '"日息仅5元"听起来很少，但借款1万元日息5元相当于年化18.25%。',
      risk: 'medium'
    });
  }
  
  // 3. 逾期罚息陷阱
  if (loanData.overdueRate && parseFloat(loanData.overdueRate) > 0.1) {
    traps.push({
      type: '逾期罚息陷阱',
      description: '逾期罚息极高，一旦逾期将面临滚雪球式的债务增长。',
      example: '逾期日利率1%，相当于年化365%，远超法律保护范围。',
      risk: 'high'
    });
  }
  
  // 4. 提前还款违约金陷阱
  if (loanData.prepaymentPenalty && parseFloat(loanData.prepaymentPenalty) > 0.05) {
    traps.push({
      type: '提前还款违约金陷阱',
      description: '设置高额提前还款违约金，阻止借款人提前还款，增加利息支出。',
      example: '提前还款需支付剩余本金的5%作为违约金。',
      risk: 'medium'
    });
  }
  
  // 5. 循环贷陷阱
  if (loanData.rollingLoan) {
    traps.push({
      type: '循环贷陷阱',
      description: '鼓励借款人不断借新还旧，形成债务循环，最终难以摆脱。',
      example: '还款日提供新的贷款用于偿还旧贷款，看似缓解压力，实则债务不断增加。',
      risk: 'high'
    });
  }
  
  // 6. 信息泄露陷阱
  if (loanData.informationCollection && 
      (loanData.informationCollection.includes('通讯录') || 
       loanData.informationCollection.includes('相册'))) {
    traps.push({
      type: '信息泄露陷阱',
      description: '过度收集与贷款无关的个人信息，用于暴力催收或出售给第三方。',
      example: '要求读取通讯录、相册、通话记录等与贷款无关的权限。',
      risk: 'high'
    });
  }
  
  return traps;
};

// 生成风险评估报告
export const generateRiskReport = (loanData, assessmentResult, traps) => {
  const report = {
    loanInfo: {
      lender: loanData.lender,
      amount: loanData.amount,
      periods: loanData.periods,
      monthlyPayment: loanData.monthlyPayment,
      apr: assessmentResult.apr
    },
    riskLevel: assessmentResult.riskLevel,
    riskScore: assessmentResult.riskScore,
    summary: assessmentResult.summary,
    risks: assessmentResult.risks,
    traps: traps,
    recommendations: []
  };
  
  // 根据风险等级提供建议
  if (assessmentResult.riskLevel === 'high') {
    report.recommendations.push('强烈建议不要申请此贷款');
    report.recommendations.push('如已借款，可向银保监会或地方金融监管局举报');
    report.recommendations.push('保留所有证据，包括合同、转账记录、沟通记录等');
  } else if (assessmentResult.riskLevel === 'medium') {
    report.recommendations.push('谨慎考虑，比较其他贷款选项');
    report.recommendations.push('仔细阅读合同所有条款，特别是费用和逾期条款');
    report.recommendations.push('计算实际年化利率，确保在可承受范围内');
  } else {
    report.recommendations.push('仔细阅读合同条款，确保完全理解');
    report.recommendations.push('评估自身还款能力，确保能按时还款');
    report.recommendations.push('保留合同副本，以备发生纠纷时使用');
  }
  
  return report;
};