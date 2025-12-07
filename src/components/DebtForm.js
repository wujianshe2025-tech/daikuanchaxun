import React, { useState } from 'react';
import { Form, Input, InputNumber, Button, Card, Typography, Alert, Divider, DatePicker, Select } from 'antd';
import { CalculatorOutlined, WarningOutlined } from '@ant-design/icons';
import { calculateAPR, assessRisk, calculateTotalPayment, calculateTotalInterest } from '../utils/calculations';

const { Title, Text } = Typography;
const { Option } = Select;

const DebtForm = ({ onAddDebt }) => {
  const [form] = Form.useForm();
  const [calculatedAPR, setCalculatedAPR] = useState(0);
  const [riskAssessment, setRiskAssessment] = useState(null);
  const [totalPayment, setTotalPayment] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);

  const handleValuesChange = (changedValues, allValues) => {
    // 当必要字段都有值时，计算APR和风险
    if (allValues.amount && allValues.monthlyPayment && allValues.periods) {
      const apr = calculateAPR(allValues.amount, allValues.monthlyPayment, allValues.periods);
      const risk = assessRisk(apr);
      const totalPay = calculateTotalPayment(allValues.monthlyPayment, allValues.periods);
      const totalInt = calculateTotalInterest(allValues.amount, allValues.monthlyPayment, allValues.periods);
      
      setCalculatedAPR(apr);
      setRiskAssessment(risk);
      setTotalPayment(totalPay);
      setTotalInterest(totalInt);
    } else {
      setCalculatedAPR(0);
      setRiskAssessment(null);
      setTotalPayment(0);
      setTotalInterest(0);
    }
  };

  const onFinish = (values) => {
    onAddDebt(values);
    form.resetFields();
    setCalculatedAPR(0);
    setRiskAssessment(null);
    setTotalPayment(0);
    setTotalInterest(0);
  };

  return (
    <Card title="添加贷款信息" className="debt-form-card">
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        onValuesChange={handleValuesChange}
      >
        <Form.Item
          name="lender"
          label="贷款机构"
          rules={[{ required: true, message: '请输入贷款机构名称' }]}
        >
          <Input placeholder="例如：XX银行、XX金融公司" />
        </Form.Item>

        <Form.Item
          name="loanType"
          label="贷款类型"
          rules={[{ required: true, message: '请选择贷款类型' }]}
        >
          <Select placeholder="请选择贷款类型">
            <Option value="mortgage">房贷</Option>
            <Option value="car">车贷</Option>
            <Option value="consumer">消费贷</Option>
            <Option value="credit">信用卡分期</Option>
            <Option value="personal">个人借贷</Option>
            <Option value="online">网贷</Option>
            <Option value="other">其他</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="amount"
          label="贷款金额 (元)"
          rules={[{ required: true, message: '请输入贷款金额' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="请输入贷款总额"
            min={0}
            precision={2}
            formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={value => value.replace(/¥\s?|(,*)/g, '')}
          />
        </Form.Item>

        <Form.Item
          name="monthlyPayment"
          label="每期还款金额 (元)"
          rules={[{ required: true, message: '请输入每期还款金额' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="请输入每期还款金额"
            min={0}
            precision={2}
            formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={value => value.replace(/¥\s?|(,*)/g, '')}
          />
        </Form.Item>

        <Form.Item
          name="periods"
          label="还款期数 (月)"
          rules={[{ required: true, message: '请输入还款期数' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="请输入还款期数"
            min={1}
            precision={0}
          />
        </Form.Item>

        <Form.Item
          name="startDate"
          label="贷款开始日期"
        >
          <DatePicker style={{ width: '100%' }} placeholder="请选择贷款开始日期" />
        </Form.Item>

        <Form.Item
          name="notes"
          label="备注"
        >
          <Input.TextArea rows={3} placeholder="可添加其他相关信息" />
        </Form.Item>

        {calculatedAPR > 0 && (
          <>
            <Divider />
            <Card size="small" title="贷款分析结果" className="analysis-card">
              <div className="analysis-row">
                <Text strong>年化利率 (APR): </Text>
                <Text style={{ color: riskAssessment.color, fontSize: '18px', fontWeight: 'bold' }}>
                  {calculatedAPR}%
                </Text>
              </div>
              
              <div className="analysis-row">
                <Text strong>风险等级: </Text>
                <Text style={{ color: riskAssessment.color, fontWeight: 'bold' }}>
                  {riskAssessment.text}
                </Text>
              </div>
              
              <div className="analysis-row">
                <Text strong>总还款额: </Text>
                <Text>¥{totalPayment.toFixed(2)}</Text>
              </div>
              
              <div className="analysis-row">
                <Text strong>总利息: </Text>
                <Text>¥{totalInterest.toFixed(2)}</Text>
              </div>
              
              {riskAssessment.level === 'high' && (
                <Alert
                  message="高风险警告"
                  description={riskAssessment.description}
                  type="error"
                  showIcon
                  icon={<WarningOutlined />}
                  style={{ marginTop: 16 }}
                />
              )}
              
              {riskAssessment.level === 'medium' && (
                <Alert
                  message="风险提示"
                  description={riskAssessment.description}
                  type="warning"
                  showIcon
                  style={{ marginTop: 16 }}
                />
              )}
              
              <div style={{ marginTop: 16 }}>
                <Text type="secondary">{riskAssessment.legalBasis}</Text>
              </div>
            </Card>
            <Divider />
          </>
        )}

        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<CalculatorOutlined />} size="large">
            添加贷款记录
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default DebtForm;