import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Row, 
  Col, 
  Table, 
  Alert, 
  Button, 
  Form, 
  Input, 
  InputNumber, 
  Select, 
  Slider, 
  Statistic,
  Divider,
  Tag,
  List,
  message,
  Modal,
  Progress,
  Tooltip
} from 'antd';
import { 
  DollarOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SaveOutlined,
  PercentageOutlined,
  PieChartOutlined,
  AlertOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { loadDebts } from '../utils/storage';
import './BudgetManagement.css';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const BudgetManagement = () => {
  const [debts, setDebts] = useState([]);
  const [budgetItems, setBudgetItems] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalDebtPayments, setTotalDebtPayments] = useState(0);
  const [savingsRate, setSavingsRate] = useState(20);
  const [form] = Form.useForm();
  const [editingItem, setEditingItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [budgetHealth, setBudgetHealth] = useState({ status: 'good', message: '' });

  // 预设的预算类别
  const budgetCategories = [
    '住房',
    '食品',
    '交通',
    '医疗',
    '教育',
    '娱乐',
    '购物',
    '保险',
    '其他'
  ];

  useEffect(() => {
    const savedDebts = loadDebts();
    setDebts(savedDebts);
    
    // 计算总债务还款额
    const totalDebtPayment = savedDebts.reduce((sum, debt) => sum + debt.monthlyPayment, 0);
    setTotalDebtPayments(totalDebtPayment);
    
    // 加载预算数据（这里使用localStorage，实际应用中可能需要更复杂的存储方案）
    const savedBudget = localStorage.getItem('budget-data');
    if (savedBudget) {
      const budget = JSON.parse(savedBudget);
      setBudgetItems(budget.items || []);
      setTotalIncome(budget.income || 0);
      setSavingsRate(budget.savingsRate || 20);
    } else {
      // 初始化一些默认预算项目
      setBudgetItems([
        { id: 1, category: '住房', amount: 3000, percentage: 30 },
        { id: 2, category: '食品', amount: 1500, percentage: 15 },
        { id: 3, category: '交通', amount: 500, percentage: 5 },
        { id: 4, category: '医疗', amount: 300, percentage: 3 },
        { id: 5, category: '娱乐', amount: 700, percentage: 7 }
      ]);
    }
  }, []);

  useEffect(() => {
    // 计算总支出
    const expenses = budgetItems.reduce((sum, item) => sum + item.amount, 0);
    setTotalExpenses(expenses);
    
    // 保存预算数据
    if (budgetItems.length > 0) {
      localStorage.setItem('budget-data', JSON.stringify({
        items: budgetItems,
        income: totalIncome,
        savingsRate: savingsRate
      }));
    }
    
    // 评估预算健康状况
    evaluateBudgetHealth(totalIncome, expenses, totalDebtPayments);
  }, [budgetItems, totalIncome, totalDebtPayments, savingsRate]);

  const evaluateBudgetHealth = (income, expenses, debtPayments) => {
    if (income === 0) {
      setBudgetHealth({ status: 'warning', message: '请设置您的月收入' });
      return;
    }
    
    const totalOutflow = expenses + debtPayments;
    const savingsTarget = income * (savingsRate / 100);
    const actualSavings = income - totalOutflow;
    
    if (actualSavings < 0) {
      setBudgetHealth({ 
        status: 'danger', 
        message: '支出超过收入，请调整预算或增加收入' 
      });
    } else if (actualSavings < savingsTarget * 0.5) {
      setBudgetHealth({ 
        status: 'warning', 
        message: '储蓄不足，建议减少非必要支出' 
      });
    } else if (totalDebtPayments / income > 0.4) {
      setBudgetHealth({ 
        status: 'warning', 
        message: '债务还款占收入比例过高，建议进行债务整合' 
      });
    } else {
      setBudgetHealth({ 
        status: 'good', 
        message: '预算状况良好，继续保持' 
      });
    }
  };

  const handleAddBudgetItem = () => {
    setEditingItem(null);
    setModalVisible(true);
    form.resetFields();
  };

  const handleEditBudgetItem = (item) => {
    setEditingItem(item);
    setModalVisible(true);
    form.setFieldsValue({
      category: item.category,
      amount: item.amount
    });
  };

  const handleDeleteBudgetItem = (id) => {
    setBudgetItems(budgetItems.filter(item => item.id !== id));
    message.success('预算项目已删除');
  };

  const handleModalOk = () => {
    form.validateFields().then(values => {
      const { category, amount } = values;
      
      if (editingItem) {
        // 编辑现有项目
        setBudgetItems(budgetItems.map(item => 
          item.id === editingItem.id 
            ? { ...item, category, amount, percentage: totalIncome > 0 ? (amount / totalIncome * 100).toFixed(1) : 0 }
            : item
        ));
        message.success('预算项目已更新');
      } else {
        // 添加新项目
        const newItem = {
          id: Date.now(),
          category,
          amount,
          percentage: totalIncome > 0 ? (amount / totalIncome * 100).toFixed(1) : 0
        };
        setBudgetItems([...budgetItems, newItem]);
        message.success('预算项目已添加');
      }
      
      setModalVisible(false);
      form.resetFields();
    });
  };

  const handleModalCancel = () => {
    setModalVisible(false);
    form.resetFields();
  };

  const handleIncomeChange = (value) => {
    setTotalIncome(value);
    // 更新所有预算项目的百分比
    setBudgetItems(budgetItems.map(item => ({
      ...item,
      percentage: value > 0 ? (item.amount / value * 100).toFixed(1) : 0
    })));
  };

  const handleSavingsRateChange = (value) => {
    setSavingsRate(value);
  };

  const getBudgetHealthColor = () => {
    switch (budgetHealth.status) {
      case 'good': return '#52c41a';
      case 'warning': return '#faad14';
      case 'danger': return '#f5222d';
      default: return '#d9d9d9';
    }
  };

  const getBudgetHealthIcon = () => {
    switch (budgetHealth.status) {
      case 'good': return <CheckCircleOutlined />;
      case 'warning': return <ExclamationCircleOutlined />;
      case 'danger': return <AlertOutlined />;
      default: return null;
    }
  };

  const budgetColumns = [
    {
      title: '类别',
      dataIndex: 'category',
      key: 'category',
      render: (category) => <Tag>{category}</Tag>,
    },
    {
      title: '预算金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => `¥${amount.toLocaleString()}`,
    },
    {
      title: '占收入比例',
      dataIndex: 'percentage',
      key: 'percentage',
      render: (percentage) => `${percentage}%`,
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <div>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => handleEditBudgetItem(record)}
          >
            编辑
          </Button>
          <Button 
            type="link" 
            danger 
            icon={<DeleteOutlined />} 
            onClick={() => handleDeleteBudgetItem(record.id)}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  const actualSavings = totalIncome - totalExpenses - totalDebtPayments;
  const savingsTarget = totalIncome * (savingsRate / 100);
  const savingsProgress = savingsTarget > 0 ? Math.max(0, (actualSavings / savingsTarget) * 100) : 0;

  return (
    <div className="budget-management-container">
      <Title level={2}>
        <PieChartOutlined /> 预算管理
      </Title>
      <Paragraph>
        合理的预算规划是财务管理的基础。通过设置收入和支出预算，您可以更好地控制财务状况，
        确保有足够的资金用于还款和储蓄。
      </Paragraph>

      <Card title="预算概览" className="budget-overview-card">
        <Row gutter={16}>
          <Col span={8}>
            <Statistic
              title="月收入"
              value={totalIncome}
              prefix={<DollarOutlined />}
              precision={2}
              suffix="元"
              editable={{
                tooltip: '点击编辑',
                onChange: handleIncomeChange
              }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="月支出"
              value={totalExpenses}
              prefix={<DollarOutlined />}
              precision={2}
              suffix="元"
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="债务还款"
              value={totalDebtPayments}
              prefix={<DollarOutlined />}
              precision={2}
              suffix="元"
            />
          </Col>
        </Row>
        
        <Divider />
        
        <Row gutter={16}>
          <Col span={8}>
            <Statistic
              title="目标储蓄率"
              value={savingsRate}
              suffix="%"
              editable={{
                tooltip: '点击编辑',
                onChange: handleSavingsRateChange
              }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="目标储蓄金额"
              value={savingsTarget}
              prefix={<DollarOutlined />}
              precision={2}
              suffix="元"
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="实际储蓄"
              value={actualSavings}
              prefix={<DollarOutlined />}
              precision={2}
              suffix="元"
              valueStyle={{ color: actualSavings >= 0 ? '#3f8600' : '#cf1322' }}
            />
          </Col>
        </Row>
        
        <Divider />
        
        <div className="budget-health-indicator">
          <div className="budget-health-icon" style={{ color: getBudgetHealthColor() }}>
            {getBudgetHealthIcon()}
          </div>
          <div className="budget-health-message">
            <Text strong>预算状态：</Text>
            <Text style={{ color: getBudgetHealthColor() }}>{budgetHealth.message}</Text>
          </div>
        </div>
        
        {savingsTarget > 0 && (
          <div className="savings-progress">
            <Text>储蓄进度：</Text>
            <Progress 
              percent={Math.min(100, Math.max(0, savingsProgress))} 
              strokeColor={actualSavings >= savingsTarget ? '#52c41a' : '#1890ff'}
              format={() => `¥${actualSavings.toFixed(2)} / ¥${savingsTarget.toFixed(2)}`}
            />
          </div>
        )}
      </Card>

      <Card 
        title="预算项目" 
        className="budget-items-card"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddBudgetItem}>
            添加预算项目
          </Button>
        }
      >
        <Table
          dataSource={budgetItems}
          columns={budgetColumns}
          rowKey="id"
          pagination={false}
          size="small"
        />
        
        {budgetItems.length === 0 && (
          <Alert
            message="暂无预算项目"
            description="点击上方'添加预算项目'按钮开始规划您的预算。"
            type="info"
            showIcon
          />
        )}
      </Card>

      <Card title="预算建议" className="budget-suggestions-card">
        <List
          dataSource={[
            {
              title: '50/30/20 预算法则',
              description: '将收入的50%用于必需品，30%用于非必需品，20%用于储蓄和债务还款。',
              applicable: totalIncome > 0
            },
            {
              title: '债务优先原则',
              description: '优先偿还高利率债务，减少利息支出。',
              applicable: debts.some(debt => debt.interestRate > 15)
            },
            {
              title: '紧急备用金',
              description: '建立3-6个月生活费的紧急备用金，应对意外情况。',
              applicable: actualSavings < totalExpenses * 3
            },
            {
              title: '定期审查预算',
              description: '每月审查预算执行情况，根据实际情况调整预算。',
              applicable: true
            }
          ]}
          renderItem={item => (
            item.applicable && (
              <List.Item>
                <List.Item.Meta
                  avatar={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  title={item.title}
                  description={item.description}
                />
              </List.Item>
            )
          )}
        />
      </Card>

      <Modal
        title={editingItem ? '编辑预算项目' : '添加预算项目'}
        visible={modalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="category"
            label="预算类别"
            rules={[{ required: true, message: '请选择预算类别' }]}
          >
            <Select 
              placeholder="选择或输入预算类别"
              showSearch
              allowClear
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              notFoundContent="未找到匹配项"
            >
              {budgetCategories.map(category => (
                <Option key={category} value={category}>{category}</Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            name="amount"
            label="预算金额"
            rules={[
              { required: true, message: '请输入预算金额' },
              { type: 'number', min: 0, message: '预算金额必须大于0' }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="请输入预算金额"
              formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value.replace(/¥\s?|(,*)/g, '')}
              min={0}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BudgetManagement;