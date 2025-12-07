import React, { useState, useEffect } from 'react';
import { Layout, Typography, Tabs, Row, Col, Card, Statistic, Alert } from 'antd';
import { BankOutlined, CalculatorOutlined, WarningOutlined, FileTextOutlined, AuditOutlined, SwapOutlined, CalendarOutlined, MergeCellsOutlined, HeartOutlined, DollarOutlined, BarChartOutlined } from '@ant-design/icons';
import DebtForm from './components/DebtForm';
import DebtList from './components/DebtList';
import LegalInfo from './components/LegalInfo';
import LoanAssessment from './components/LoanAssessment';
import LoanComparison from './components/LoanComparison';
import RepaymentPlan from './components/RepaymentPlan';
import DebtConsolidation from './components/DebtConsolidation';
import FinancialHealthReport from './components/FinancialHealthReport';
import BudgetManagement from './components/BudgetManagement';
import DataVisualization from './components/DataVisualization';
import { calculateAPR, assessRisk } from './utils/calculations';
import { loadDebts, saveDebts } from './utils/storage';
import './App.css';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph } = Typography;


function App() {
  const [debts, setDebts] = useState([]);
  const [activeTab, setActiveTab] = useState('1');

  useEffect(() => {
    const savedDebts = loadDebts();
    setDebts(savedDebts);
  }, []);

  const handleAddDebt = (debtData) => {
    const apr = calculateAPR(debtData.amount, debtData.monthlyPayment, debtData.periods);
    const risk = assessRisk(apr);
    
    const newDebt = {
      id: Date.now(),
      ...debtData,
      apr,
      risk,
      createdAt: new Date().toISOString()
    };
    
    const updatedDebts = [...debts, newDebt];
    setDebts(updatedDebts);
    saveDebts(updatedDebts);
  };

  const handleDeleteDebt = (id) => {
    const updatedDebts = debts.filter(debt => debt.id !== id);
    setDebts(updatedDebts);
    saveDebts(updatedDebts);
  };

  const totalDebt = debts.reduce((sum, debt) => sum + parseFloat(debt.amount), 0);
  const totalMonthlyPayment = debts.reduce((sum, debt) => sum + parseFloat(debt.monthlyPayment), 0);
  const highRiskDebts = debts.filter(debt => debt.risk.level === 'high').length;

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <div className="header-content">
          <BankOutlined className="header-icon" />
          <Title level={2} className="header-title">财务负债记录助手</Title>
        </div>
      </Header>
      
      <Content className="app-content">
        <div className="container">
          <Alert
            message="财务健康提醒"
            description="合理规划财务，避免高利贷风险。根据中国法律规定，民间借贷利率不得超过合同成立时一年期贷款市场报价利率的四倍。"
            type="info"
            showIcon
            className="info-alert"
          />
          
          <Row gutter={[16, 16]} className="stats-row">
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="总负债金额"
                  value={totalDebt}
                  precision={2}
                  valueStyle={{ color: '#cf1322' }}
                  prefix="¥"
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="月还款总额"
                  value={totalMonthlyPayment}
                  precision={2}
                  valueStyle={{ color: '#3f8600' }}
                  prefix="¥"
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="高风险贷款"
                  value={highRiskDebts}
                  valueStyle={{ color: highRiskDebts > 0 ? '#cf1322' : '#3f8600' }}
                  suffix="笔"
                />
              </Card>
            </Col>
          </Row>
          
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab} 
            className="main-tabs"
            items={[
              {
                key: '1',
                label: <span><CalculatorOutlined />添加贷款</span>,
                children: <DebtForm onAddDebt={handleAddDebt} />
              },
              {
                key: '2',
                label: <span><FileTextOutlined />贷款列表</span>,
                children: <DebtList debts={debts} onDeleteDebt={handleDeleteDebt} />
              },
              {
                key: '3',
                label: <span><AuditOutlined />贷款评估</span>,
                children: <LoanAssessment />
              },
              {
                key: '4',
                label: <span><SwapOutlined />贷款对比</span>,
                children: <LoanComparison />
              },
              {
                key: '5',
                label: <span><CalendarOutlined />还款计划</span>,
                children: <RepaymentPlan />
              },
              {
                key: '6',
                label: <span><MergeCellsOutlined />债务整合</span>,
                children: <DebtConsolidation />
              },
              {
                key: '7',
                label: <span><HeartOutlined />财务健康</span>,
                children: <FinancialHealthReport />
              },
              {
                key: '8',
                label: <span><DollarOutlined />预算管理</span>,
                children: <BudgetManagement />
              },
              {
                key: '9',
                label: <span><BarChartOutlined />数据可视化</span>,
                children: <DataVisualization />
              },
              {
                key: '10',
                label: <span><WarningOutlined />法律信息</span>,
                children: <LegalInfo />
              }
            ]}
          />
        </div>
      </Content>
      
      <Footer className="app-footer">
        财务负债记录助手 ©2024 - 帮助您管理财务，规避风险
      </Footer>
    </Layout>
  );
}

export default App;