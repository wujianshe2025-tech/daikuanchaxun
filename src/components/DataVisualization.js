import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Tabs, Select, DatePicker, Spin, Alert } from 'antd';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, ResponsiveContainer } from 'recharts';
import { PieChartOutlined, BarChartOutlined, LineChartOutlined } from '@ant-design/icons';
import { loadDebts, loadRepaymentPlans } from '../utils/storage';
import { calculateMonthlyPayment, calculateTotalInterest } from '../utils/calculations';
import moment from 'moment';
import './DataVisualization.css';

const { TabPane } = Tabs;
const { Option } = Select;
const { RangePicker } = DatePicker;

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const DataVisualization = () => {
  const [debts, setDebts] = useState([]);
  const [repaymentPlans, setRepaymentPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('1');
  const [timeRange, setTimeRange] = useState('all');
  const [dateRange, setDateRange] = useState(null);

  useEffect(() => {
    const loadData = () => {
      const savedDebts = loadDebts();
      const savedPlans = loadRepaymentPlans();
      setDebts(savedDebts);
      setRepaymentPlans(savedPlans);
      setLoading(false);
    };
    
    loadData();
  }, []);

  // 准备债务分布饼图数据
  const getDebtDistributionData = () => {
    const debtByType = {};
    
    debts.forEach(debt => {
      const type = debt.type || '其他贷款';
      if (!debtByType[type]) {
        debtByType[type] = { name: type, value: 0, count: 0 };
      }
      debtByType[type].value += parseFloat(debt.amount);
      debtByType[type].count += 1;
    });
    
    return Object.values(debtByType);
  };

  // 准备风险等级分布数据
  const getRiskDistributionData = () => {
    const riskLevels = { low: 0, medium: 0, high: 0 };
    
    debts.forEach(debt => {
      if (debt.risk && debt.risk.level) {
        riskLevels[debt.risk.level] += 1;
      }
    });
    
    return [
      { name: '低风险', value: riskLevels.low },
      { name: '中等风险', value: riskLevels.medium },
      { name: '高风险', value: riskLevels.high }
    ];
  };

  // 准备月度还款趋势数据
  const getMonthlyPaymentTrendData = () => {
    const monthlyData = {};
    const currentMonth = moment();
    
    // 初始化最近12个月的数据
    for (let i = 11; i >= 0; i--) {
      const month = moment().subtract(i, 'months');
      const key = month.format('YYYY-MM');
      monthlyData[key] = { month: month.format('YYYY年MM月'), totalPayment: 0, debtCount: 0 };
    }
    
    // 添加债务数据
    debts.forEach(debt => {
      const createdMonth = moment(debt.createdAt).format('YYYY-MM');
      if (monthlyData[createdMonth]) {
        monthlyData[createdMonth].totalPayment += parseFloat(debt.monthlyPayment);
        monthlyData[createdMonth].debtCount += 1;
      }
    });
    
    // 添加还款计划数据
    repaymentPlans.forEach(plan => {
      if (plan.payments && plan.payments.length > 0) {
        plan.payments.forEach(payment => {
          const paymentMonth = moment(payment.date).format('YYYY-MM');
          if (monthlyData[paymentMonth]) {
            monthlyData[paymentMonth].totalPayment += parseFloat(payment.amount);
          }
        });
      }
    });
    
    return Object.values(monthlyData);
  };

  // 准备债务详情数据
  const getDebtDetailsData = () => {
    return debts.map(debt => ({
      name: debt.name || '未命名贷款',
      amount: parseFloat(debt.amount),
      monthlyPayment: parseFloat(debt.monthlyPayment),
      apr: parseFloat(debt.apr),
      interest: calculateTotalInterest(parseFloat(debt.amount), parseFloat(debt.apr), debt.periods)
    }));
  };

  // 准备还款进度数据
  const getRepaymentProgressData = () => {
    return repaymentPlans.map(plan => {
      const totalAmount = parseFloat(plan.totalAmount);
      const paidAmount = plan.payments ? 
        plan.payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0) : 0;
      
      return {
        name: plan.debtName || '未命名计划',
        totalAmount,
        paidAmount,
        remainingAmount: totalAmount - paidAmount,
        progress: totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0
      };
    });
  };

  // 自定义饼图标签
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // 自定义工具提示
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="tooltip-value" style={{ color: entry.color }}>
              {`${entry.name}: ¥${entry.value.toFixed(2)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
        <p>加载数据中...</p>
      </div>
    );
  }

  if (debts.length === 0 && repaymentPlans.length === 0) {
    return (
      <div className="data-visualization-container">
        <Alert
          message="暂无数据"
          description="请先添加贷款或还款计划，然后查看数据可视化。"
          type="info"
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="data-visualization-container">
      <Card title="数据可视化" className="visualization-card">
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane 
            tab={<span><PieChartOutlined />分布图表</span>} 
            key="1"
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={12}>
                <Card title="债务类型分布" className="chart-card">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={getDebtDistributionData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getDebtDistributionData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `¥${value.toFixed(2)}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Card>
              </Col>
              <Col xs={24} lg={12}>
                <Card title="风险等级分布" className="chart-card">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={getRiskDistributionData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={renderCustomizedLabel}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getRiskDistributionData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Card>
              </Col>
            </Row>
          </TabPane>
          
          <TabPane 
            tab={<span><BarChartOutlined />债务详情</span>} 
            key="2"
          >
            <Card title="贷款金额与月还款对比" className="chart-card">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={getDebtDetailsData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="amount" name="贷款金额" fill="#8884d8" />
                  <Bar dataKey="monthlyPayment" name="月还款额" fill="#82ca9d" />
                  <Bar dataKey="interest" name="总利息" fill="#ffc658" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </TabPane>
          
          <TabPane 
            tab={<span><LineChartOutlined />趋势分析</span>} 
            key="3"
          >
            <Card title="月度还款趋势" className="chart-card">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={getMonthlyPaymentTrendData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="totalPayment" 
                    stroke="#8884d8" 
                    name="月还款总额"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </TabPane>
          
          <TabPane 
            tab={<span>还款进度</span>} 
            key="4"
          >
            <Row gutter={[16, 16]}>
              {getRepaymentProgressData().map((plan, index) => (
                <Col xs={24} sm={12} lg={8} key={index}>
                  <Card title={plan.name} className="progress-card">
                    <div className="progress-info">
                      <p>总金额: ¥{plan.totalAmount.toFixed(2)}</p>
                      <p>已还金额: ¥{plan.paidAmount.toFixed(2)}</p>
                      <p>剩余金额: ¥{plan.remainingAmount.toFixed(2)}</p>
                      <div className="progress-bar-container">
                        <div 
                          className="progress-bar" 
                          style={{ width: `${plan.progress}%` }}
                        ></div>
                      </div>
                      <p className="progress-text">{plan.progress.toFixed(1)}%</p>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default DataVisualization;