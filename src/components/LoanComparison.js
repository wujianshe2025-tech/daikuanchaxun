import React, { useState } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Space, 
  Tag, 
  Typography, 
  Row, 
  Col, 
  Divider, 
  Alert, 
  InputNumber, 
  Input,
  Select, 
  Form, 
  Modal, 
  Statistic, 
  Progress 
} from 'antd';
import { 
  PlusOutlined, 
  DeleteOutlined, 
  SwapOutlined, 
  CalculatorOutlined,
  TrophyOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { calculateAPR, assessRisk } from '../utils/calculations';
import './LoanComparison.css';

const { Title, Paragraph } = Typography;
const { Option } = Select;

const LoanComparison = () => {
  const [loans, setLoans] = useState([]);
  const [compareModalVisible, setCompareModalVisible] = useState(false);
  const [selectedLoanIds, setSelectedLoanIds] = useState([]);
  const [form] = Form.useForm();

  // 添加贷款
  const handleAddLoan = (values) => {
    const apr = calculateAPR(values.amount, values.monthlyPayment, values.periods);
    const risk = assessRisk(apr);
    
    const newLoan = {
      id: Date.now(),
      ...values,
      apr,
      risk,
      totalInterest: (values.monthlyPayment * values.periods) - values.amount,
      createdAt: new Date().toISOString()
    };
    
    setLoans([...loans, newLoan]);
    form.resetFields();
  };

  // 删除贷款
  const handleDeleteLoan = (id) => {
    setLoans(loans.filter(loan => loan.id !== id));
  };

  // 选择贷款进行比较
  const handleSelectLoan = (loanId, checked) => {
    if (checked) {
      setSelectedLoanIds([...selectedLoanIds, loanId]);
    } else {
      setSelectedLoanIds(selectedLoanIds.filter(id => id !== loanId));
    }
  };

  // 全选/取消全选
  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedLoanIds(loans.map(loan => loan.id));
    } else {
      setSelectedLoanIds([]);
    }
  };

  // 获取选中的贷款
  const getSelectedLoans = () => {
    return loans.filter(loan => selectedLoanIds.includes(loan.id));
  };

  // 找出最佳贷款（最低APR）
  const getBestLoan = () => {
    if (loans.length === 0) return null;
    return loans.reduce((best, current) => 
      current.apr < best.apr ? current : best
    );
  };

  // 表格列定义
  const columns = [
    {
      title: '选择',
      dataIndex: 'id',
      key: 'select',
      render: (_, record) => (
        <input
          type="checkbox"
          checked={selectedLoanIds.includes(record.id)}
          onChange={(e) => handleSelectLoan(record.id, e.target.checked)}
        />
      )
    },
    {
      title: '贷款机构',
      dataIndex: 'lender',
      key: 'lender',
    },
    {
      title: '贷款金额（元）',
      dataIndex: 'amount',
      key: 'amount',
      render: (text) => `¥${parseFloat(text).toLocaleString()}`,
      sorter: (a, b) => parseFloat(a.amount) - parseFloat(b.amount),
    },
    {
      title: '期限（月）',
      dataIndex: 'periods',
      key: 'periods',
      sorter: (a, b) => parseInt(a.periods) - parseInt(b.periods),
    },
    {
      title: '月还款额（元）',
      dataIndex: 'monthlyPayment',
      key: 'monthlyPayment',
      render: (text) => `¥${parseFloat(text).toLocaleString()}`,
      sorter: (a, b) => parseFloat(a.monthlyPayment) - parseFloat(b.monthlyPayment),
    },
    {
      title: '年化利率（%）',
      dataIndex: 'apr',
      key: 'apr',
      render: (text) => (
        <Typography.Text type={text > 24 ? 'danger' : text > 14.6 ? 'warning' : 'success'}>
          {text.toFixed(2)}%
        </Typography.Text>
      ),
      sorter: (a, b) => parseFloat(a.apr) - parseFloat(b.apr),
    },
    {
      title: '总利息（元）',
      dataIndex: 'totalInterest',
      key: 'totalInterest',
      render: (text) => `¥${parseFloat(text).toLocaleString()}`,
      sorter: (a, b) => parseFloat(a.totalInterest) - parseFloat(b.totalInterest),
    },
    {
      title: '风险等级',
      dataIndex: 'risk',
      key: 'risk',
      render: (risk) => (
        <Tag color={risk.level === 'high' ? 'red' : risk.level === 'medium' ? 'orange' : 'green'}>
          {risk.level === 'high' ? '高风险' : risk.level === 'medium' ? '中风险' : '低风险'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="text" 
          danger 
          icon={<DeleteOutlined />} 
          onClick={() => handleDeleteLoan(record.id)}
        >
          删除
        </Button>
      ),
    },
  ];

  // 比较表格列定义
  const selectedLoans = getSelectedLoans();
  const compareColumns = [
    {
      title: '比较项',
      dataIndex: 'item',
      key: 'item',
      fixed: 'left',
      width: 150,
    },
    ...selectedLoans.map((loan, index) => ({
      title: `贷款 ${index + 1}`,
      dataIndex: `loan${loan.id}`,
      key: `loan${loan.id}`,
      render: (_, record) => {
        const value = record[`loan${loan.id}`];
        if (record.type === 'text') {
          return value;
        } else if (record.type === 'currency') {
          return `¥${parseFloat(value).toLocaleString()}`;
        } else if (record.type === 'percentage') {
          return (
            <Typography.Text type={value > 24 ? 'danger' : value > 14.6 ? 'warning' : 'success'}>
              {value.toFixed(2)}%
            </Typography.Text>
          );
        } else if (record.type === 'risk') {
          return (
            <Tag color={value.level === 'high' ? 'red' : value.level === 'medium' ? 'orange' : 'green'}>
              {value.level === 'high' ? '高风险' : value.level === 'medium' ? '中风险' : '低风险'}
            </Tag>
          );
        } else if (record.type === 'highlight') {
          const isBest = record.best === loan.id;
          return isBest ? (
            <Tag color="green" icon={<TrophyOutlined />}>最佳</Tag>
          ) : (
            <span>{value}</span>
          );
        }
        return value;
      },
    })),
  ];

  // 生成比较数据
  const getCompareData = () => {
    const selectedLoans = getSelectedLoans();
    if (selectedLoans.length === 0) return [];

    // 找出各项最佳值
    const lowestApr = selectedLoans.length > 0 ? Math.min(...selectedLoans.map(loan => loan.apr)) : 0;
    const lowestTotalInterest = selectedLoans.length > 0 ? Math.min(...selectedLoans.map(loan => loan.totalInterest)) : 0;
    const lowestMonthlyPayment = selectedLoans.length > 0 ? Math.min(...selectedLoans.map(loan => parseFloat(loan.monthlyPayment))) : 0;

    return [
      {
        key: 'lender',
        item: '贷款机构',
        type: 'text',
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = loan.lender;
          return obj;
        }, {}),
      },
      {
        key: 'amount',
        item: '贷款金额',
        type: 'currency',
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = loan.amount;
          return obj;
        }, {}),
      },
      {
        key: 'periods',
        item: '贷款期限',
        type: 'text',
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = `${loan.periods} 个月`;
          return obj;
        }, {}),
      },
      {
        key: 'monthlyPayment',
        item: '月还款额',
        type: 'highlight',
        best: selectedLoans.find(loan => parseFloat(loan.monthlyPayment) === lowestMonthlyPayment)?.id,
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = `¥${parseFloat(loan.monthlyPayment).toLocaleString()}`;
          return obj;
        }, {}),
      },
      {
        key: 'apr',
        item: '年化利率',
        type: 'highlight',
        best: selectedLoans.find(loan => loan.apr === lowestApr)?.id,
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = loan.apr;
          return obj;
        }, {}),
      },
      {
        key: 'totalInterest',
        item: '总利息',
        type: 'highlight',
        best: selectedLoans.find(loan => loan.totalInterest === lowestTotalInterest)?.id,
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = loan.totalInterest;
          return obj;
        }, {}),
      },
      {
        key: 'totalPayment',
        item: '总还款额',
        type: 'currency',
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = parseFloat(loan.monthlyPayment) * parseInt(loan.periods);
          return obj;
        }, {}),
      },
      {
        key: 'risk',
        item: '风险等级',
        type: 'risk',
        ...selectedLoans.reduce((obj, loan) => {
          obj[`loan${loan.id}`] = loan.risk;
          return obj;
        }, {}),
      },
    ];
  };

  const bestLoan = getBestLoan();
  
  // 计算选中贷款的最佳值，用于对比总结
  const selectedLoans = getSelectedLoans();
  const lowestApr = selectedLoans.length > 0 ? Math.min(...selectedLoans.map(loan => loan.apr)) : 0;
  const lowestTotalInterest = selectedLoans.length > 0 ? Math.min(...selectedLoans.map(loan => loan.totalInterest)) : 0;
  const lowestMonthlyPayment = selectedLoans.length > 0 ? Math.min(...selectedLoans.map(loan => parseFloat(loan.monthlyPayment))) : 0;

  return (
    <div className="loan-comparison-container">
      <Card className="comparison-card">
        <Title level={2}>
          <SwapOutlined /> 贷款对比
        </Title>
        <Paragraph type="secondary">
          添加多个贷款产品进行比较，帮助您选择最适合的贷款方案。
        </Paragraph>

        {bestLoan && (
          <Alert
            message="最佳贷款推荐"
            description={`根据当前对比结果，${bestLoan.lender}的贷款产品年化利率最低，为${bestLoan.apr.toFixed(2)}%`}
            type="success"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Divider>添加贷款产品</Divider>
        
        <Form
          form={form}
          layout="inline"
          onFinish={handleAddLoan}
          style={{ marginBottom: 24 }}
        >
          <Form.Item
            name="lender"
            rules={[{ required: true, message: '请输入贷款机构' }]}
          >
            <Input placeholder="贷款机构" style={{ width: 150 }} />
          </Form.Item>
          
          <Form.Item
            name="amount"
            rules={[{ required: true, message: '请输入贷款金额' }]}
          >
            <InputNumber
              placeholder="贷款金额"
              style={{ width: 150 }}
              min={0}
              precision={2}
              formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value.replace(/¥\s?|(,*)/g, '')}
            />
          </Form.Item>
          
          <Form.Item
            name="periods"
            rules={[{ required: true, message: '请输入贷款期限' }]}
          >
            <InputNumber
              placeholder="期限(月)"
              style={{ width: 120 }}
              min={1}
              precision={0}
            />
          </Form.Item>
          
          <Form.Item
            name="monthlyPayment"
            rules={[{ required: true, message: '请输入月还款额' }]}
          >
            <InputNumber
              placeholder="月还款额"
              style={{ width: 150 }}
              min={0}
              precision={2}
              formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value.replace(/¥\s?|(,*)/g, '')}
            />
          </Form.Item>
          
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
              添加贷款
            </Button>
          </Form.Item>
        </Form>

        <Divider>贷款列表</Divider>

        <div className="table-controls">
          <Space>
            <Button
              type="primary"
              disabled={selectedLoanIds.length < 2}
              onClick={() => setCompareModalVisible(true)}
              icon={<SwapOutlined />}
            >
              比较选中的贷款 ({selectedLoanIds.length})
            </Button>
            
            <Button onClick={() => handleSelectAll(true)}>
              全选
            </Button>
            
            <Button onClick={() => handleSelectAll(false)}>
              取消全选
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={loans}
          rowKey="id"
          pagination={false}
          style={{ marginTop: 16 }}
        />

        <Modal
          title="贷款产品对比"
          visible={compareModalVisible}
          onCancel={() => setCompareModalVisible(false)}
          footer={[
            <Button key="back" onClick={() => setCompareModalVisible(false)}>
              关闭
            </Button>,
          ]}
          width={800}
        >
          <Table
            columns={compareColumns}
            dataSource={getCompareData()}
            pagination={false}
            size="small"
          />
          
          <Divider>对比总结</Divider>
          
          <Row gutter={16}>
            <Col span={8}>
              <Statistic
                title="最低年化利率"
                value={lowestApr}
                precision={2}
                suffix="%"
                valueStyle={{ color: '#3f8600' }}
                prefix={<TrophyOutlined />}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="最低月还款额"
                value={lowestMonthlyPayment}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#3f8600' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="最少总利息"
                value={lowestTotalInterest}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#3f8600' }}
              />
            </Col>
          </Row>
          
          <Alert
            message="选择建议"
            description="请综合考虑年化利率、月还款额和总利息，选择最适合您当前财务状况的贷款产品。低利率但长期限的贷款可能总利息更高，而高月还款额的贷款可能增加您的还款压力。"
            type="info"
            showIcon
            style={{ marginTop: 16 }}
          />
        </Modal>
      </Card>
    </div>
  );
};

export default LoanComparison;