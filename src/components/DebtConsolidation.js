import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Typography, 
  Row, 
  Col, 
  Table, 
  Alert, 
  Button, 
  Modal, 
  Form, 
  Input, 
  InputNumber, 
  Select, 
  Tag, 
  Statistic,
  Divider,
  Timeline,
  List,
  message
} from 'antd';
import { 
  DollarOutlined, 
  PercentageOutlined, 
  CalendarOutlined, 
  InfoCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  BankOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
import { loadDebts } from '../utils/storage';
import { calculateAPR, calculateTotalPayment, calculateTotalInterest } from '../utils/calculations';
import './DebtConsolidation.css';

const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

const DebtConsolidation = () => {
  const [debts, setDebts] = useState([]);
  const [consolidationOptions, setConsolidationOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    const savedDebts = loadDebts();
    setDebts(savedDebts);
    if (savedDebts.length > 0) {
      analyzeDebts(savedDebts);
    }
  }, []);

  const analyzeDebts = (debtsList) => {
    setLoading(true);
    
    // 计算总债务
    const totalDebt = debtsList.reduce((sum, debt) => sum + debt.amount, 0);
    
    // 计算总月还款额
    const totalMonthlyPayment = debtsList.reduce((sum, debt) => sum + debt.monthlyPayment, 0);
    
    // 计算加权平均利率
    let weightedRate = 0;
    debtsList.forEach(debt => {
      weightedRate += (debt.amount / totalDebt) * debt.interestRate;
    });
    
    // 生成债务整合方案
    const options = [];
    
    // 方案1：低利率贷款整合
    options.push({
      id: 'low-rate-loan',
      name: '低利率贷款整合',
      description: '申请一笔低利率贷款来还清所有高利率债务',
      totalAmount: totalDebt,
      monthlyPayment: calculateMonthlyPayment(totalDebt, weightedRate * 0.7, 60), // 假设利率降低30%，期限5年
      interestRate: weightedRate * 0.7,
      term: 60,
      totalInterest: calculateTotalInterest(totalDebt, weightedRate * 0.7, 60),
      savings: calculateSavings(debtsList, totalDebt, weightedRate * 0.7, 60),
      pros: ['降低利率', '简化还款', '固定期限'],
      cons: ['需要信用审批', '可能有额外费用'],
      suitableFor: '信用良好，有多笔高利率债务的用户',
      steps: [
        '整理所有债务信息',
        '申请低利率贷款',
        '用新贷款还清所有旧债务',
        '按计划偿还新贷款'
      ],
      riskLevel: 'medium'
    });
    
    // 方案2：信用卡余额转移
    if (debtsList.some(debt => debt.type === '信用卡')) {
      options.push({
        id: 'balance-transfer',
        name: '信用卡余额转移',
        description: '将高利率信用卡债务转移到低利率或零利率的信用卡',
        totalAmount: totalDebt,
        monthlyPayment: calculateMonthlyPayment(totalDebt, weightedRate * 0.5, 24), // 假设利率降低50%，期限2年
        interestRate: weightedRate * 0.5,
        term: 24,
        totalInterest: calculateTotalInterest(totalDebt, weightedRate * 0.5, 24),
        savings: calculateSavings(debtsList, totalDebt, weightedRate * 0.5, 24),
        pros: ['低利率或零利率期', '简化管理', '可能无手续费'],
        cons: ['优惠期后利率可能升高', '需要信用审批', '有限额'],
        suitableFor: '有信用卡债务，信用良好的用户',
        steps: [
          '比较不同信用卡的余额转移优惠',
          '申请最适合的信用卡',
          '转移所有信用卡余额',
          '在优惠期内尽量还清'
        ],
        riskLevel: 'low'
      });
    }
    
    // 方案3：债务重组计划
    options.push({
      id: 'debt-restructuring',
      name: '债务重组计划',
      description: '与债权人协商，重新安排还款计划',
      totalAmount: totalDebt,
      monthlyPayment: totalMonthlyPayment * 0.8, // 假设减少20%月还款额
      interestRate: weightedRate,
      term: 84, // 延长至7年
      totalInterest: calculateTotalInterest(totalDebt, weightedRate, 84),
      savings: totalMonthlyPayment * 12 * 7 - (totalMonthlyPayment * 0.8 * 12 * 7), // 计算月供节省
      pros: ['降低月还款额', '避免违约', '保持信用记录'],
      cons: ['延长还款期限', '总利息可能增加', '需要债权人同意'],
      suitableFor: '暂时还款困难，但希望保持信用的用户',
      steps: [
        '评估当前财务状况',
        '准备还款能力证明',
        '联系债权人协商',
        '签署新的还款协议'
      ],
      riskLevel: 'medium'
    });
    
    // 方案4：债务管理计划
    options.push({
      id: 'debt-management',
      name: '债务管理计划',
      description: '通过专业机构管理债务，协商降低利率和费用',
      totalAmount: totalDebt,
      monthlyPayment: totalMonthlyPayment * 0.85, // 假设减少15%月还款额
      interestRate: weightedRate * 0.8, // 假设利率降低20%
      term: 60,
      totalInterest: calculateTotalInterest(totalDebt, weightedRate * 0.8, 60),
      savings: calculateSavings(debtsList, totalDebt, weightedRate * 0.8, 60),
      pros: ['专业管理', '降低利率', '统一还款'],
      cons: ['需要支付管理费', '可能影响信用记录', '限制使用信用卡'],
      suitableFor: '多笔债务，需要专业帮助的用户',
      steps: [
        '寻找信誉良好的债务管理公司',
        '咨询并评估方案',
        '签署债务管理协议',
        '按计划向管理公司付款'
      ],
      riskLevel: 'low'
    });
    
    setConsolidationOptions(options);
    setLoading(false);
  };

  // 计算月还款额
  const calculateMonthlyPayment = (principal, annualRate, months) => {
    const monthlyRate = annualRate / 100 / 12;
    if (monthlyRate === 0) return principal / months;
    
    const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                   (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(payment * 100) / 100;
  };

  // 计算节省金额
  const calculateSavings = (debtsList, newPrincipal, newRate, newTerm) => {
    const currentTotalInterest = debtsList.reduce((sum, debt) => {
      return sum + calculateTotalInterest(debt.amount, debt.interestRate, debt.term || 60);
    }, 0);
    
    const newTotalInterest = calculateTotalInterest(newPrincipal, newRate, newTerm);
    return Math.max(0, currentTotalInterest - newTotalInterest);
  };

  const handleSelectOption = (option) => {
    setSelectedOption(option);
    setModalVisible(true);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    form.resetFields();
  };

  const handleFormSubmit = (values) => {
    console.log('提交的表单数据:', values);
    message.success('您的债务整合申请已提交，我们将尽快与您联系！');
    setModalVisible(false);
    form.resetFields();
  };

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'low': return 'green';
      case 'medium': return 'orange';
      case 'high': return 'red';
      default: return 'default';
    }
  };

  const getRiskLevelText = (level) => {
    switch (level) {
      case 'low': return '低风险';
      case 'medium': return '中等风险';
      case 'high': return '高风险';
      default: return '未知';
    }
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
  ];

  return (
    <div className="debt-consolidation-container">
      <Title level={2}>
        <BankOutlined /> 债务整合建议
      </Title>
      <Paragraph>
        债务整合是将多笔债务合并为一笔新贷款的过程，通常可以获得更低的利率和更简单的还款计划。
        根据您的债务情况，我们为您生成了以下整合方案。
      </Paragraph>

      {debts.length === 0 ? (
        <Alert
          message="暂无债务数据"
          description="请先添加您的债务信息，以便我们为您提供债务整合建议。"
          type="info"
          showIcon
        />
      ) : (
        <>
          <Card title="当前债务概览" className="debt-overview-card">
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="总债务金额"
                  value={debts.reduce((sum, debt) => sum + debt.amount, 0)}
                  prefix={<DollarOutlined />}
                  precision={2}
                  suffix="元"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="总月还款额"
                  value={debts.reduce((sum, debt) => sum + debt.monthlyPayment, 0)}
                  prefix={<DollarOutlined />}
                  precision={2}
                  suffix="元"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="平均利率"
                  value={debts.reduce((sum, debt) => sum + debt.interestRate, 0) / debts.length}
                  prefix={<PercentageOutlined />}
                  precision={2}
                  suffix="%"
                />
              </Col>
            </Row>
            <Divider />
            <Table
              dataSource={debts}
              columns={debtColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>

          <Title level={3}>债务整合方案</Title>
          <Row gutter={[16, 16]}>
            {consolidationOptions.map(option => (
              <Col xs={24} md={12} lg={12} key={option.id}>
                <Card
                  title={option.name}
                  extra={<Tag color={getRiskLevelColor(option.riskLevel)}>{getRiskLevelText(option.riskLevel)}</Tag>}
                  className="consolidation-option-card"
                  actions={[
                    <Button type="primary" onClick={() => handleSelectOption(option)}>
                      查看详情
                    </Button>
                  ]}
                >
                  <Paragraph>{option.description}</Paragraph>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Statistic
                        title="整合后月还款"
                        value={option.monthlyPayment}
                        prefix={<DollarOutlined />}
                        precision={2}
                        suffix="元"
                      />
                    </Col>
                    <Col span={12}>
                      <Statistic
                        title="整合后利率"
                        value={option.interestRate}
                        prefix={<PercentageOutlined />}
                        precision={2}
                        suffix="%"
                      />
                    </Col>
                  </Row>
                  {option.savings > 0 && (
                    <Alert
                      message={`预计节省: ¥${option.savings.toFixed(2)}`}
                      type="success"
                      showIcon
                      style={{ marginTop: 16 }}
                    />
                  )}
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}

      <Modal
        title={selectedOption ? selectedOption.name : ''}
        visible={modalVisible}
        onCancel={handleModalClose}
        footer={null}
        width={800}
      >
        {selectedOption && (
          <>
            <Paragraph>{selectedOption.description}</Paragraph>
            
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="整合金额"
                  value={selectedOption.totalAmount}
                  prefix={<DollarOutlined />}
                  precision={2}
                  suffix="元"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="月还款额"
                  value={selectedOption.monthlyPayment}
                  prefix={<DollarOutlined />}
                  precision={2}
                  suffix="元"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="年利率"
                  value={selectedOption.interestRate}
                  prefix={<PercentageOutlined />}
                  precision={2}
                  suffix="%"
                />
              </Col>
            </Row>
            
            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col span={8}>
                <Statistic
                  title="还款期限"
                  value={selectedOption.term}
                  suffix="个月"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="总利息"
                  value={selectedOption.totalInterest}
                  prefix={<DollarOutlined />}
                  precision={2}
                  suffix="元"
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="预计节省"
                  value={selectedOption.savings}
                  prefix={<DollarOutlined />}
                  precision={2}
                  suffix="元"
                  valueStyle={{ color: '#3f8600' }}
                />
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={16}>
              <Col span={12}>
                <Title level={5}>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} /> 优点
                </Title>
                <List
                  size="small"
                  dataSource={selectedOption.pros}
                  renderItem={item => <List.Item>{item}</List.Item>}
                />
              </Col>
              <Col span={12}>
                <Title level={5}>
                  <ExclamationCircleOutlined style={{ color: '#faad14' }} /> 缺点
                </Title>
                <List
                  size="small"
                  dataSource={selectedOption.cons}
                  renderItem={item => <List.Item>{item}</List.Item>}
                />
              </Col>
            </Row>
            
            <Divider />
            
            <Title level={5}>
              <InfoCircleOutlined /> 适用人群
            </Title>
            <Paragraph>{selectedOption.suitableFor}</Paragraph>
            
            <Title level={5}>
              <CalculatorOutlined /> 实施步骤
            </Title>
            <Timeline>
              {selectedOption.steps.map((step, index) => (
                <Timeline.Item key={index}>{step}</Timeline.Item>
              ))}
            </Timeline>
            
            <Divider />
            
            <Title level={5}>申请债务整合</Title>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleFormSubmit}
            >
              <Form.Item
                name="name"
                label="姓名"
                rules={[{ required: true, message: '请输入您的姓名' }]}
              >
                <Input placeholder="请输入您的姓名" />
              </Form.Item>
              
              <Form.Item
                name="phone"
                label="联系电话"
                rules={[
                  { required: true, message: '请输入您的联系电话' },
                  { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' }
                ]}
              >
                <Input placeholder="请输入您的联系电话" />
              </Form.Item>
              
              <Form.Item
                name="email"
                label="电子邮箱"
                rules={[
                  { required: true, message: '请输入您的电子邮箱' },
                  { type: 'email', message: '请输入有效的电子邮箱' }
                ]}
              >
                <Input placeholder="请输入您的电子邮箱" />
              </Form.Item>
              
              <Form.Item
                name="income"
                label="月收入"
                rules={[{ required: true, message: '请输入您的月收入' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入您的月收入"
                  formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/¥\s?|(,*)/g, '')}
                  min={0}
                />
              </Form.Item>
              
              <Form.Item
                name="option"
                label="选择的方案"
                initialValue={selectedOption.name}
              >
                <Input disabled />
              </Form.Item>
              
              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  提交申请
                </Button>
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default DebtConsolidation;