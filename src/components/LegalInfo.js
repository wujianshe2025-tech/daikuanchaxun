import React from 'react';
import { Card, Typography, Alert, Collapse, Timeline, Tag } from 'antd';
import { BankOutlined, ExclamationCircleOutlined, CheckCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;
const { Panel } = Collapse;

const LegalInfo = () => {
  return (
    <div className="legal-info-container">
      <Card title="相关法律法规" className="legal-card">
        <Alert
          message="重要提示"
          description="以下信息仅供参考，不构成法律建议。如有具体法律问题，请咨询专业律师。"
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Collapse defaultActiveKey={['1']} className="legal-collapse">
          <Panel header="民间借贷利率规定" key="1">
            <div className="legal-section">
              <Title level={4}>
                <ExclamationCircleOutlined /> 最高人民法院关于审理民间借贷案件适用法律若干问题的规定
              </Title>
              
              <Paragraph>
                <Text strong>第二十五条</Text>：出借人请求借款人按照合同约定利率支付利息的，人民法院应予支持，但是双方约定的利率超过合同成立时一年期贷款市场报价利率四倍的除外。
              </Paragraph>
              
              <Paragraph>
                <Text strong>第二十七条</Text>：借贷双方对前期借款本息结算后将利息计入后期借款本金并重新出具债权凭证，如果前期利率没有超过合同成立时一年期贷款市场报价利率四倍，重新出具的债权凭证载明的金额可认定为后期借款本金。超过部分的利息，不应认定为后期借款本金。
              </Paragraph>
              
              <Alert
                message="利率上限"
                description="根据最新规定，民间借贷利率不得超过合同成立时一年期贷款市场报价利率(LPR)的四倍。目前一年期LPR约为3.65%，所以利率上限约为14.6%。"
                type="warning"
                showIcon
                style={{ marginTop: 16 }}
              />
            </div>
          </Panel>

          <Panel header="高利贷认定标准" key="2">
            <div className="legal-section">
              <Title level={4}>
                <ExclamationCircleOutlined /> 高利贷的法律认定
              </Title>
              
              <Paragraph>
                根据中国法律规定，以下情况可能被认定为高利贷：
              </Paragraph>
              
              <Timeline>
                <Timeline.Item color="red">
                  <Text strong>利率超过法定上限</Text>：年化利率超过合同成立时一年期LPR四倍
                </Timeline.Item>
                <Timeline.Item color="orange">
                  <Text strong>预扣利息</Text>：在发放贷款时预先扣除利息，导致实际到账金额低于合同金额
                </Timeline.Item>
                <Timeline.Item color="orange">
                  <Text strong>利滚利</Text>：将利息计入本金再计算利息，形成复利
                </Timeline.Item>
                <Timeline.Item color="orange">
                  <Text strong>虚假合同</Text>：签订与实际借贷金额不符的合同
                </Timeline.Item>
                <Timeline.Item color="red">
                  <Text strong>暴力催收</Text>：采用威胁、恐吓、侮辱等手段催收债务
                </Timeline.Item>
              </Timeline>
              
              <Alert
                message="法律后果"
                description="对于高利贷，超出法定上限部分的利息不受法律保护，借款人无需支付。如果涉及暴力催收等违法行为，出借人可能面临刑事责任。"
                type="error"
                showIcon
                style={{ marginTop: 16 }}
              />
            </div>
          </Panel>

          <Panel header="合法贷款渠道" key="3">
            <div className="legal-section">
              <Title level={4}>
                <CheckCircleOutlined /> 推荐的贷款渠道
              </Title>
              
              <div className="channel-grid">
                <Card size="small" title="银行贷款" className="channel-card">
                  <Paragraph>
                    包括各大商业银行、政策性银行等提供的个人消费贷款、经营性贷款等。利率相对较低，受严格监管。
                  </Paragraph>
                  <Tag color="green">推荐</Tag>
                </Card>
                
                <Card size="small" title="持牌消费金融公司" className="channel-card">
                  <Paragraph>
                    经银保监会批准设立的消费金融公司，提供小额消费贷款服务，利率受监管限制。
                  </Paragraph>
                  <Tag color="blue">较推荐</Tag>
                </Card>
                
                <Card size="small" title="小额贷款公司" className="channel-card">
                  <Paragraph>
                    经地方政府批准设立的小额贷款公司，提供小额贷款服务，利率通常高于银行但受监管。
                  </Paragraph>
                  <Tag color="orange">谨慎选择</Tag>
                </Card>
              </div>
            </div>
          </Panel>

          <Panel header="风险防范建议" key="4">
            <div className="legal-section">
              <Title level={4}>
                <InfoCircleOutlined /> 如何防范贷款风险
              </Title>
              
              <div className="advice-list">
                <Card size="small" className="advice-card">
                  <Title level={5}>1. 仔细阅读合同条款</Title>
                  <Paragraph>
                    特别关注利率、还款方式、逾期罚息、提前还款等条款，确保理解所有内容后再签字。
                  </Paragraph>
                </Card>
                
                <Card size="small" className="advice-card">
                  <Title level={5}>2. 计算实际年化利率</Title>
                  <Paragraph>
                    不要只看宣传的"日利率"或"月利率"，要换算成年化利率进行比较。可以使用本应用的计算功能。
                  </Paragraph>
                </Card>
                
                <Card size="small" className="advice-card">
                  <Title level={5}>3. 警惕"无抵押、无担保、快速放款"宣传</Title>
                  <Paragraph>
                    正规贷款机构通常需要审核借款人资质，过于宽松的条件往往隐藏着高利率或其他陷阱。
                  </Paragraph>
                </Card>
                
                <Card size="small" className="advice-card">
                  <Title level={5}>4. 保留所有借贷证据</Title>
                  <Paragraph>
                    包括合同、转账记录、还款凭证等，以备发生纠纷时使用。
                  </Paragraph>
                </Card>
                
                <Card size="small" className="advice-card">
                  <Title level={5}>5. 遇到暴力催收及时报警</Title>
                  <Paragraph>
                    如果遇到威胁、恐吓、骚扰等暴力催收行为，应立即报警并保留证据。
                  </Paragraph>
                </Card>
              </div>
            </div>
          </Panel>

          <Panel header="维权途径" key="5">
            <div className="legal-section">
              <Title level={4}>
                <BankOutlined /> 贷款纠纷维权途径
              </Title>
              
              <Timeline>
                <Timeline.Item color="blue">
                  <Text strong>协商解决</Text>：首先尝试与贷款机构协商，说明情况并寻求解决方案
                </Timeline.Item>
                <Timeline.Item color="blue">
                  <Text strong>投诉举报</Text>：向银保监会、地方金融监管局等监管部门投诉
                </Timeline.Item>
                <Timeline.Item color="blue">
                  <Text strong>申请仲裁</Text>：根据合同约定，向仲裁机构申请仲裁
                </Timeline.Item>
                <Timeline.Item color="blue">
                  <Text strong>提起诉讼</Text>：向人民法院提起诉讼，维护合法权益
                </Timeline.Item>
                <Timeline.Item color="green">
                  <Text strong>法律援助</Text>：经济困难的借款人可以申请法律援助
                </Timeline.Item>
              </Timeline>
              
              <Alert
                message="重要提醒"
                description="维权时要注意保留所有相关证据，包括合同、转账记录、沟通记录等。同时，要依法维权，避免采取过激行为。"
                type="success"
                showIcon
                style={{ marginTop: 16 }}
              />
            </div>
          </Panel>
        </Collapse>
      </Card>
    </div>
  );
};

export default LegalInfo;