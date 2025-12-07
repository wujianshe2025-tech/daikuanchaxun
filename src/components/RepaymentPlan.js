import React, { useState, useEffect } from 'react';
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
  DatePicker, 
  Modal, 
  Statistic, 
  Progress, 
  List,
  Checkbox,
  Form,
  Tooltip,
  Badge
} from 'antd';
import { 
  CalendarOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  ExclamationCircleOutlined,
  BellOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined
} from '@ant-design/icons';
import { calculateAPR, assessRisk } from '../utils/calculations';
import { loadRepaymentPlans, saveRepaymentPlans } from '../utils/storage';
import './RepaymentPlan.css';
import moment from 'moment';

const { Title, Paragraph, Text } = Typography;
const { RangePicker } = DatePicker;

const RepaymentPlan = () => {
  const [repaymentPlans, setRepaymentPlans] = useState([]);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();

  useEffect(() => {
    const savedPlans = loadRepaymentPlans();
    setRepaymentPlans(savedPlans);
  }, []);

  // 添加还款计划
  const handleAddPlan = (values) => {
    const { loanName, amount, apr, startDate, endDate, monthlyPayment } = values;
    
    const newPlan = {
      id: Date.now(),
      loanName,
      amount: parseFloat(amount),
      apr: parseFloat(apr),
      startDate: startDate.format('YYYY-MM-DD'),
      endDate: endDate.format('YYYY-MM-DD'),
      monthlyPayment: parseFloat(monthlyPayment),
      totalPayment: parseFloat(monthlyPayment) * Math.ceil(moment(endDate).diff(moment(startDate), 'months', true)),
      totalInterest: 0,
      paidAmount: 0,
      paidCount: 0,
      totalCount: Math.ceil(moment(endDate).diff(moment(startDate), 'months', true)),
      payments: [],
      reminderEnabled: true,
      createdAt: new Date().toISOString()
    };
    
    // 计算总利息
    newPlan.totalInterest = newPlan.totalPayment - newPlan.amount;
    
    // 生成还款计划
    generatePaymentSchedule(newPlan);
    
    const updatedPlans = [...repaymentPlans, newPlan];
    setRepaymentPlans(updatedPlans);
    saveRepaymentPlans(updatedPlans);
    
    setAddModalVisible(false);
    form.resetFields();
  };

  // 编辑还款计划
  const handleEditPlan = (values) => {
    const updatedPlans = repaymentPlans.map(plan => {
      if (plan.id === currentPlan.id) {
        return {
          ...plan,
          ...values,
          startDate: values.startDate.format('YYYY-MM-DD'),
          endDate: values.endDate.format('YYYY-MM-DD'),
          monthlyPayment: parseFloat(values.monthlyPayment),
          totalPayment: parseFloat(values.monthlyPayment) * Math.ceil(moment(values.endDate).diff(moment(values.startDate), 'months', true)),
          totalCount: Math.ceil(moment(values.endDate).diff(moment(values.startDate), 'months', true))
        };
      }
      return plan;
    });
    
    // 重新计算还款计划
    const updatedPlan = updatedPlans.find(plan => plan.id === currentPlan.id);
    updatedPlan.totalInterest = updatedPlan.totalPayment - updatedPlan.amount;
    generatePaymentSchedule(updatedPlan);
    
    setRepaymentPlans(updatedPlans);
    saveRepaymentPlans(updatedPlans);
    
    setEditModalVisible(false);
    editForm.resetFields();
  };

  // 生成还款计划表
  const generatePaymentSchedule = (plan) => {
    const payments = [];
    const startDate = moment(plan.startDate);
    const endDate = moment(plan.endDate);
    const months = Math.ceil(endDate.diff(startDate, 'months', true));
    
    for (let i = 0; i < months; i++) {
      const paymentDate = moment(startDate).add(i, 'months');
      payments.push({
        id: `${plan.id}-${i}`,
        date: paymentDate.format('YYYY-MM-DD'),
        amount: plan.monthlyPayment,
        paid: false,
        paidDate: null,
        overdue: moment().isAfter(paymentDate) && !plan.payments.find(p => p.id === `${plan.id}-${i}`)?.paid
      });
    }
    
    plan.payments = payments;
  };

  // 删除还款计划
  const handleDeletePlan = (id) => {
    const updatedPlans = repaymentPlans.filter(plan => plan.id !== id);
    setRepaymentPlans(updatedPlans);
    saveRepaymentPlans(updatedPlans);
  };

  // 打开编辑窗口
  const openEditModal = (plan) => {
    setCurrentPlan(plan);
    editForm.setFieldsValue({
      loanName: plan.loanName,
      amount: plan.amount,
      apr: plan.apr,
      startDate: moment(plan.startDate),
      endDate: moment(plan.endDate),
      monthlyPayment: plan.monthlyPayment
    });
    setEditModalVisible(true);
  };

  // 标记还款为已付
  const markPaymentAsPaid = (planId, paymentId) => {
    const updatedPlans = repaymentPlans.map(plan => {
      if (plan.id === planId) {
        const updatedPayments = plan.payments.map(payment => {
          if (payment.id === paymentId) {
            return {
              ...payment,
              paid: true,
              paidDate: moment().format('YYYY-MM-DD'),
              overdue: false
            };
          }
          return payment;
        });
        
        const paidCount = updatedPayments.filter(p => p.paid).length;
        const paidAmount = updatedPayments.reduce((sum, p) => p.paid ? sum + p.amount : sum, 0);
        
        return {
          ...plan,
          payments: updatedPayments,
          paidCount,
          paidAmount
        };
      }
      return plan;
    });
    
    setRepaymentPlans(updatedPlans);
    saveRepaymentPlans(updatedPlans);
  };

  // 切换提醒状态
  const toggleReminder = (planId) => {
    const updatedPlans = repaymentPlans.map(plan => {
      if (plan.id === planId) {
        return {
          ...plan,
          reminderEnabled: !plan.reminderEnabled
        };
      }
      return plan;
    });
    
    setRepaymentPlans(updatedPlans);
    saveRepaymentPlans(updatedPlans);
  };

  // 获取即将到期的还款
  const getUpcomingPayments = () => {
    const upcoming = [];
    const today = moment();
    
    repaymentPlans.forEach(plan => {
      plan.payments.forEach(payment => {
        if (!payment.paid) {
          const paymentDate = moment(payment.date);
          const daysUntil = paymentDate.diff(today, 'days');
          
          if (daysUntil >= 0 && daysUntil <= 7) {
            upcoming.push({
              ...payment,
              planName: plan.loanName,
              planId: plan.id,
              daysUntil
            });
          }
        }
      });
    });
    
    return upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
  };

  // 获取逾期还款
  const getOverduePayments = () => {
    const overdue = [];
    
    repaymentPlans.forEach(plan => {
      plan.payments.forEach(payment => {
        if (payment.overdue) {
          overdue.push({
            ...payment,
            planName: plan.loanName,
            planId: plan.id
          });
        }
      });
    });
    
    return overdue.sort((a, b) => moment(b.date).diff(moment(a.date)));
  };

  // 表格列定义
  const columns = [
    {
      title: '贷款名称',
      dataIndex: 'loanName',
      key: 'loanName',
    },
    {
      title: '贷款金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (text) => `¥${parseFloat(text).toLocaleString()}`,
    },
    {
      title: '年化利率',
      dataIndex: 'apr',
      key: 'apr',
      render: (text) => `${parseFloat(text).toFixed(2)}%`,
    },
    {
      title: '月还款额',
      dataIndex: 'monthlyPayment',
      key: 'monthlyPayment',
      render: (text) => `¥${parseFloat(text).toLocaleString()}`,
    },
    {
      title: '还款进度',
      key: 'progress',
      render: (_, record) => (
        <div style={{ width: 150 }}>
          <Progress 
            percent={Math.round((record.paidCount / record.totalCount) * 100)} 
            size="small" 
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.paidCount}/{record.totalCount} 期
          </Text>
        </div>
      ),
    },
    {
      title: '已还金额',
      dataIndex: 'paidAmount',
      key: 'paidAmount',
      render: (text, record) => (
        <Text type={text > 0 ? 'success' : 'secondary'}>
          ¥{parseFloat(text).toLocaleString()}
        </Text>
      ),
    },
    {
      title: '提醒',
      key: 'reminder',
      render: (_, record) => (
        <Checkbox 
          checked={record.reminderEnabled}
          onChange={() => toggleReminder(record.id)}
        />
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>
          <Button 
            type="text" 
            danger 
            icon={<DeleteOutlined />} 
            onClick={() => handleDeletePlan(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 还款详情表格列
  const paymentColumns = [
    {
      title: '还款日期',
      dataIndex: 'date',
      key: 'date',
      render: (text) => moment(text).format('YYYY-MM-DD'),
    },
    {
      title: '还款金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (text) => `¥${parseFloat(text).toLocaleString()}`,
    },
    {
      title: '状态',
      key: 'status',
      render: (_, record) => {
        if (record.paid) {
          return (
            <Tag color="green" icon={<CheckCircleOutlined />}>
              已还
            </Tag>
          );
        } else if (record.overdue) {
          return (
            <Tag color="red" icon={<ExclamationCircleOutlined />}>
              逾期
            </Tag>
          );
        } else {
          return (
            <Tag color="blue" icon={<ClockCircleOutlined />}>
              待还
            </Tag>
          );
        }
      },
    },
    {
      title: '实际还款日期',
      dataIndex: 'paidDate',
      key: 'paidDate',
      render: (text) => text ? moment(text).format('YYYY-MM-DD') : '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        !record.paid && (
          <Button 
            type="primary" 
            size="small"
            onClick={() => markPaymentAsPaid(record.planId, record.id)}
          >
            标记为已还
          </Button>
        )
      ),
    },
  ];

  const upcomingPayments = getUpcomingPayments();
  const overduePayments = getOverduePayments();

  return (
    <div className="repayment-plan-container">
      <Card className="plan-card">
        <Title level={2}>
          <CalendarOutlined /> 还款计划管理
        </Title>
        <Paragraph type="secondary">
          管理您的还款计划，跟踪还款进度，设置还款提醒。
        </Paragraph>

        {overduePayments.length > 0 && (
          <Alert
            message={`您有 ${overduePayments.length} 笔逾期还款`}
            description="请尽快处理逾期还款，以免影响您的信用记录"
            type="error"
            showIcon
            style={{ marginBottom: 24 }}
            action={
              <Button size="small" danger>
                立即查看
              </Button>
            }
          />
        )}

        {upcomingPayments.length > 0 && (
          <Alert
            message={`您有 ${upcomingPayments.length} 笔还款即将到期`}
            description="未来7天内到期的还款，请提前做好准备"
            type="warning"
            showIcon
            style={{ marginBottom: 24 }}
            action={
              <Button size="small" type="primary">
                查看详情
              </Button>
            }
          />
        )}

        <Row gutter={[16, 16]} className="stats-row">
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="总还款金额"
                value={repaymentPlans.reduce((sum, plan) => sum + plan.totalPayment, 0)}
                precision={2}
                valueStyle={{ color: '#cf1322' }}
                prefix="¥"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="已还金额"
                value={repaymentPlans.reduce((sum, plan) => sum + plan.paidAmount, 0)}
                precision={2}
                valueStyle={{ color: '#3f8600' }}
                prefix="¥"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic
                title="剩余还款"
                value={repaymentPlans.reduce((sum, plan) => sum + (plan.totalPayment - plan.paidAmount), 0)}
                precision={2}
                valueStyle={{ color: '#1890ff' }}
                prefix="¥"
              />
            </Card>
          </Col>
        </Row>

        <Divider>还款计划列表</Divider>

        <div className="table-controls">
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setAddModalVisible(true)}
          >
            添加还款计划
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={repaymentPlans}
          rowKey="id"
          pagination={false}
          scroll={{ x: 1000 }}
          style={{ marginTop: 16 }}
          expandable={{
            expandedRowRender: record => (
              <div className="payment-details">
                <Title level={5}>还款详情</Title>
                <Table
                  columns={paymentColumns}
                  dataSource={record.payments}
                  rowKey="id"
                  pagination={{ pageSize: 5 }}
                  size="small"
                />
              </div>
            ),
            rowExpandable: record => record.payments && record.payments.length > 0,
          }}
        />

        <Modal
          title="添加还款计划"
          visible={addModalVisible}
          onCancel={() => setAddModalVisible(false)}
          footer={null}
          width={600}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleAddPlan}
          >
            <Form.Item
              name="loanName"
              label="贷款名称"
              rules={[{ required: true, message: '请输入贷款名称' }]}
            >
              <Input placeholder="例如：房屋贷款" />
            </Form.Item>
            
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="amount"
                  label="贷款金额"
                  rules={[{ required: true, message: '请输入贷款金额' }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    precision={2}
                    formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => value.replace(/¥\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="apr"
                  label="年化利率(%)"
                  rules={[{ required: true, message: '请输入年化利率' }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    precision={2}
                    formatter={value => `${value}%`}
                    parser={value => value.replace('%', '')}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Form.Item
              name="dateRange"
              label="还款期限"
              rules={[{ required: true, message: '请选择还款期限' }]}
            >
              <RangePicker style={{ width: '100%' }} />
            </Form.Item>
            
            <Form.Item
              name="monthlyPayment"
              label="月还款额"
              rules={[{ required: true, message: '请输入月还款额' }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                precision={2}
                formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value.replace(/¥\s?|(,*)/g, '')}
              />
            </Form.Item>
            
            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                添加计划
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          title="编辑还款计划"
          visible={editModalVisible}
          onCancel={() => setEditModalVisible(false)}
          footer={null}
          width={600}
        >
          <Form
            form={editForm}
            layout="vertical"
            onFinish={handleEditPlan}
          >
            <Form.Item
              name="loanName"
              label="贷款名称"
              rules={[{ required: true, message: '请输入贷款名称' }]}
            >
              <Input placeholder="例如：房屋贷款" />
            </Form.Item>
            
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="amount"
                  label="贷款金额"
                  rules={[{ required: true, message: '请输入贷款金额' }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    precision={2}
                    formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => value.replace(/¥\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="apr"
                  label="年化利率(%)"
                  rules={[{ required: true, message: '请输入年化利率' }]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    precision={2}
                    formatter={value => `${value}%`}
                    parser={value => value.replace('%', '')}
                  />
                </Form.Item>
              </Col>
            </Row>
            
            <Form.Item
              name="dateRange"
              label="还款期限"
              rules={[{ required: true, message: '请选择还款期限' }]}
            >
              <RangePicker style={{ width: '100%' }} />
            </Form.Item>
            
            <Form.Item
              name="monthlyPayment"
              label="月还款额"
              rules={[{ required: true, message: '请输入月还款额' }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                precision={2}
                formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value.replace(/¥\s?|(,*)/g, '')}
              />
            </Form.Item>
            
            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                保存修改
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default RepaymentPlan;