import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Row, 
  Col, 
  Table, 
  Alert, 
  Button, 
  Progress, 
  Statistic,
  Divider,
  Tag,
  Timeline,
  List,
  message,
  Tooltip
} from 'antd';
import { 
  HeartOutlined,
  DollarOutlined,
  PercentageOutlined,
  CalendarOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
  TrophyOutlined,
  FileTextOutlined,
  DownloadOutlined
} from '@ant-design/icons';
import { loadDebts, loadRepaymentPlans } from '../utils/storage';
import { calculateAPR, assessRisk, calculateTotalPayment, calculateTotalInterest } from '../utils/calculations';
import './FinancialHealthReport.css';

const { Title, Paragraph, Text } = Typography;

const FinancialHealthReport = () => {
  const [debts, setDebts] = useState([]);
  const [repaymentPlans, setRepaymentPlans] = useState([]);
  const [healthScore, setHealthScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    const savedDebts = loadDebts();
    const savedPlans = loadRepaymentPlans();
    setDebts(savedDebts);
    setRepaymentPlans(savedPlans);
    if (savedDebts.length > 0 || savedPlans.length > 0) {
      generateHealthReport(savedDebts, savedPlans);
    }
  }, []);

  const generateHealthReport = (debtsList, plansList) => {
    setLoading(true);
    
    // 计算总债务
    const totalDebt = debtsList.reduce((sum, debt) => sum + debt.amount, 0);
    
    // 计算总月还款额
    const totalMonthlyPayment = debtsList.reduce((sum, debt) => sum + debt.monthlyPayment, 0);
    
    // 计算加权平均利率
    let weightedRate = 0;
    if (totalDebt > 0) {
      debtsList.forEach(debt => {
        weightedRate += (debt.amount / totalDebt) * debt.interestRate;
      });
    }
    
    // 计算债务收入比（假设月收入为总月还款额的3倍，这是一个估算）
    const estimatedMonthlyIncome = totalMonthlyPayment * 3;
    const debtToIncomeRatio = totalMonthlyPayment / estimatedMonthlyIncome;
    
    // 计算债务类型分布
    const debtTypes = {};
    debtsList.forEach(debt => {
      debtTypes[debt.type] = (debtTypes[debt.type] || 0) + debt.amount;
    });
    
    // 计算风险等级分布
    const riskLevels = { high: 0, medium: 0, low: 0 };
    debtsList.forEach(debt => {
      const risk = assessRisk(debt.interestRate);
      riskLevels[risk]++;
    });
    
    // 计算财务健康评分（0-100）
    let score = 100;
    
    // 债务收入比影响（理想值<0.36）
    if (debtToIncomeRatio > 0.5) {
      score -= 30;
    } else if (debtToIncomeRatio > 0.4) {
      score -= 20;
    } else if (debtToIncomeRatio > 0.36) {
      score -= 10;
    }
    
    // 平均利率影响（理想值<10%）
    if (weightedRate > 20) {
      score -= 25;
    } else if (weightedRate > 15) {
      score -= 15;
    } else if (weightedRate > 10) {
      score -= 5;
    }
    
    // 高风险债务数量影响
    const highRiskRatio = riskLevels.high / (debtsList.length || 1);
    if (highRiskRatio > 0.5) {
      score -= 20;
    } else if (highRiskRatio > 0.3) {
      score -= 10;
    } else if (highRiskRatio > 0.1) {
      score -= 5;
    }
    
    // 还款计划完成度影响
    let completedPayments = 0;
    let totalPayments = 0;
    plansList.forEach(plan => {
      plan.payments.forEach(payment => {
        totalPayments++;
        if (payment.status === 'completed') {
          completedPayments++;
        }
      });
    });
    
    if (totalPayments > 0) {
      const completionRate = completedPayments / totalPayments;
      if (completionRate > 0.9) {
        score += 10;
      } else if (completionRate > 0.7) {
        score += 5;
      }
    }
    
    // 确保分数在0-100范围内
    score = Math.max(0, Math.min(100, score));
    setHealthScore(Math.round(score));
    
    // 生成报告数据
    const report = {
      score,
      scoreLevel: getScoreLevel(score),
      totalDebt,
      totalMonthlyPayment,
      weightedRate,
      debtToIncomeRatio,
      debtTypes,
      riskLevels,
      completedPayments,
      totalPayments,
      recommendations: generateRecommendations(debtsList, plansList, score, debtToIncomeRatio, weightedRate),
      trends: generateTrends(debtsList, plansList)
    };
    
    setReportData(report);
    setLoading(false);
  };

  const getScoreLevel = (score) => {
    if (score >= 80) return { text: '优秀', color: '#52c41a', icon: <TrophyOutlined /> };
    if (score >= 60) return { text: '良好', color: '#1890ff', icon: <CheckCircleOutlined /> };
    if (score >= 40) return { text: '一般', color: '#faad14', icon: <ExclamationCircleOutlined /> };
    return { text: '需要改善', color: '#f5222d', icon: <WarningOutlined /> };
  };

  const generateRecommendations = (debtsList, plansList, score, debtToIncomeRatio, weightedRate) => {
    const recommendations = [];
    
    if (debtToIncomeRatio > 0.4) {
      recommendations.push({
        type: 'urgent',
        title: '降低债务收入比',
        description: '您的债务收入比过高，建议增加收入或减少支出，尽快降低债务比例。',
        action: '考虑债务整合或增加收入来源。'
      });
    }
    
    if (weightedRate > 15) {
      recommendations.push({
        type: 'high',
        title: '降低平均利率',
        description: '您的平均贷款利率较高，这会增加您的还款负担。',
        action: '考虑将高利率债务整合为低利率贷款。'
      });
    }
    
    const highRiskDebts = debtsList.filter(debt => assessRisk(debt.interestRate) === 'high');
    if (highRiskDebts.length > 0) {
      recommendations.push({
        type: 'high',
        title: '处理高风险债务',
        description: `您有${highRiskDebts.length}笔高风险债务，这些债务的利率超过法律保护上限。`,
        action: '优先偿还高风险债务，或考虑法律途径保护权益。'
      });
    }
    
    if (plansList.length === 0) {
      recommendations.push({
        type: 'medium',
        title: '制定还款计划',
        description: '您还没有制定还款计划，这可能导致还款混乱。',
        action: '为每笔债务制定详细的还款计划，并严格执行。'
      });
    }
    
    if (score < 60) {
      recommendations.push({
        type: 'medium',
        title: '改善财务习惯',
        description: '您的财务健康状况需要改善，建议养成良好的财务习惯。',
        action: '制定预算、减少不必要的开支、增加收入来源。'
      });
    }
    
    return recommendations;
  };

  const generateTrends = (debtsList, plansList) => {
    // 这里简化处理，实际应用中应该基于历史数据计算趋势
    const trends = [];
    
    if (debtsList.length > 0) {
      const avgInterestRate = debtsList.reduce((sum, debt) => sum + debt.interestRate, 0) / debtsList.length;
      trends.push({
        metric: '平均利率',
        current: avgInterestRate.toFixed(2),
        trend: avgInterestRate > 15 ? '上升' : '稳定',
        status: avgInterestRate > 15 ? 'negative' : 'neutral'
      });
    }
    
    if (plansList.length > 0) {
      let completedPayments = 0;
      let totalPayments = 0;
      plansList.forEach(plan => {
        plan.payments.forEach(payment => {
          totalPayments++;
          if (payment.status === 'completed') {
            completedPayments++;
          }
        });
      });
      
      const completionRate = (completedPayments / totalPayments) * 100;
      trends.push({
        metric: '还款完成率',
        current: `${completionRate.toFixed(1)}%`,
        trend: completionRate > 80 ? '良好' : completionRate > 60 ? '一般' : '需改善',
        status: completionRate > 80 ? 'positive' : completionRate > 60 ? 'neutral' : 'negative'
      });
    }
    
    return trends;
  };

  const exportReport = () => {
    if (!reportData) return;
    
    const reportContent = {
      title: '财务健康报告',
      date: new Date().toLocaleDateString(),
      healthScore: reportData.score,
      scoreLevel: reportData.scoreLevel.text,
      summary: {
        totalDebt: reportData.totalDebt,
        totalMonthlyPayment: reportData.totalMonthlyPayment,
        weightedRate: reportData.weightedRate,
        debtToIncomeRatio: (reportData.debtToIncomeRatio * 100).toFixed(2) + '%'
      },
      recommendations: reportData.recommendations,
      trends: reportData.trends
    };
    
    const dataStr = JSON.stringify(reportContent, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `financial-health-report-${new Date().toISOString().slice(0, 10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    message.success('报告已导出');
  };

  const debtColumns = [
    {
      title: '债权人',
      dataIndex: 'creditor',
      key: 'creditor',
    },
    {
      title: '债务类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <Tag>{type}</Tag>,
    },
    {
      title: '债务金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => `¥${amount.toLocaleString()}`,
    },
    {
      title: '利率',
      dataIndex: 'interestRate',
      key: 'interestRate',
      render: (rate) => `${rate}%`,
    },
    {
      title: '月还款额',
      dataIndex: 'monthlyPayment',
      key: 'monthlyPayment',
      render: (payment) => `¥${payment.toLocaleString()}`,
    },
    {
      title: '风险等级',
      dataIndex: 'interestRate',
      key: 'riskLevel',
      render: (rate) => {
        const risk = assessRisk(rate);
        const color = risk === 'high' ? 'red' : risk === 'medium' ? 'orange' : 'green';
        return <Tag color={color}>{risk === 'high' ? '高风险' : risk === 'medium' ? '中风险' : '低风险'}</Tag>;
      },
    },
  ];

  const getRecommendationColor = (type) => {
    switch (type) {
      case 'urgent': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'blue';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const getRecommendationPriority = (type) => {
    switch (type) {
      case 'urgent': return '紧急';
      case 'high': return '高';
      case 'medium': return '中';
      case 'low': return '低';
      default: return '普通';
    }
  };

  return (
    <div className="financial-health-container">
      <div className="report-header">
        <Title level={2}>
          <HeartOutlined /> 财务健康报告
        </Title>
        <Button 
          type="primary" 
          icon={<DownloadOutlined />} 
          onClick={exportReport}
          disabled={!reportData}
        >
          导出报告
        </Button>
      </div>
      
      {debts.length === 0 && repaymentPlans.length === 0 ? (
        <Alert
          message="暂无数据"
          description="请先添加您的债务信息和还款计划，以便我们为您生成财务健康报告。"
          type="info"
          showIcon
        />
      ) : (
        <>
          {reportData && (
            <>
              <Card className="health-score-card">
                <Row gutter={16} align="middle">
                  <Col span={8}>
                    <div className="score-display">
                      <div className="score-icon">{reportData.scoreLevel.icon}</div>
                      <div className="score-value">{reportData.score}</div>
                      <div className="score-level" style={{ color: reportData.scoreLevel.color }}>
                        {reportData.scoreLevel.text}
                      </div>
                    </div>
                  </Col>
                  <Col span={16}>
                    <Progress 
                      percent={reportData.score} 
                      strokeColor={reportData.scoreLevel.color}
                      format={() => ''}
                      strokeWidth={12}
                    />
                    <Paragraph style={{ marginTop: 16 }}>
                      {reportData.score >= 80 && '您的财务状况非常健康，请继续保持良好的财务习惯。'}
                      {reportData.score >= 60 && reportData.score < 80 && '您的财务状况良好，但仍有改善空间。'}
                      {reportData.score >= 40 && reportData.score < 60 && '您的财务状况一般，建议关注并改善财务习惯。'}
                      {reportData.score < 40 && '您的财务状况需要改善，请认真考虑以下建议并采取行动。'}
                    </Paragraph>
                  </Col>
                </Row>
              </Card>

              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="总债务"
                      value={reportData.totalDebt}
                      prefix={<DollarOutlined />}
                      precision={2}
                      suffix="元"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="月还款额"
                      value={reportData.totalMonthlyPayment}
                      prefix={<DollarOutlined />}
                      precision={2}
                      suffix="元"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="平均利率"
                      value={reportData.weightedRate}
                      prefix={<PercentageOutlined />}
                      precision={2}
                      suffix="%"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="债务收入比"
                      value={(reportData.debtToIncomeRatio * 100).toFixed(1)}
                      prefix={<PercentageOutlined />}
                      suffix="%"
                    />
                  </Card>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col xs={24} lg={12}>
                  <Card title="债务分布" className="debt-distribution-card">
                    {Object.entries(reportData.debtTypes).map(([type, amount]) => (
                      <div key={type} className="debt-type-item">
                        <div className="debt-type-label">{type}</div>
                        <div className="debt-type-value">¥{amount.toLocaleString()}</div>
                        <Progress 
                          percent={(amount / reportData.totalDebt) * 100} 
                          showInfo={false}
                          strokeColor="#1890ff"
                        />
                      </div>
                    ))}
                  </Card>
                </Col>
                <Col xs={24} lg={12}>
                  <Card title="风险等级分布" className="risk-distribution-card">
                    <div className="risk-level-item">
                      <div className="risk-level-label">高风险</div>
                      <div className="risk-level-count">{reportData.riskLevels.high}</div>
                      <Progress 
                        percent={(reportData.riskLevels.high / (debts.length || 1)) * 100} 
                        showInfo={false}
                        strokeColor="#f5222d"
                      />
                    </div>
                    <div className="risk-level-item">
                      <div className="risk-level-label">中风险</div>
                      <div className="risk-level-count">{reportData.riskLevels.medium}</div>
                      <Progress 
                        percent={(reportData.riskLevels.medium / (debts.length || 1)) * 100} 
                        showInfo={false}
                        strokeColor="#faad14"
                      />
                    </div>
                    <div className="risk-level-item">
                      <div className="risk-level-label">低风险</div>
                      <div className="risk-level-count">{reportData.riskLevels.low}</div>
                      <Progress 
                        percent={(reportData.riskLevels.low / (debts.length || 1)) * 100} 
                        showInfo={false}
                        strokeColor="#52c41a"
                      />
                    </div>
                  </Card>
                </Col>
              </Row>

              <Card title="财务趋势" className="trends-card">
                <Row gutter={16}>
                  {reportData.trends.map((trend, index) => (
                    <Col xs={24} sm={12} md={8} key={index}>
                      <div className="trend-item">
                        <div className="trend-metric">{trend.metric}</div>
                        <div className="trend-current">{trend.current}</div>
                        <div className={`trend-status ${trend.status}`}>{trend.trend}</div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>

              <Card title="改善建议" className="recommendations-card">
                <List
                  dataSource={reportData.recommendations}
                  renderItem={item => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<InfoCircleOutlined style={{ color: getRecommendationColor(item.type) }} />}
                        title={
                          <span>
                            <Tag color={getRecommendationColor(item.type)}>
                              {getRecommendationPriority(item.type)}
                            </Tag>
                            {item.title}
                          </span>
                        }
                        description={
                          <div>
                            <Paragraph>{item.description}</Paragraph>
                            <Text strong>建议行动：</Text> {item.action}
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>

              <Card title="债务详情" className="debt-details-card">
                <Table
                  dataSource={debts}
                  columns={debtColumns}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default FinancialHealthReport;