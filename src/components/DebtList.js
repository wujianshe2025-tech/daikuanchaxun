import React, { useState } from 'react';
import { Card, List, Button, Tag, Typography, Modal, message, Empty, Tooltip, Row, Col, Statistic } from 'antd';
import { DeleteOutlined, ExclamationCircleOutlined, FileTextOutlined } from '@ant-design/icons';
import { calculateTotalPayment, calculateTotalInterest } from '../utils/calculations';
import { exportData } from '../utils/storage';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const DebtList = ({ debts, onDeleteDebt }) => {
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [debtToDelete, setDebtToDelete] = useState(null);

  const handleDeleteClick = (debt) => {
    setDebtToDelete(debt);
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (debtToDelete) {
      onDeleteDebt(debtToDelete.id);
      message.success('贷款记录已删除');
      setDeleteModalVisible(false);
      setDebtToDelete(null);
    }
  };

  const cancelDelete = () => {
    setDeleteModalVisible(false);
    setDebtToDelete(null);
  };

  const handleExportData = () => {
    if (exportData()) {
      message.success('数据导出成功');
    } else {
      message.error('数据导出失败');
    }
  };

  const getRiskTagColor = (level) => {
    switch (level) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low-medium': return 'blue';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const getLoanTypeText = (type) => {
    const types = {
      'mortgage': '房贷',
      'car': '车贷',
      'consumer': '消费贷',
      'credit': '信用卡分期',
      'personal': '个人借贷',
      'online': '网贷',
      'other': '其他'
    };
    return types[type] || type;
  };

  const totalDebt = debts.reduce((sum, debt) => sum + parseFloat(debt.amount), 0);
  const totalMonthlyPayment = debts.reduce((sum, debt) => sum + parseFloat(debt.monthlyPayment), 0);
  const totalInterestAll = debts.reduce((sum, debt) => 
    sum + calculateTotalInterest(debt.amount, debt.monthlyPayment, debt.periods), 0
  );

  return (
    <div className="debt-list-container">
      {debts.length === 0 ? (
        <Empty description="暂无贷款记录" />
      ) : (
        <>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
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
                  title="总利息支出"
                  value={totalInterestAll}
                  precision={2}
                  valueStyle={{ color: '#fa8c16' }}
                  prefix="¥"
                />
              </Card>
            </Col>
          </Row>

          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={handleExportData} icon={<FileTextOutlined />}>
              导出数据
            </Button>
          </div>

          <List
            grid={{ gutter: 16, xs: 1, sm: 2, lg: 2, xl: 3, xxl: 3 }}
            dataSource={debts}
            renderItem={debt => {
              const totalPayment = calculateTotalPayment(debt.monthlyPayment, debt.periods);
              const totalInterest = calculateTotalInterest(debt.amount, debt.monthlyPayment, debt.periods);
              
              return (
                <List.Item>
                  <Card
                    className={`loan-card ${debt.risk.level}-risk`}
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{debt.lender}</span>
                        <Tag color={getRiskTagColor(debt.risk.level)}>
                          {debt.risk.text}
                        </Tag>
                      </div>
                    }
                    extra={
                      <Tooltip title="删除记录">
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleDeleteClick(debt)}
                        />
                      </Tooltip>
                    }
                  >
                    <div className="loan-details">
                      <div className="detail-row">
                        <Text strong>贷款类型:</Text>
                        <Text>{getLoanTypeText(debt.loanType)}</Text>
                      </div>
                      
                      <div className="detail-row">
                        <Text strong>贷款金额:</Text>
                        <Text>¥{parseFloat(debt.amount).toLocaleString()}</Text>
                      </div>
                      
                      <div className="detail-row">
                        <Text strong>每期还款:</Text>
                        <Text>¥{parseFloat(debt.monthlyPayment).toLocaleString()}</Text>
                      </div>
                      
                      <div className="detail-row">
                        <Text strong>还款期数:</Text>
                        <Text>{debt.periods} 个月</Text>
                      </div>
                      
                      <div className="detail-row">
                        <Text strong>年化利率:</Text>
                        <Text style={{ color: debt.risk.color, fontWeight: 'bold' }}>
                          {debt.apr}%
                        </Text>
                      </div>
                      
                      <div className="detail-row">
                        <Text strong>总还款额:</Text>
                        <Text>¥{totalPayment.toFixed(2)}</Text>
                      </div>
                      
                      <div className="detail-row">
                        <Text strong>总利息:</Text>
                        <Text>¥{totalInterest.toFixed(2)}</Text>
                      </div>
                      
                      {debt.startDate && (
                        <div className="detail-row">
                          <Text strong>开始日期:</Text>
                          <Text>{dayjs(debt.startDate).format('YYYY-MM-DD')}</Text>
                        </div>
                      )}
                      
                      {debt.notes && (
                        <div className="detail-row">
                          <Text strong>备注:</Text>
                          <Text>{debt.notes}</Text>
                        </div>
                      )}
                    </div>
                  </Card>
                </List.Item>
              );
            }}
          />
        </>
      )}

      <Modal
        title="确认删除"
        visible={deleteModalVisible}
        onOk={confirmDelete}
        onCancel={cancelDelete}
        okText="确认"
        cancelText="取消"
        icon={<ExclamationCircleOutlined />}
      >
        <p>确定要删除这条贷款记录吗？此操作不可恢复。</p>
        {debtToDelete && (
          <p><strong>贷款机构:</strong> {debtToDelete.lender}</p>
        )}
      </Modal>
    </div>
  );
};

export default DebtList;