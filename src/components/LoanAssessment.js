import React, { useState } from 'react';
import { 
  Card, 
  Form, 
  Input, 
  InputNumber, 
  Button, 
  Upload, 
  Select, 
  Alert, 
  Divider, 
  Row, 
  Col, 
  Tag, 
  Typography, 
  Space,
  Modal,
  Result,
  List,
  Statistic,
  Progress,
  Timeline,
  Checkbox
} from 'antd';
import { 
  InboxOutlined, 
  UploadOutlined, 
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
  FileTextOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
import { advancedRiskAssessment, identifyLoanTraps, generateRiskReport } from '../utils/advancedRiskAssessment';
import './LoanAssessment.css';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Dragger } = Upload;

const LoanAssessment = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [loanTraps, setLoanTraps] = useState([]);
  const [reportVisible, setReportVisible] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [contractText, setContractText] = useState('');

  // 处理文件上传
  const handleUploadChange = (info) => {
    setFileList(info.fileList.slice(-1)); // 只保留最新上传的文件
  };

  // 处理文件内容
  const handleFileContent = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setContractText(e.target.result);
    };
    reader.readAsText(file);
    return false; // 阻止自动上传
  };

  // 提交评估
  const handleSubmit = async (values) => {
    setLoading(true);
    
    try {
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 执行风险评估
      const assessment = advancedRiskAssessment(values);
      const traps = identifyLoanTraps(values);
      const report = generateRiskReport(values, assessment, traps);
      
      setAssessmentResult(assessment);
      setLoanTraps(traps);
      
      // 显示评估结果
      Modal.info({
        title: '贷款评估结果',
        width: 800,
        content: (
          <div className="assessment-modal">
            <div className="assessment-summary">
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic 
                    title="风险等级" 
                    value={assessment.riskLevel === 'high' ? '高风险' : 
                           assessment.riskLevel === 'medium' ? '中风险' : 
                           assessment.riskLevel === 'low-medium' ? '中低风险' : '低风险'}
                    valueStyle={{ color: assessment.riskColor }}
                    prefix={
                      assessment.riskLevel === 'high' ? <CloseCircleOutlined /> :
                      assessment.riskLevel === 'medium' ? <WarningOutlined /> :
                      <CheckCircleOutlined />
                    }
                  />
                </Col>
                <Col span={8}>
                  <Statistic 
                    title="年化利率" 
                    value={assessment.apr} 
                    suffix="%" 
                    precision={2}
                    valueStyle={{ color: assessment.apr > 24 ? '#ff4d4f' : assessment.apr > 14.6 ? '#faad14' : '#52c41a' }}
                  />
                </Col>
                <Col span={8}>
                  <Statistic 
                    title="风险得分" 
                    value={assessment.riskScore} 
                    suffix="/100"
                    valueStyle={{ color: assessment.riskScore > 50 ? '#ff4d4f' : assessment.riskScore > 20 ? '#faad14' : '#52c41a' }}
                  />
                </Col>
              </Row>
              
              <Divider />
              
              <Alert 
                message={assessment.summary}
                type={assessment.riskLevel === 'high' ? 'error' : 
                      assessment.riskLevel === 'medium' ? 'warning' : 
                      assessment.riskLevel === 'low-medium' ? 'info' : 'success'}
                showIcon
              />
            </div>
            
            <div className="assessment-details">
              <Title level={4}>风险点分析</Title>
              {assessment.risks.length > 0 ? (
                <Timeline>
                  {assessment.risks.map((risk, index) => (
                    <Timeline.Item 
                      key={index}
                      color={risk.level === 'high' ? 'red' : risk.level === 'medium' ? 'orange' : 'blue'}
                      dot={risk.level === 'high' ? <CloseCircleOutlined /> : 
                           risk.level === 'medium' ? <WarningOutlined /> : 
                           <ExclamationCircleOutlined />}
                    >
                      <div className="risk-item">
                        <Title level={5}>{risk.title}</Title>
                        <Paragraph>{risk.description}</Paragraph>
                        <Paragraph type="secondary">
                          <Text strong>法律依据：</Text>{risk.legalBasis}
                        </Paragraph>
                        <Paragraph>
                          <Text strong>建议：</Text>{risk.suggestion}
                        </Paragraph>
                      </div>
                    </Timeline.Item>
                  ))}
                </Timeline>
              ) : (
                <Result
                  status="success"
                  title="未发现明显风险"
                  subTitle="此贷款产品未检测到明显的违规或风险点，但仍建议仔细阅读合同条款。"
                />
              )}
              
              {traps.length > 0 && (
                <>
                  <Title level={4}>常见贷款陷阱识别</Title>
                  <List
                    dataSource={traps}
                    renderItem={item => (
                      <List.Item>
                        <List.Item.Meta
                          avatar={<FileTextOutlined style={{ color: item.risk === 'high' ? '#ff4d4f' : '#faad14' }} />}
                          title={<span style={{ color: item.risk === 'high' ? '#ff4d4f' : '#faad14' }}>{item.type}</span>}
                          description={
                            <div>
                              <Paragraph>{item.description}</Paragraph>
                              <Paragraph type="secondary">示例：{item.example}</Paragraph>
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </>
              )}
            </div>
          </div>
        ),
        okText: '生成详细报告',
        onOk: () => setReportVisible(true)
      });
    } catch (error) {
      console.error('评估失败:', error);
      Modal.error({
        title: '评估失败',
        content: '贷款评估过程中出现错误，请重试。',
      });
    } finally {
      setLoading(false);
    }
  };

  // 重置表单
  const handleReset = () => {
    form.resetFields();
    setAssessmentResult(null);
    setLoanTraps([]);
    setFileList([]);
    setContractText('');
  };

  // 生成报告
  const generateReport = () => {
    if (!assessmentResult) return;
    
    const values = form.getFieldsValue();
    const report = generateRiskReport(values, assessmentResult, loanTraps);
    
    // 创建报告内容
    const reportContent = `
贷款风险评估报告
================

贷款基本信息
------------
贷款机构: ${report.loanInfo.lender || '未知'}
贷款金额: ${report.loanInfo.amount} 元
贷款期限: ${report.loanInfo.periods} 个月
月还款额: ${report.loanInfo.monthlyPayment} 元
年化利率: ${report.loanInfo.apr.toFixed(2)}%

风险评估结果
------------
风险等级: ${report.riskLevel === 'high' ? '高风险' : 
           report.riskLevel === 'medium' ? '中风险' : 
           report.riskLevel === 'low-medium' ? '中低风险' : '低风险'}
风险得分: ${report.riskScore}/100
评估摘要: ${report.summary}

风险点详情
----------
${report.risks.map((risk, index) => `
${index + 1}. ${risk.title}
   风险等级: ${risk.level === 'high' ? '高' : risk.level === 'medium' ? '中' : '低'}
   描述: ${risk.description}
   法律依据: ${risk.legalBasis}
   建议: ${risk.suggestion}
`).join('\n')}

贷款陷阱识别
------------
${report.traps.map((trap, index) => `
${index + 1}. ${trap.type}
   风险等级: ${trap.risk === 'high' ? '高' : '中'}
   描述: ${trap.description}
   示例: ${trap.example}
`).join('\n')}

建议
----
${report.recommendations.map((rec, index) => `${index + 1}. ${rec}`).join('\n')}

生成时间: ${new Date().toLocaleString()}
    `;
    
    // 创建下载链接
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `贷款风险评估报告_${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setReportVisible(false);
  };

  return (
    <div className="loan-assessment-container">
      <Card className="assessment-card">
        <Title level={2}>
          <CalculatorOutlined /> 贷款风险评估
        </Title>
        <Paragraph type="secondary">
          输入贷款信息，系统将根据相关法律法规和常见贷款陷阱，评估贷款风险，帮助您避开不合规的借贷陷阱。
        </Paragraph>
        
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          scrollToFirstError
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="lender"
                label="贷款机构名称"
                rules={[{ required: true, message: '请输入贷款机构名称' }]}
              >
                <Input placeholder="请输入贷款机构名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="贷款金额（元）"
                rules={[{ required: true, message: '请输入贷款金额' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入贷款金额"
                  min={0}
                  precision={2}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="periods"
                label="贷款期限（月）"
                rules={[{ required: true, message: '请输入贷款期限' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入贷款期限"
                  min={1}
                  precision={0}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="monthlyPayment"
                label="月还款额（元）"
                rules={[{ required: true, message: '请输入月还款额' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入月还款额"
                  min={0}
                  precision={2}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="dailyRate"
                label="日利率（%）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入日利率"
                  min={0}
                  precision={4}
                  step={0.0001}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="actualAmount"
                label="实际到账金额（元）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="如与贷款金额不同，请填写"
                  min={0}
                  precision={2}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="serviceFee"
                label="服务费（元）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="如有服务费，请填写"
                  min={0}
                  precision={2}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="managementFee"
                label="管理费（元）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="如有管理费，请填写"
                  min={0}
                  precision={2}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="overdueRate"
                label="逾期日利率（%）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入逾期日利率"
                  min={0}
                  precision={4}
                  step={0.0001}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="prepaymentPenalty"
                label="提前还款违约金（%）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入提前还款违约金比例"
                  min={0}
                  precision={2}
                  step={0.01}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="otherFees"
                label="其他费用（元）"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="如有其他费用，请填写"
                  min={0}
                  precision={2}
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="informationCollection"
                label="信息收集范围"
              >
                <Select
                  mode="multiple"
                  placeholder="请选择贷款机构要求收集的信息"
                  style={{ width: '100%' }}
                >
                  <Option value="身份证">身份证</Option>
                  <Option value="银行卡">银行卡</Option>
                  <Option value="工作证明">工作证明</Option>
                  <Option value="收入证明">收入证明</Option>
                  <Option value="住址证明">住址证明</Option>
                  <Option value="联系人">联系人</Option>
                  <Option value="通讯录">通讯录</Option>
                  <Option value="通话记录">通话记录</Option>
                  <Option value="相册">相册</Option>
                  <Option value="位置信息">位置信息</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="guaranteeRequirements"
                label="担保要求"
              >
                <Select
                  mode="multiple"
                  placeholder="请选择担保要求"
                  style={{ width: '100%' }}
                >
                  <Option value="无担保">无担保</Option>
                  <Option value="抵押物">抵押物</Option>
                  <Option value="保证人">保证人</Option>
                  <Option value="家人担保">家人担保</Option>
                  <Option value="朋友担保">朋友担保</Option>
                  <Option value="第三方担保">第三方担保</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="collectionTerms"
            label="催收条款描述"
          >
            <TextArea
              rows={3}
              placeholder="请描述合同中关于催收的条款（如有）"
            />
          </Form.Item>
          
          <Form.Item>
            <Checkbox name="rollingLoan">是否涉及循环贷或以贷养贷</Checkbox>
          </Form.Item>
          
          <Divider>合同文件上传（可选）</Divider>
          
          <Form.Item>
            <Dragger
              name="file"
              multiple={false}
              fileList={fileList}
              beforeUpload={handleFileContent}
              onChange={handleUploadChange}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
              <p className="ant-upload-hint">
                支持上传借款合同、协议等文件，系统将自动分析其中的风险点
              </p>
            </Dragger>
          </Form.Item>
          
          {contractText && (
            <Form.Item label="合同内容预览">
              <TextArea
                rows={6}
                value={contractText}
                readOnly
                placeholder="合同内容将显示在这里"
              />
            </Form.Item>
          )}
          
          <Form.Item>
            <Space>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading}
                icon={<CalculatorOutlined />}
              >
                开始评估
              </Button>
              <Button onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
        
        {assessmentResult && (
          <div className="assessment-result">
            <Divider>评估结果</Divider>
            <Alert
              message="评估完成"
              description={assessmentResult.summary}
              type={assessmentResult.riskLevel === 'high' ? 'error' : 
                    assessmentResult.riskLevel === 'medium' ? 'warning' : 
                    assessmentResult.riskLevel === 'low-medium' ? 'info' : 'success'}
              showIcon
              action={
                <Button size="small" onClick={() => setReportVisible(true)}>
                  查看详情
                </Button>
              }
            />
          </div>
        )}
      </Card>
      
      <Modal
        title="贷款风险评估报告"
        visible={reportVisible}
        onCancel={() => setReportVisible(false)}
        footer={[
          <Button key="back" onClick={() => setReportVisible(false)}>
            关闭
          </Button>,
          <Button key="submit" type="primary" onClick={generateReport}>
            下载报告
          </Button>
        ]}
        width={800}
      >
        {assessmentResult && (
          <div className="report-content">
            <Title level={3}>贷款风险评估报告</Title>
            <Paragraph>生成时间：{new Date().toLocaleString()}</Paragraph>
            
            <Row gutter={16}>
              <Col span={8}>
                <Statistic 
                  title="风险等级" 
                  value={assessmentResult.riskLevel === 'high' ? '高风险' : 
                         assessmentResult.riskLevel === 'medium' ? '中风险' : 
                         assessmentResult.riskLevel === 'low-medium' ? '中低风险' : '低风险'}
                  valueStyle={{ color: assessmentResult.riskColor }}
                />
              </Col>
              <Col span={8}>
                <Statistic 
                  title="年化利率" 
                  value={assessmentResult.apr} 
                  suffix="%" 
                  precision={2}
                />
              </Col>
              <Col span={8}>
                <Statistic 
                  title="风险得分" 
                  value={assessmentResult.riskScore} 
                  suffix="/100"
                />
              </Col>
            </Row>
            
            <Divider />
            
            <Title level={4}>评估摘要</Title>
            <Paragraph>{assessmentResult.summary}</Paragraph>
            
            <Title level={4}>风险点详情</Title>
            {assessmentResult.risks.map((risk, index) => (
              <Card key={index} size="small" style={{ marginBottom: 16 }}>
                <Title level={5}>{risk.title}</Title>
                <Paragraph>{risk.description}</Paragraph>
                <Paragraph type="secondary">
                  <Text strong>法律依据：</Text>{risk.legalBasis}
                </Paragraph>
                <Paragraph>
                  <Text strong>建议：</Text>{risk.suggestion}
                </Paragraph>
              </Card>
            ))}
            
            {loanTraps.length > 0 && (
              <>
                <Title level={4}>贷款陷阱识别</Title>
                {loanTraps.map((trap, index) => (
                  <Card key={index} size="small" style={{ marginBottom: 16 }}>
                    <Title level={5}>{trap.type}</Title>
                    <Paragraph>{trap.description}</Paragraph>
                    <Paragraph type="secondary">示例：{trap.example}</Paragraph>
                  </Card>
                ))}
              </>
            )}
            
            <Title level={4}>建议</Title>
            <List
              dataSource={
                assessmentResult.riskLevel === 'high' ? [
                  '强烈建议不要申请此贷款',
                  '如已借款，可向银保监会或地方金融监管局举报',
                  '保留所有证据，包括合同、转账记录、沟通记录等'
                ] : assessmentResult.riskLevel === 'medium' ? [
                  '谨慎考虑，比较其他贷款选项',
                  '仔细阅读合同所有条款，特别是费用和逾期条款',
                  '计算实际年化利率，确保在可承受范围内'
                ] : [
                  '仔细阅读合同条款，确保完全理解',
                  '评估自身还款能力，确保能按时还款',
                  '保留合同副本，以备发生纠纷时使用'
                ]
              }
              renderItem={item => (
                <List.Item>
                  <Text>{item}</Text>
                </List.Item>
              )}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LoanAssessment;