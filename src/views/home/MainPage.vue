<template>
  <div class="smart-workshop">
    <!-- 内容区包装器 -->
    <div class="content-wrapper">
      <!-- 左侧面板 -->
      <div class="side-info-panel">
        <!-- PLC状态与订单信息区域 -->
        <div class="plc-info-section">
          <div class="section-header">上货信息</div>
          <div class="scrollable-content">
            <div class="status-overview">
              <div class="data-card">
                <div class="data-card-border">
                  <div class="data-card-border-borderTop granient-text">
                    订单编号
                  </div>
                  <div class="data-card-border-borderDown">
                    {{ sampleInfo.field1 || '--' }}
                  </div>
                </div>
              </div>
              <div class="data-card">
                <div class="data-card-border">
                  <div class="data-card-border-borderTop">货物名称</div>
                  <div class="data-card-border-borderDown">
                    {{ sampleInfo.field2 || '--' }}
                  </div>
                </div>
              </div>
              <div class="data-card">
                <div class="data-card-border">
                  <div class="data-card-border-borderTop">货物编码</div>
                  <div class="data-card-border-borderDown">
                    {{ sampleInfo.field3 || '--' }}
                  </div>
                </div>
              </div>
              <div class="data-card">
                <div class="data-card-border">
                  <div class="data-card-border-borderTop">重量</div>
                  <div class="data-card-border-borderDown">
                    {{ sampleInfo.field4 || '--' }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 订单信息列表区域 -->
        <div class="order-list-section">
          <div class="section-header">
            <div class="section-title">
              订单信息列表
              <div class="title-actions">
                <div
                  class="refresh-btn"
                  @click="refreshOrders"
                  :class="{ 'is-loading': ordersLoading }"
                >
                  <el-icon><Refresh /></el-icon>
                </div>
              </div>
            </div>
          </div>
          <div class="scrollable-content">
            <div class="order-list" v-if="ordersList.length > 0">
              <div
                v-for="order in ordersList"
                :key="order.id"
                class="order-item"
                :class="
                  order.orderStatus === 0
                    ? 'pending'
                    : order.orderStatus === 1
                    ? 'running'
                    : 'complete'
                "
              >
                <div class="order-header">
                  <div class="order-header-left">
                    <span class="order-id">{{ order.orderId }}</span>
                    <span
                      v-if="order.simulationFlag === 1"
                      class="order-status simulation"
                    >
                      模拟
                    </span>
                    <span
                      class="order-status"
                      :class="{ running: order.orderStatus === 1 }"
                    >
                      <el-icon v-if="order.orderStatus === 1" class="is-loading"
                        ><Loading
                      /></el-icon>
                      {{ getOrderStatusText(order.orderStatus) }}
                    </span>
                  </div>
                  <div class="order-header-actions">
                    <button
                      v-if="order.orderStatus === 0"
                      class="order-action-btn order-action-btn--execute"
                      :class="{ loading: order.isLoading }"
                      @click="executeOrder(order)"
                      :disabled="order.isLoading"
                    >
                      <el-icon v-if="order.isLoading" class="is-loading"
                        ><Loading
                      /></el-icon>
                      <span>执行</span>
                    </button>
                    <button
                      v-if="order.orderStatus === 0"
                      class="order-action-btn order-action-btn--delete"
                      :class="{ loading: order.isDeleting }"
                      @click="deleteOrder(order)"
                      :disabled="order.isDeleting"
                    >
                      <el-icon v-if="order.isDeleting" class="is-loading"
                        ><Loading
                      /></el-icon>
                      <el-icon v-else><Delete /></el-icon>
                      <span>删除</span>
                    </button>
                    <button
                      v-if="order.orderStatus === 1"
                      class="order-action-btn order-action-btn--complete"
                      :class="{ loading: order.isLoading }"
                      @click="finishOrder(order)"
                      :disabled="order.isLoading"
                    >
                      <el-icon v-if="order.isLoading" class="is-loading"
                        ><Loading
                      /></el-icon>
                      <span>完成</span>
                    </button>
                    <button
                      v-if="order.orderStatus === 1"
                      class="order-action-btn order-action-btn--cancel"
                      :class="{ loading: order.isLoading }"
                      @click="cancelOrder(order)"
                      :disabled="order.isLoading"
                    >
                      <el-icon v-if="order.isLoading" class="is-loading"
                        ><Loading
                      /></el-icon>
                      <span>取消</span>
                    </button>
                  </div>
                </div>
                <div class="order-info">
                  <div class="info-row">
                    <span class="info-label">货物名称</span>
                    <span class="info-value">{{
                      order.productName || '--'
                    }}</span>
                    <span class="info-label">批次号</span>
                    <span class="info-value">{{ order.batchNo || '--' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">A工位</span>
                    <span class="info-value">{{
                      formatSpec(order.stationASpec)
                    }}</span>
                    <span class="info-label">B工位</span>
                    <span class="info-value">{{
                      formatSpec(order.stationBSpec)
                    }}</span>
                  </div>
                  <div class="info-row" v-if="order.orderSource === 'M02'">
                    <span class="info-label">作业号</span>
                    <span class="info-value">{{
                      order.batchTaskNo || '--'
                    }}</span>
                    <span class="info-label">产线</span>
                    <span class="info-value">{{ order.lineCode || '--' }}</span>
                  </div>
                  <div class="info-row" v-if="order.orderSource === 'M02'">
                    <span class="info-label">物料编码</span>
                    <span class="info-value">{{ order.itemCode || '--' }}</span>
                    <span class="info-label">生产日期</span>
                    <span class="info-value">{{
                      order.productionDate || '--'
                    }}</span>
                  </div>
                  <div class="info-row" v-if="order.orderSource === 'M02'">
                    <span class="info-label">质量状态</span>
                    <span class="info-value">{{
                      order.qualityStatus || '--'
                    }}</span>
                    <span class="info-label">每箱数量</span>
                    <span class="info-value"
                      >{{ order.quantityPerBox || '--' }}
                      {{ order.unitCode || '' }}</span
                    >
                  </div>
                  <div class="info-row">
                    <span class="info-label">半托</span>
                    <span class="info-value">{{
                      formatHalfPallet(order.halfPalletCode)
                    }}</span>
                    <template v-if="order.orderSource === 'M02'">
                      <span class="info-label">已贴码</span>
                      <span class="info-value">{{
                        order.loadedQuantity || 0
                      }}</span>
                      <span class="info-label">原半托</span>
                      <span class="info-value">{{
                        (order.goodsList || []).filter(
                          (item) => item.sourceType === 'ORIGINAL'
                        ).length
                      }}</span>
                    </template>
                    <template v-else>
                      <span class="info-label">已上货</span>
                      <span class="info-value"
                        >{{ order.loadedQuantity || 0 }}/{{
                          (order.goodsList && order.goodsList.length) || 0
                        }}</span
                      >
                    </template>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="empty-state">
              <el-icon><Document /></el-icon>
              <p>暂无订单信息</p>
              <el-button
                link
                type="primary"
                @click="refreshOrders"
                class="refresh-link"
              >
                <el-icon><Refresh /></el-icon>
                点击刷新
              </el-button>
            </div>
          </div>
        </div>

        <!-- 操作区 -->
        <div class="operation-panel">
          <div class="section-header">
            <span>操作</span>
            <el-button
              type="primary"
              size="small"
              icon="Search"
              @click="showOrderQueryDialog"
            >
              查询历史订单
            </el-button>
          </div>
          <div class="operation-buttons">
            <button
              class="btn-start"
              @click="toggleButtonState('start')"
              :class="{ pressed: buttonStates.start }"
            >
              <el-icon><SwitchButton /></el-icon><span>全线启动</span>
            </button>
            <button
              class="btn-stop"
              @click="toggleButtonState('stop')"
              :class="{ pressed: buttonStates.stop }"
            >
              <el-icon><CircleCloseFilled /></el-icon><span>全线停止</span>
            </button>
            <button
              v-show="false"
              class="btn-reset"
              @click="toggleButtonState('reset')"
              :class="{ pressed: buttonStates.reset }"
            >
              <el-icon><VideoPause /></el-icon><span>全线暂停</span>
            </button>
            <button @click="toggleButtonState('fault_reset')">
              <el-icon><Refresh /></el-icon><span>故障复位</span>
            </button>
            <button @click="toggleButtonState('clear')">
              <el-icon><Delete /></el-icon><span>全线清空</span>
            </button>
            <button
              class="btn-manual"
              :class="{ pressed: manualDrawerVisible }"
              @click="toggleManualPanel"
            >
              <el-icon><Pointer /></el-icon><span>手动操作</span>
            </button>
          </div>
        </div>

        <!-- 日志区域 -->
        <div class="log-section">
          <div class="section-header">
            日志记录
            <div class="log-tabs">
              <div
                class="log-tab"
                :class="{ active: activeLogType === 'running' }"
                @click="activeLogType = 'running'"
              >
                运行日志
              </div>
              <div
                class="log-tab"
                :class="{ active: activeLogType === 'alarm' }"
                @click="switchToAlarmLog"
              >
                报警日志
                <div v-if="unreadAlarms > 0" class="alarm-badge">
                  {{ unreadAlarms }}
                </div>
              </div>
            </div>
          </div>
          <div class="scrollable-content">
            <div class="log-list">
              <template v-if="currentLogs.length > 0">
                <div
                  v-for="log in currentLogs"
                  :key="log.id"
                  :class="[
                    'log-item',
                    { alarm: log.type === 'alarm', unread: log.unread }
                  ]"
                >
                  <div class="log-time">{{ log.timeStr }}</div>
                  <div class="log-item-content">{{ log.message }}</div>
                </div>
              </template>
              <div v-else class="empty-state">
                <el-icon><ChatLineSquare /></el-icon>
                <p>
                  {{
                    activeLogType === 'running'
                      ? '暂无运行日志'
                      : '暂无报警日志'
                  }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 右侧内容区域 -->
      <div class="main-content">
        <div class="floor-container">
          <!-- 左侧区域 -->
          <div class="floor-left">
            <div class="floor-title">生产线监控</div>
            <div class="floor-image-container">
              <div class="floor-map-legend">
                <span class="legend-item">
                  <i class="legend-dot legend-dot--photo"></i>
                  <span class="legend-text">
                    <span class="legend-name">光电</span>
                    <span class="legend-desc">圆形，触发为红色</span>
                  </span>
                </span>
                <span class="legend-item">
                  <i class="legend-dot legend-dot--motor"></i>
                  <span class="legend-text">
                    <span class="legend-name">电机</span>
                    <span class="legend-desc">方形，运行为绿色</span>
                  </span>
                </span>
                <span class="legend-item">
                  <i class="legend-arrow"></i>
                  <span class="legend-text">
                    <span class="legend-name">箭头</span>
                    <span class="legend-desc">输送线物料流向</span>
                  </span>
                </span>
              </div>
              <div class="image-wrapper">
                <img
                  src="@/assets/changzhou-img/image.webp"
                  alt="平面图"
                  class="floor-image"
                  @load="updateMarkerPositions"
                />
                <!-- 修改队列标识 -->
                <div
                  v-for="marker in queueMarkers"
                  :key="marker.id"
                  class="queue-marker"
                  :data-x="marker.x"
                  :data-y="marker.y"
                  @click="handleQueueMarkerClick(marker.queueId)"
                >
                  <div class="queue-marker-content">
                    <span class="queue-marker-count">
                      <span class="queue-marker-count__queue">{{
                        getQueueTrayCount(marker.queueId)
                      }}</span>
                      <span
                        v-if="marker.queueId === 2 || marker.queueId === 3"
                        class="queue-marker-count__plc"
                        >/{{ getStationPalletQty(marker.queueId) }}</span
                      >
                    </span>
                    <span class="queue-marker-name">{{ marker.name }}</span>
                  </div>
                </div>
                <!-- DBW6 对接输入信号 -->
                <!-- 10001光电 -->
                <div
                  class="marker label-top"
                  :class="{ scanning: photoelectricSignal.bit0 === '1' }"
                  data-x="800"
                  data-y="1360"
                  @click="toggleBitValue(photoelectricSignal, 'bit0')"
                >
                  <div class="marker-label">10001光电</div>
                </div>
                <!-- 10002光电 -->
                <div
                  class="marker label-top"
                  :class="{ scanning: photoelectricSignal.bit1 === '1' }"
                  data-x="610"
                  data-y="1360"
                  @click="toggleBitValue(photoelectricSignal, 'bit1')"
                >
                  <div class="marker-label">10002光电</div>
                </div>
                <!-- 10003光电 -->
                <div
                  class="marker label-top"
                  :class="{ scanning: photoelectricSignal.bit2 === '1' }"
                  data-x="360"
                  data-y="340"
                  @click="toggleBitValue(photoelectricSignal, 'bit2')"
                >
                  <div class="marker-label">10003光电</div>
                </div>
                <!-- 10004光电 -->
                <div
                  class="marker label-right"
                  :class="{ scanning: photoelectricSignal.bit3 === '1' }"
                  data-x="420"
                  data-y="1360"
                  @click="toggleBitValue(photoelectricSignal, 'bit3')"
                >
                  <div class="marker-label">10004光电</div>
                </div>
                <!-- 10006升到位 -->
                <div
                  class="marker lift-arrow lift-arrow--up"
                  :class="{ scanning: photoelectricSignal.bit4 === '1' }"
                  data-x="40"
                  data-y="1580"
                  @click="toggleBitValue(photoelectricSignal, 'bit4')"
                >
                  <div class="marker-label">10006升到位</div>
                </div>
                <!-- 10006降到位 -->
                <div
                  class="marker lift-arrow lift-arrow--down"
                  :class="{ scanning: photoelectricSignal.bit5 === '1' }"
                  data-x="80"
                  data-y="1580"
                  @click="toggleBitValue(photoelectricSignal, 'bit5')"
                >
                  <div class="marker-label">10006降到位</div>
                </div>
                <!-- 10007光电 -->
                <div
                  class="marker label-right"
                  :class="{ scanning: photoelectricSignal.bit6 === '1' }"
                  data-x="360"
                  data-y="1290"
                  @click="toggleBitValue(photoelectricSignal, 'bit6')"
                >
                  <div class="marker-label">10007光电</div>
                </div>
                <!-- 10008光电 -->
                <div
                  class="marker label-right"
                  :class="{ scanning: photoelectricSignal.bit7 === '1' }"
                  data-x="360"
                  data-y="1020"
                  @click="toggleBitValue(photoelectricSignal, 'bit7')"
                >
                  <div class="marker-label">10008光电</div>
                </div>
                <!-- 10009光电 -->
                <div
                  class="marker"
                  :class="{ scanning: photoelectricSignal.bit8 === '1' }"
                  data-x="360"
                  data-y="740"
                  @click="toggleBitValue(photoelectricSignal, 'bit8')"
                >
                  <div class="marker-label">10009光电</div>
                </div>
                <!-- 10010光电 -->
                <div
                  class="marker label-right"
                  :class="{ scanning: photoelectricSignal.bit9 === '1' }"
                  data-x="360"
                  data-y="470"
                  @click="toggleBitValue(photoelectricSignal, 'bit9')"
                >
                  <div class="marker-label">10010光电</div>
                </div>
                <!-- 10012上升到位 -->
                <div
                  class="marker lift-arrow lift-arrow--up label-right"
                  :class="{ scanning: photoelectricSignal.bit10 === '1' }"
                  data-x="40"
                  data-y="660"
                  @click="toggleBitValue(photoelectricSignal, 'bit10')"
                >
                  <div class="marker-label">10012上升到位</div>
                </div>
                <!-- 10012下降到位 -->
                <div
                  class="marker lift-arrow lift-arrow--down label-right"
                  :class="{ scanning: photoelectricSignal.bit11 === '1' }"
                  data-x="80"
                  data-y="660"
                  @click="toggleBitValue(photoelectricSignal, 'bit11')"
                >
                  <div class="marker-label">10012下降到位</div>
                </div>
                <!-- 10013光电 -->
                <div
                  class="marker"
                  :class="{ scanning: photoelectricSignal.bit12 === '1' }"
                  data-x="410"
                  data-y="700"
                  @click="toggleBitValue(photoelectricSignal, 'bit12')"
                >
                  <div class="marker-label">10013光电</div>
                </div>
                <!-- 10014光电 -->
                <div
                  class="marker"
                  :class="{ scanning: photoelectricSignal.bit13 === '1' }"
                  data-x="630"
                  data-y="700"
                  @click="toggleBitValue(photoelectricSignal, 'bit13')"
                >
                  <div class="marker-label">10014光电</div>
                </div>
                <!-- 10015光电 -->
                <div
                  class="marker label-right"
                  :class="{ scanning: photoelectricSignal.bit14 === '1' }"
                  data-x="360"
                  data-y="210"
                  @click="toggleBitValue(photoelectricSignal, 'bit14')"
                >
                  <div class="marker-label">10015光电</div>
                </div>
                <!-- DBW8 电机运行信号 10001-10015（bit15 备用不生成） -->
                <!-- 10001电机运行信号 -->
                <div
                  class="motor-marker marker-show-label"
                  :class="{ running: motorRunning.bit0 === '1' }"
                  data-x="800"
                  data-y="1490"
                  @click="toggleBitValue(motorRunning, 'bit0')"
                >
                  <div class="marker-label">10001电机</div>
                </div>
                <!-- 10002电机运行信号 -->
                <div
                  class="motor-marker marker-show-label"
                  :class="{ running: motorRunning.bit1 === '1' }"
                  data-x="610"
                  data-y="1490"
                  @click="toggleBitValue(motorRunning, 'bit1')"
                >
                  <div class="marker-label">10002电机</div>
                </div>
                <!-- 10003电机运行信号 -->
                <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit2 === '1' }"
                  data-x="230"
                  data-y="340"
                  @click="toggleBitValue(motorRunning, 'bit2')"
                >
                  <div class="marker-label">10003电机</div>
                </div>
                <!-- 10004电机运行信号 -->
                <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit3 === '1' }"
                  data-x="230"
                  data-y="1490"
                  @click="toggleBitValue(motorRunning, 'bit3')"
                >
                  <div class="marker-label">10004电机</div>
                </div>
                <!-- 10005电机运行信号 -->
                <!-- <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit4 === '1' }"
                  data-x="230"
                  data-y="1495"
                  @click="toggleBitValue(motorRunning, 'bit4')"
                >
                  <div class="marker-label">10005电机</div>
                </div> -->
                <!-- 10006电机运行信号 -->
                <!-- <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit5 === '1' }"
                  data-x="230"
                  data-y="1560"
                  @click="toggleBitValue(motorRunning, 'bit5')"
                >
                  <div class="marker-label">10006电机</div>
                </div> -->
                <!-- 10007电机运行信号 -->
                <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit6 === '1' }"
                  data-x="230"
                  data-y="1290"
                  @click="toggleBitValue(motorRunning, 'bit6')"
                >
                  <div class="marker-label">10007电机</div>
                </div>
                <!-- 10008电机运行信号 -->
                <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit7 === '1' }"
                  data-x="230"
                  data-y="1020"
                  @click="toggleBitValue(motorRunning, 'bit7')"
                >
                  <div class="marker-label">10008电机</div>
                </div>
                <!-- 10009电机运行信号 -->
                <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit8 === '1' }"
                  data-x="230"
                  data-y="740"
                  @click="toggleBitValue(motorRunning, 'bit8')"
                >
                  <div class="marker-label">10009电机</div>
                </div>
                <!-- 10010电机运行信号 -->
                <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit9 === '1' }"
                  data-x="230"
                  data-y="590"
                  @click="toggleBitValue(motorRunning, 'bit9')"
                >
                  <div class="marker-label">10010电机</div>
                </div>
                <!-- 10011电机运行信号 -->
                <!-- <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit10 === '1' }"
                  data-x="230"
                  data-y="590"
                  @click="toggleBitValue(motorRunning, 'bit10')"
                >
                  <div class="marker-label">10011电机</div>
                </div> -->
                <!-- 10012电机运行信号 -->
                <!-- <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit11 === '1' }"
                  data-x="230"
                  data-y="660"
                  @click="toggleBitValue(motorRunning, 'bit11')"
                >
                  <div class="marker-label">10012电机</div>
                </div> -->
                <!-- 10013电机运行信号 -->
                <div
                  class="motor-marker marker-show-label"
                  :class="{ running: motorRunning.bit12 === '1' }"
                  data-x="410"
                  data-y="590"
                  @click="toggleBitValue(motorRunning, 'bit12')"
                >
                  <div class="marker-label">10013电机</div>
                </div>
                <!-- 10014电机运行信号 -->
                <div
                  class="motor-marker marker-show-label"
                  :class="{ running: motorRunning.bit13 === '1' }"
                  data-x="630"
                  data-y="590"
                  @click="toggleBitValue(motorRunning, 'bit13')"
                >
                  <div class="marker-label">10014电机</div>
                </div>
                <!-- 10015电机运行信号 -->
                <div
                  class="motor-marker marker-show-label label-left"
                  :class="{ running: motorRunning.bit14 === '1' }"
                  data-x="230"
                  data-y="210"
                  @click="toggleBitValue(motorRunning, 'bit14')"
                >
                  <div class="marker-label">10015电机</div>
                </div>
                <!-- DBW20 10009任务号 -->
                <div class="task-no-box" data-x="220" data-y="670">
                  <div class="task-no-label">10009</div>
                  <div class="task-no-value">{{ taskNo10009 || '--' }}</div>
                </div>
                <!-- DBW22 10012任务号 -->
                <div class="task-no-box" data-x="220" data-y="530">
                  <div class="task-no-label">10012</div>
                  <div class="task-no-value">{{ taskNo10012 || '--' }}</div>
                </div>
                <!-- DBW24 10013任务号 -->
                <div class="task-no-box" data-x="420" data-y="530">
                  <div class="task-no-label">10013</div>
                  <div class="task-no-value">{{ taskNo10013 || '--' }}</div>
                </div>
                <!-- DBW26 10014任务号 -->
                <div class="task-no-box" data-x="630" data-y="530">
                  <div class="task-no-label">10014</div>
                  <div class="task-no-value">{{ taskNo10014 || '--' }}</div>
                </div>
                <!-- 输送线流动箭头 -->
                <div
                  v-for="(arrow, index) in conveyorArrows"
                  :key="'conveyor-' + index"
                  class="marker-with-flow flow-item"
                  :data-x="arrow.x"
                  :data-y="arrow.y"
                  :style="{
                    width: arrow.width + 'px',
                    transform: `translate(-50%, -50%) scale(0.6) rotateZ(${arrow.rotation}deg)`
                  }"
                >
                  <div
                    v-for="item in arrow.arrowCount"
                    :key="item"
                    class="conveyor-arrow-item"
                  ></div>
                </div>
                <!-- 输送线数据看板：上货队列与分拣口 -->
                <div class="marker-with-panel" data-x="550" data-y="970">
                  <div
                    class="data-panel"
                    :class="['position-top', { 'always-show': true }]"
                    style="width: 176px"
                  >
                    <div class="data-panel-header">10009扫码数据</div>
                    <div class="data-panel-content">
                      <div class="data-panel-row">
                        <span class="data-panel-label">扫码结果：</span>
                        <span class="barcode-value">{{
                          palletScanCode || '--'
                        }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="marker-with-panel" data-x="1260" data-y="950">
                  <div
                    class="data-panel"
                    :class="['position-top', { 'always-show': true }]"
                    style="width: 176px"
                  >
                    <div class="data-panel-header">
                      <span>A工位扫码数据</span>
                      <button
                        type="button"
                        class="data-panel-clear"
                        @click="clearStationPallet('A')"
                      >
                        A清空码垛
                      </button>
                    </div>
                    <div class="data-panel-content">
                      <div class="data-panel-row">
                        <span class="data-panel-label">扫码结果：</span>
                        <span class="barcode-value">{{
                          stationAEmptyTrayCode || '--'
                        }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="marker-with-panel" data-x="1100" data-y="1400">
                  <div
                    class="data-panel"
                    :class="['position-top', { 'always-show': true }]"
                    style="width: 176px"
                  >
                    <div class="data-panel-header">MES贴码</div>
                    <div class="data-panel-content">
                      <div class="data-panel-row">
                        <span class="data-panel-label">贴码：</span>
                        <span class="barcode-value">{{
                          mesLabelCode || '--'
                        }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="marker-with-panel" data-x="1260" data-y="480">
                  <div
                    class="data-panel"
                    :class="['position-top', { 'always-show': true }]"
                    style="width: 176px"
                  >
                    <div class="data-panel-header">
                      <span>B工位扫码数据</span>
                      <button
                        type="button"
                        class="data-panel-clear"
                        @click="clearStationPallet('B')"
                      >
                        B清空码垛
                      </button>
                    </div>
                    <div class="data-panel-content">
                      <div class="data-panel-row">
                        <span class="data-panel-label">扫码结果：</span>
                        <span class="barcode-value">{{
                          stationBEmptyTrayCode || '--'
                        }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  v-if="halfPalletAlarm.visible"
                  class="half-pallet-alarm"
                  data-x="1520"
                  data-y="1000"
                >
                  <div class="half-pallet-alarm__title">半托数量确认</div>
                  <div>
                    任务号 {{ halfPalletAlarm.taskNo }}
                    {{ halfPalletAlarm.productName || '' }}
                  </div>
                  <div class="half-pallet-alarm__body">
                    <div class="half-pallet-alarm__inputs">
                      <div class="half-pallet-alarm__qty">
                        <span>A已有</span>
                        <el-input-number
                          v-model="halfPalletAlarm.quantityA"
                          :min="0"
                          :step="1"
                          size="small"
                          controls-position="right"
                        />
                      </div>
                      <div class="half-pallet-alarm__qty">
                        <span>B已有</span>
                        <el-input-number
                          v-model="halfPalletAlarm.quantityB"
                          :min="0"
                          :step="1"
                          size="small"
                          controls-position="right"
                        />
                      </div>
                    </div>
                    <el-button
                      type="warning"
                      class="half-pallet-alarm__confirm"
                      @click="confirmHalfPalletQty"
                    >
                      确认
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧队列信息区 -->
    <div
      class="side-info-panel-queue"
      :style="{
        width: isQueueExpanded ? '850px' : 'auto',
        height: isQueueExpanded ? 'calc(100% - 40px)' : 'auto'
      }"
    >
      <!-- 队列信息区域 -->
      <div class="queue-section" :class="{ expanded: isQueueExpanded }">
        <div class="section-header">
          <template v-if="isQueueExpanded">
            <div class="header-left">
              <span
                ><el-icon><Histogram /></el-icon> 队列信息</span
              >
            </div>
            <span
              class="arrow-icon"
              :class="{ 'expanded-arrow': isQueueExpanded }"
              @click="changeQueueExpanded"
              >▼</span
            >
          </template>
          <template v-else>
            <el-icon @click="changeQueueExpanded"><Histogram /></el-icon>
          </template>
        </div>
        <div v-if="isQueueExpanded" class="expandable-content-queue">
          <div class="queue-container">
            <!-- 左侧队列列表 -->
            <div class="queue-container-left">
              <div
                v-for="(queue, queuesIndex) in queues"
                :key="'queue-' + queue.id + '-' + queuesIndex"
                class="queue"
                :class="{ active: selectedQueueIndex === queue.id - 1 }"
                @click="showTrays(queue.id - 1)"
                @dragover.prevent
                @drop="handleDrop(queue.id - 1)"
              >
                <span class="queue-name">{{ queue.queueName }}</span>
                <span class="tray-count">{{
                  queue.trayInfo?.length || 0
                }}</span>
                <!-- AGV状态标签 -->
              </div>
            </div>

            <!-- 右侧托盘列表 -->
            <div class="queue-container-right">
              <div class="selected-queue-header" v-if="selectedQueue">
                <h3>{{ selectedQueue.queueName }}</h3>
                <div class="queue-header-actions">
                  <span class="tray-total"
                    >货物数量: {{ selectedQueue.trayInfo?.length || 0 }}</span
                  >
                </div>
              </div>
              <div class="tray-list">
                <template v-if="nowTrays && nowTrays.length > 0">
                  <div
                    v-for="(tray, index) in nowTrays"
                    :key="'tray-' + tray.id + '-' + index"
                    class="tray-item"
                    :class="{
                      dragging:
                        isDragging &&
                        dragSourceQueue === selectedQueueIndex &&
                        draggedTrayIndex === index
                    }"
                    draggable="true"
                    @dragstart="
                      handleDragStart($event, tray, selectedQueueIndex, index)
                    "
                    @dragend="handleDragEnd"
                  >
                    <div class="tray-info">
                      <div class="tray-info-row">
                        <span class="tray-name">{{
                          tray.productName || '未命名货物'
                        }}</span>
                        <span class="tray-detail"
                          >工位：{{ tray.station || '--' }}</span
                        >
                      </div>
                      <div class="tray-info-row">
                        <span class="tray-detail"
                          >箱码：{{
                            tray.boxCode || tray.labelCode || '--'
                          }}</span
                        >
                      </div>
                      <div class="tray-info-row">
                        <span class="tray-detail"
                          >订单：{{ tray.orderId || '--' }}</span
                        >
                        <span class="tray-detail"
                          >批次：{{ tray.batchNo || '--' }}</span
                        >
                      </div>
                      <div class="tray-info-row" v-if="tray.batchTaskNo">
                        <span class="tray-detail"
                          >作业号：{{ tray.batchTaskNo }}</span
                        >
                        <span class="tray-detail"
                          >产线：{{ tray.lineCode || '--' }}</span
                        >
                      </div>
                      <div class="tray-info-row" v-if="tray.itemCode">
                        <span class="tray-detail"
                          >物料：{{ tray.itemCode }}</span
                        >
                        <span class="tray-detail"
                          >数量：{{ tray.quantity || '--' }}
                          {{ tray.unitCode || '' }}</span
                        >
                      </div>
                      <div class="tray-info-row" v-if="tray.sourceType">
                        <span class="tray-detail"
                          >来源：{{ sourceTypeLabel(tray.sourceType) }}</span
                        >
                        <span class="tray-detail" v-if="tray.palletCode"
                          >托盘码：{{ tray.palletCode }}</span
                        >
                      </div>
                      <div class="tray-info-row" v-if="tray.productionDate">
                        <span class="tray-detail"
                          >生产日期：{{ tray.productionDate }}</span
                        >
                        <span class="tray-detail"
                          >质量：{{ tray.qualityStatus || '--' }}</span
                        >
                      </div>
                      <div class="tray-info-row">
                        <span class="tray-detail"
                          >品种：{{ formatSpec(tray.specCode) }}</span
                        >
                        <span class="tray-detail"
                          >半托：{{ tray.halfPallet === 1 ? '是' : '否' }}</span
                        >
                      </div>
                      <div class="tray-info-row">
                        <span class="tray-detail"
                          >规格：{{ tray.specSize || '--' }}</span
                        >
                        <span class="tray-detail"
                          >重量：{{ tray.weight || '--' }}</span
                        >
                      </div>
                      <div class="tray-info-row" v-if="tray.palletStation">
                        <span class="tray-detail"
                          >码垛：{{ tray.palletStation }}</span
                        >
                      </div>
                      <div class="tray-info-row" v-if="tray.taskNo">
                        <span class="tray-detail"
                          >任务号：{{ tray.taskNo }}</span
                        >
                      </div>
                      <div class="tray-info-row" v-if="tray.rejectCode">
                        <span class="tray-detail"
                          >去向：{{
                            tray.rejectCode === 1 ? '正常' : '剔除'
                          }}</span
                        >
                        <span class="tray-detail">{{
                          tray.rejectReason || '--'
                        }}</span>
                      </div>
                      <span class="tray-time">{{ tray.loadTime || '--' }}</span>
                    </div>
                    <div class="tray-actions">
                      <el-button
                        type="primary"
                        size="small"
                        icon="ArrowUp"
                        circle
                        :disabled="index === 0"
                        @click.stop="moveTrayUp(index)"
                        class="move-btn"
                      ></el-button>
                      <el-button
                        type="primary"
                        size="small"
                        icon="ArrowDown"
                        circle
                        :disabled="index === nowTrays.length - 1"
                        @click.stop="moveTrayDown(index)"
                        class="move-btn"
                      ></el-button>
                      <el-button
                        type="danger"
                        size="small"
                        icon="Delete"
                        circle
                        @click.stop="deleteTray(tray, index)"
                      ></el-button>
                    </div>
                  </div>
                </template>
                <div v-else class="empty-state">
                  <el-icon><Box /></el-icon>
                  <p>暂无货物</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 测试面板 -->
    <div class="test-panel-container">
      <!-- 测试按钮 -->
      <div class="test-toggle-btn" @click="showTestPanel = !showTestPanel">
        <el-icon><Setting /></el-icon>
      </div>
      <!-- 测试面板 -->
      <div class="test-panel" :class="{ collapsed: !showTestPanel }">
        <div class="test-panel-header">
          <span>测试面板</span>
          <el-icon @click.stop="showTestPanel = false"><Close /></el-icon>
        </div>
        <div class="test-panel-content">
          <div class="test-section">
            <span class="test-label">调试模式:</span>
            <div class="scan-simulate-row">
              <el-switch v-model="debugMode" size="small" />
              <span class="debug-mode-hint"
                >开启后 1009 请求不做校验直接下发任务号</span
              >
            </div>
          </div>
          <div class="test-section">
            <span class="test-label">模拟扫码:</span>
            <div class="qrcode-test-container">
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">1009</span>
                <el-input
                  v-model="palletScanCode"
                  size="small"
                  placeholder="1009条码"
                  class="qrcode-input"
                ></el-input>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulate1009Request"
                >
                  1009请求
                </el-button>
              </div>
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">A工位</span>
                <el-input
                  v-model="stationAEmptyTrayCode"
                  size="small"
                  placeholder="A工位条码"
                  class="qrcode-input"
                ></el-input>
              </div>
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">B工位</span>
                <el-input
                  v-model="stationBEmptyTrayCode"
                  size="small"
                  placeholder="B工位条码"
                  class="qrcode-input"
                ></el-input>
              </div>
            </div>
          </div>
          <div class="test-section">
            <span class="test-label">模拟10012:</span>
            <div class="qrcode-test-container">
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">任务号</span>
                <el-input
                  v-model="taskNo10012Input"
                  size="small"
                  placeholder="10012虚拟ID"
                  class="qrcode-input"
                ></el-input>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulate10012TaskChange"
                >
                  触发
                </el-button>
              </div>
            </div>
          </div>
          <div class="test-section">
            <span class="test-label">模拟10014:</span>
            <div class="qrcode-test-container">
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">任务号</span>
                <el-input
                  v-model="taskNo10014Input"
                  size="small"
                  placeholder="10014虚拟ID"
                  class="qrcode-input"
                ></el-input>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulate10014TaskChange"
                >
                  触发
                </el-button>
              </div>
            </div>
          </div>
          <div class="test-section">
            <span class="test-label">模拟码垛:</span>
            <div class="qrcode-test-container">
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">A数量</span>
                <el-input
                  v-model="stationAPalletQtyInput"
                  size="small"
                  :placeholder="'当前 ' + stationAPalletQty"
                  class="qrcode-input"
                ></el-input>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulateStationPalletQty('A')"
                >
                  触发
                </el-button>
              </div>
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">B数量</span>
                <el-input
                  v-model="stationBPalletQtyInput"
                  size="small"
                  :placeholder="'当前 ' + stationBPalletQty"
                  class="qrcode-input"
                ></el-input>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulateStationPalletQty('B')"
                >
                  触发
                </el-button>
              </div>
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">成功</span>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulateGrabSuccess"
                >
                  抓取成功
                </el-button>
              </div>
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">A完成</span>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulatePalletDone('A', 1)"
                >
                  置1
                </el-button>
                <el-button size="small" @click="simulatePalletDone('A', 0)">
                  置0
                </el-button>
              </div>
              <div class="scan-simulate-row">
                <span class="scan-simulate-label">B完成</span>
                <el-button
                  type="warning"
                  size="small"
                  @click="simulatePalletDone('B', 1)"
                >
                  置1
                </el-button>
                <el-button size="small" @click="simulatePalletDone('B', 0)">
                  置0
                </el-button>
              </div>
            </div>
          </div>
          <div class="test-section">
            <span class="test-label">模拟订单:</span>
            <el-button
              type="primary"
              size="small"
              @click="simulateOrderDialogVisible = true"
            >
              模拟订单
            </el-button>
          </div>
          <div class="test-section">
            <span class="test-label">模拟贴标箱码:</span>
            <div class="qrcode-test-container">
              <div class="qrcode-input-group">
                <el-input
                  v-model="labelBarcodeInput"
                  size="small"
                  placeholder="TEST-BOX 箱码，空则自动生成"
                  class="qrcode-input"
                ></el-input>
              </div>
              <el-button
                type="primary"
                size="small"
                :loading="labelingGoods"
                @click="simulateMesLabel"
              >
                模拟贴标
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 手动操作面板：自写浮层，位置见 MANUAL_PANEL_INIT，标题栏可拖动 -->
    <div
      ref="manualPanel"
      class="manual-control-drawer"
      :class="{ open: manualDrawerVisible }"
      :style="{ left: manualPanelPos.x + 'px', top: manualPanelPos.y + 'px' }"
    >
      <div class="manual-panel-header" @mousedown="startManualPanelDrag">
        <span class="manual-panel-title">
          <el-icon><Operation /></el-icon>
          手动操作面板
        </span>
        <el-icon class="manual-panel-close" @click="closeManualPanel"
          ><Close />
        </el-icon>
      </div>
      <div class="manual-panel-body">
        <!-- 手自动模式切换 DB1001.DBW30 -->
        <div class="manual-row">
          <div class="manual-row-label">运行模式</div>
          <button
            type="button"
            class="manual-mode-btn"
            :class="manualMode === 1 ? 'is-auto' : 'is-manual'"
            @click="toggleManualMode"
          >
            <span class="manual-mode-track"><i></i></span>
            <span>{{ manualMode === 1 ? '自动模式' : '手动模式' }}</span>
          </button>
        </div>

        <!-- 手动执行电机编号 DB1001.DBW24/26/28 -->
        <div class="manual-row manual-row--top">
          <div class="manual-row-label">执行电机</div>
          <div class="manual-motor-list">
            <el-select
              v-for="(slot, index) in manualMotorSlots"
              :key="'motor-slot-' + index"
              v-model="slot.value"
              :placeholder="`电机${index + 1}`"
              :disabled="manualMode !== 0"
              @change="handleManualMotorChange(index, $event)"
            >
              <el-option :value="0" label="未选择" />
              <el-option
                v-for="no in 15"
                :key="no"
                :value="1000 + no"
                :label="10000 + no + '电机'"
              />
            </el-select>
          </div>
        </div>

        <!-- 点动 DBW34/32/36/38/56/58 按1松0 -->
        <div class="manual-action-grid">
          <button
            type="button"
            class="manual-action"
            :class="{ active: manualJogStates.init }"
            :disabled="manualMode !== 0"
            @mousedown="jogPress('init')"
            @mouseup="jogRelease('init')"
            @mouseleave="jogRelease('init')"
          >
            <el-icon><Refresh /></el-icon>
            <span>初始化</span>
          </button>
          <button
            type="button"
            class="manual-action manual-action--start"
            :class="{ active: manualJogStates.start }"
            :disabled="manualMode !== 0"
            @mousedown="jogPress('start')"
            @mouseup="jogRelease('start')"
            @mouseleave="jogRelease('start')"
          >
            <el-icon><VideoPlay /></el-icon>
            <span>手动启动</span>
          </button>
          <button
            type="button"
            class="manual-action"
            :class="{ active: manualJogStates.up }"
            :disabled="manualMode !== 0"
            @mousedown="jogPress('up')"
            @mouseup="jogRelease('up')"
            @mouseleave="jogRelease('up')"
          >
            <el-icon><Top /></el-icon>
            <span>上升</span>
          </button>
          <button
            type="button"
            class="manual-action"
            :class="{ active: manualJogStates.down }"
            :disabled="manualMode !== 0"
            @mousedown="jogPress('down')"
            @mouseup="jogRelease('down')"
            @mouseleave="jogRelease('down')"
          >
            <el-icon><Bottom /></el-icon>
            <span>下降</span>
          </button>
          <button
            type="button"
            class="manual-action"
            :class="{ active: manualJogStates.center }"
            :disabled="manualMode !== 0"
            @mousedown="jogPress('center')"
            @mouseup="jogRelease('center')"
            @mouseleave="jogRelease('center')"
          >
            <el-icon><Aim /></el-icon>
            <span>居中</span>
          </button>
          <button
            type="button"
            class="manual-action"
            :class="{ active: manualJogStates.block }"
            :disabled="manualMode !== 0"
            @mousedown="jogPress('block')"
            @mouseup="jogRelease('block')"
            @mouseleave="jogRelease('block')"
          >
            <el-icon><Remove /></el-icon>
            <span>阻挡</span>
          </button>
        </div>
        <div class="manual-tip">
          初始化、手动启动、上升、下降、居中、阻挡需按住，松开即复位
        </div>
      </div>
    </div>

    <el-dialog
      v-model="simulateOrderDialogVisible"
      title="模拟订单"
      width="460px"
      append-to-body
    >
      <p class="simulate-order-tip">
        按 M02 生成一条未开始的测试订单：A、B 工位使用同一物料，新贴码箱按
        A、B、A、B 交替分配。选择有半托时，原箱放在 A 工位，半托字为
        10。所有业务编码均带 TEST 前缀并标记为模拟，不在正式参数中混用。
      </p>
      <template #footer>
        <el-button @click="simulateOrderDialogVisible = false">取消</el-button>
        <el-button
          :loading="simulatingOrder"
          @click="createSimulatedOrder(false)"
        >
          无半托
        </el-button>
        <el-button
          type="warning"
          :loading="simulatingOrder"
          @click="createSimulatedOrder(true)"
        >
          有半托
        </el-button>
      </template>
    </el-dialog>

    <!-- 半托首箱数量确认：警告面板，不盖住整屏 -->
    <!-- 订单查询对话框 -->
    <OrderQueryDialog v-model:visible="orderQueryDialogVisible" />
  </div>
</template>

<script>
import HttpUtil from '@/utils/HttpUtil';
import { ipcRenderer } from 'electron';
import OrderQueryDialog from '@/components/OrderQueryDialog.vue';
import {
  mesProductLabel,
  halfPalletLabel,
  pickRandomProduct
} from '@/utils/mesProductCatalog';

const remote = require('electron').remote;

// 手动点动点位地址（按1松0）与名称
const MANUAL_JOG_ADDRS = {
  init: 'W_DBW34',
  start: 'W_DBW32',
  up: 'W_DBW36',
  down: 'W_DBW38',
  center: 'W_DBW56',
  block: 'W_DBW58'
};
const MANUAL_JOG_NAMES = {
  init: '初始化',
  start: '手动启动',
  up: '上升',
  down: '下降',
  center: '居中',
  block: '阻挡'
};
// 手动执行电机编号点位地址（未选择写0，电机1001-1015）
const MANUAL_MOTOR_ADDRS = ['W_DBW24', 'W_DBW26', 'W_DBW28'];
// 手动操作面板初始位置：right 距窗口右边缘，top 距窗口上边缘，单位像素
const MANUAL_PANEL_INIT = { right: 50, top: 180 };

export default {
  name: 'MainPage',
  components: {
    OrderQueryDialog
  },
  data() {
    return {
      sampleInfo: {
        field1: '',
        field2: '',
        field3: '',
        field4: ''
      },
      showTestPanel: false,
      // 调试模式：开启后 1009 请求跳过条码、上货队列与订单校验
      debugMode: false,
      orderQueryDialogVisible: false,
      ordersList: [],
      ordersLoading: false,
      simulateOrderDialogVisible: false,
      simulatingOrder: false,
      labelBarcodeInput: '',
      labelingGoods: false,
      labelEventAfterId: '0',
      labelEventTimer: null,
      labelEventPolling: false,
      labelEventPollingStopped: false,
      mesLabelCode: '',
      // 手动操作面板
      manualDrawerVisible: false,
      manualPanelPos: { x: 0, y: 0 },
      // 手自动模式（DB1001.DBW30：手动0、自动1），默认手动
      manualMode: 0,
      // 手动执行电机编号1/2/3（DB1001.DBW24/26/28，0为未选择）
      manualMotorSlots: [{ value: 0 }, { value: 0 }, { value: 0 }],
      // 点动按钮按下状态（按1松0）
      manualJogStates: {
        init: false,
        start: false,
        up: false,
        down: false,
        center: false,
        block: false
      },
      buttonStates: {
        start: false,
        stop: false,
        reset: false,
        fault_reset: false,
        clear: false
      },
      activeLogType: 'running',
      runningLogs: [], // 修改为空数组
      alarmLogs: [], // 修改为空数组
      // 故障字当前值，上升沿对照 alarmMapping 记报警日志
      alarmPoints: {
        DBW4: 0, // 区域报警
        DBW92: 0, // 10001故障
        DBW94: 0, // 10002故障
        DBW96: 0, // 10006故障
        DBW98: 0, // 10007故障
        DBW100: 0, // 10008故障
        DBW102: 0, // 10009故障
        DBW104: 0, // 10012故障
        DBW106: 0, // 10013故障
        DBW108: 0, // 10014故障
        DBW110: 0 // 10003故障
      },
      alarmMapping: {
        DBW4: {
          bit0: '机器人故障报警',
          bit1: '输送线故障',
          bit3: '急停报警'
        },
        DBW92: {
          bit8: '10001故障-进出货异常报警',
          bit9: '10001故障-堵货报警',
          bit10: '10001故障-电机异常',
          bit11: '10001故障-线体接收货物超时'
        },
        DBW94: {
          bit8: '10002故障-进出货异常报警',
          bit9: '10002故障-堵货报警',
          bit10: '10002故障-电机异常',
          bit11: '10002故障-线体接收货物超时'
        },
        DBW96: {
          bit8: '10006故障-顶升电机异常报警',
          bit9: '10006故障-皮带电机报警',
          bit10: '10006故障-滚筒电机报警',
          bit11: '10006故障-进出货异常报警',
          bit12: '10006故障-堵货报警',
          bit13: '10006故障-线体接收货物超时'
        },
        DBW98: {
          bit8: '10007故障-进出货异常报警',
          bit9: '10007故障-堵货报警',
          bit10: '10007故障-电机异常',
          bit11: '10007故障-线体接收货物超时'
        },
        DBW100: {
          bit8: '10008故障-进出货异常报警',
          bit9: '10008故障-堵货报警',
          bit10: '10008故障-电机异常',
          bit11: '10008故障-线体接收货物超时'
        },
        DBW102: {
          bit8: '10009故障-进出货异常报警',
          bit9: '10009故障-堵货报警',
          bit10: '10009故障-任务号异常报警',
          bit11: '10009故障-电机异常',
          bit12: '10009故障-线体接收货物超时'
        },
        DBW104: {
          bit8: '10012故障-顶升电机异常报警',
          bit9: '10012故障-皮带电机报警',
          bit10: '10012故障-滚筒电机报警',
          bit11: '10012故障-进出货异常报警',
          bit12: '10012故障-堵货报警',
          bit13: '10012故障-线体接收货物超时'
        },
        DBW106: {
          bit8: '10013故障-进出货异常报警',
          bit9: '10013故障-堵货报警',
          bit10: '10013故障-任务号异常报警',
          bit11: '10013故障-电机异常',
          bit12: '10013故障-线体接收货物超时'
        },
        DBW108: {
          bit8: '10014故障-进出货异常报警',
          bit9: '10014故障-堵货报警',
          bit10: '10014故障-任务号异常报警',
          bit11: '10014故障-电机异常',
          bit12: '10014故障-线体接收货物超时'
        },
        DBW110: {
          bit8: '10003故障-进出货异常报警',
          bit9: '10003故障-堵货报警',
          bit10: '10003故障-电机异常',
          bit11: '10003故障-线体接收货物超时'
        }
      },
      nowTrays: [],
      draggedTray: null,
      draggedTrayIndex: null,
      dragSourceQueue: null,
      isQueueExpanded: false,
      selectedQueueIndex: 0,
      isDragging: false,
      queues: [
        {
          id: 1,
          queueName: '上货区',
          trayInfo: []
        },
        {
          id: 2,
          queueName: 'A工位',
          trayInfo: []
        },
        {
          id: 3,
          queueName: 'B工位',
          trayInfo: []
        },
        {
          id: 4,
          queueName: '分拣区',
          trayInfo: []
        }
      ],
      // 添加队列位置标识数据
      queueMarkers: [
        { id: 1, name: '上货区', queueId: 1, x: 760, y: 1660 },
        { id: 2, name: 'A工位', queueId: 2, x: 920, y: 950 },
        { id: 3, name: 'B工位', queueId: 3, x: 920, y: 220 },
        { id: 4, name: '分拣区', queueId: 4, x: 520, y: 400 }
      ],
      // 输送线流动箭头配置（坐标按平面图调整）
      conveyorArrows: [
        {
          x: 1970,
          y: 1490,
          width: 160,
          rotation: 180,
          arrowCount: 5
        },
        {
          x: 1120,
          y: 1490,
          width: 230,
          rotation: 180,
          arrowCount: 7
        },
        {
          x: 380,
          y: 1490,
          width: 200,
          rotation: 180,
          arrowCount: 6
        },
        {
          x: 230,
          y: 1030,
          width: 330,
          rotation: 270,
          arrowCount: 9
        },
        {
          x: 230,
          y: 350,
          width: 100,
          rotation: 270,
          arrowCount: 4
        },
        {
          x: 530,
          y: 590,
          width: 200,
          rotation: 0,
          arrowCount: 6
        }
      ],
      logId: 1000, // 添加一个日志ID计数器
      // DBW0 输送线看门狗心跳
      conveyorHeartbeat: 0,
      // DBW2 输送线当前运行状态
      conveyorRunStatus: 0,
      // DBW4 区域报警 BIT 0~7
      areaAlarm: {
        bit0: '0',
        bit1: '0',
        bit2: '0',
        bit3: '0',
        bit4: '0',
        bit5: '0',
        bit6: '0',
        bit7: '0'
      },
      // DBW6 对接输入信号 BIT 0~15
      photoelectricSignal: {
        bit0: '0',
        bit1: '0',
        bit2: '0',
        bit3: '0',
        bit4: '0',
        bit5: '0',
        bit6: '0',
        bit7: '0',
        bit8: '0',
        bit9: '0',
        bit10: '0',
        bit11: '0',
        bit12: '0',
        bit13: '0',
        bit14: '0',
        bit15: '0'
      },
      // DBW8 电机运行信号 BIT 0~15
      motorRunning: {
        bit0: '0',
        bit1: '0',
        bit2: '0',
        bit3: '0',
        bit4: '0',
        bit5: '0',
        bit6: '0',
        bit7: '0',
        bit8: '0',
        bit9: '0',
        bit10: '0',
        bit11: '0',
        bit12: '0',
        bit13: '0',
        bit14: '0',
        bit15: '0'
      },
      // DBW10 A工位当前码垛数量，DBW12 B工位当前码垛数量
      stationAPalletQty: 0,
      stationBPalletQty: 0,
      // DBW14 A工位码垛完成，DBW16 B工位码垛完成
      stationAPalletDone: 0,
      stationBPalletDone: 0,
      // DBW14 A工位码垛完成呼叫AGV出垛
      stationACallAgv: 0,
      // DBW16 B工位码垛完成呼叫AGV出垛
      stationBCallAgv: 0,
      // DBW18 机器人抓取成功
      robotGrabSuccess: 0,
      // DBB30 码垛位扫码信息
      palletScanCode: '',
      // DBW20/22/24/26 实时任务号
      taskNo10009: 0,
      taskNo10012: 0,
      taskNo10012Input: '',
      taskNo10013: 0,
      taskNo10014: 0,
      taskNo10014Input: '',
      stationAPalletQtyInput: '',
      stationBPalletQtyInput: '',
      batchFirstArrived: {},
      halfPalletAlarm: {
        visible: false,
        taskNo: 0,
        orderId: '',
        batchNo: '',
        productName: '',
        quantityA: 0,
        quantityB: 0
      },
      // DBW90 10009请求任务号
      requestTaskNo10009: 0,
      // DBB50 A工位空托盘码信息
      stationAEmptyTrayCode: '',
      // DBB70 B工位空托盘码信息
      stationBEmptyTrayCode: '',
      // A/B 工位对外上报 M04/M05 的工位编码（默认 STACK01 / STACK02）
      stationPositionCodes: {
        A: 'STACK01',
        B: 'STACK02'
      },
      // 人工清托标记：区分正常满托(FULL)与人工清场半托(PARTIAL)
      manualClearStations: {
        A: false,
        B: false
      },
      // 按“作业号|工位|托盘码”持久化稳定封托快照（requestId、completedAt、状态），多入口共用不换号不变时间
      stationM04Seals: {},
      // 记录各工位当前活动的封托 key，仅在可靠登记后允许下降沿清空队列
      stationActiveSealKeys: {
        A: '',
        B: ''
      },
      // 逐工位维护实际绑定（作业号、实际托盘码），托盘未搬离前不随全局订单结束丢失
      stationBindings: {
        A: { batchTaskNo: null, palletCode: null },
        B: { batchTaskNo: null, palletCode: null }
      },
      // 数据准备就绪标志位
      isDataReady: false
    };
  },
  computed: {
    currentLogs() {
      return this.activeLogType === 'running'
        ? this.runningLogs
        : this.alarmLogs;
    },
    unreadAlarms() {
      return this.alarmLogs.filter((log) => log.unread).length;
    },
    selectedQueue() {
      return this.queues[this.selectedQueueIndex];
    }
  },
  watch: {
    // A工位码垛数量增加：给分拣区未剔除货物打上A标记
    stationAPalletQty(newVal, oldVal) {
      if (!this.isDataReady) return;
      const next = Number(newVal);
      const prev = Number(oldVal);
      if (next > prev) {
        this.markPalletGoods('A', next - prev);
      }
    },
    // B工位码垛数量增加：给分拣区未剔除货物打上B标记
    stationBPalletQty(newVal, oldVal) {
      if (!this.isDataReady) return;
      const next = Number(newVal);
      const prev = Number(oldVal);
      if (next > prev) {
        this.markPalletGoods('B', next - prev);
      }
    },
    // 抓取成功上升沿：先于码垛完成把已标记货物移入对应A/B队列，避免同轮到达漏箱
    robotGrabSuccess(newVal, oldVal) {
      if (!this.isDataReady) return;
      if (Number(oldVal) === 0 && Number(newVal) !== 0) {
        this.moveMarkedGoodsToStationQueues();
      }
    },
    // A工位码垛完成：上升沿先逐托上报M04，下降沿仅在已可靠登记时清空A队列并复位本托标记
    async stationAPalletDone(newVal, oldVal) {
      if (!this.isDataReady) return;
      const next = Number(newVal);
      const prev = Number(oldVal);
      if (prev === 0 && next !== 0) {
        this.addLog('A工位码垛完成，准备上报 M04 托盘结果');
        await this.reportStationPalletToWcs('A', { trigger: 'plc_done' });
        this.maybePushLineStatusSnapshot(true);
      }
      if (prev !== 0 && next === 0) {
        this.handleStationPalletReset('A');
      }
    },
    // B工位码垛完成：上升沿先逐托上报M04，下降沿仅在已可靠登记时清空B队列并复位本托标记
    async stationBPalletDone(newVal, oldVal) {
      if (!this.isDataReady) return;
      const next = Number(newVal);
      const prev = Number(oldVal);
      if (prev === 0 && next !== 0) {
        this.addLog('B工位码垛完成，准备上报 M04 托盘结果');
        await this.reportStationPalletToWcs('B', { trigger: 'plc_done' });
        this.maybePushLineStatusSnapshot(true);
      }
      if (prev !== 0 && next === 0) {
        this.handleStationPalletReset('B');
      }
    },
    // 10014任务号从0变为非0
    taskNo10014(newVal, oldVal) {
      if (!this.isDataReady) return;
      if (Number(oldVal) === 0 && Number(newVal) !== 0) {
        this.handle10014Arrive(Number(newVal));
      }
    },
    // 10012任务号从0变为非0
    taskNo10012(newVal, oldVal) {
      if (!this.isDataReady) return;
      if (Number(oldVal) === 0 && Number(newVal) !== 0) {
        this.handle10012Arrive(Number(newVal));
      }
    },
    // 10009请求任务号上升沿
    requestTaskNo10009(newVal, oldVal) {
      if (!this.isDataReady) return;
      if (Number(oldVal) === 0 && Number(newVal) !== 0) {
        this.handle10009ScanRequest();
      }
    }
  },
  mounted() {
    this.$nextTick(() => this.placeManualPanel());
    this.initializeMarkers();
    Promise.all([
      this.loadQueueInfoFromDatabase(),
      this.refreshOrders()
    ]).finally(() => this.startLabelEventPolling());
    // 数据加载完成后创建监听（上货区、A工位、B工位）
    this._queueWatchers = []; // 保存 watcher 取消函数
    this._queueInitDone = false; // 初始化标记，跳过首次赋值触发的watch
    this.$nextTick(() => {
      this.queues.forEach((queue, index) => {
        const unwatch = this.$watch(`queues.${index}`, {
          handler() {
            if (!this._queueInitDone) return;
            this.updateQueueInfo(queue.id);
          },
          deep: true
        });
        this._queueWatchers.push(unwatch);
      });
    });
    // 保存监听器引用，以便组件销毁时移除，避免重复注册和内存泄漏
    this.receivedMsgHandler = (event, values) => {
      void event;
      const getBit = (word, bitIndex) => ((word >> bitIndex) & 1).toString();

      // DBW0 输送线看门狗心跳
      const nextHeartbeat = Number(values.DBW0 ?? 0);
      if (
        this._lastHeartbeatVal !== undefined &&
        this._lastHeartbeatVal !== null &&
        nextHeartbeat !== this._lastHeartbeatVal
      ) {
        this._lastHeartbeatChangeAt = Date.now();
      }
      this._lastHeartbeatVal = nextHeartbeat;
      this.conveyorHeartbeat = nextHeartbeat;
      // DBW2 输送线当前运行状态
      this.conveyorRunStatus = Number(values.DBW2 ?? 0);

      // DBW4 区域报警 BIT 0~7
      let word4 = this.convertToWord(values.DBW4 ?? 0);
      this.areaAlarm.bit0 = getBit(word4, 8);
      this.areaAlarm.bit1 = getBit(word4, 9);
      this.areaAlarm.bit2 = getBit(word4, 10);
      this.areaAlarm.bit3 = getBit(word4, 11);
      this.areaAlarm.bit4 = getBit(word4, 12);
      this.areaAlarm.bit5 = getBit(word4, 13);
      this.areaAlarm.bit6 = getBit(word4, 14);
      this.areaAlarm.bit7 = getBit(word4, 15);

      // DBW6 对接输入信号 BIT 0~15
      let word6 = this.convertToWord(values.DBW6 ?? 0);
      this.photoelectricSignal.bit0 = getBit(word6, 8);
      this.photoelectricSignal.bit1 = getBit(word6, 9);
      this.photoelectricSignal.bit2 = getBit(word6, 10);
      this.photoelectricSignal.bit3 = getBit(word6, 11);
      this.photoelectricSignal.bit4 = getBit(word6, 12);
      this.photoelectricSignal.bit5 = getBit(word6, 13);
      this.photoelectricSignal.bit6 = getBit(word6, 14);
      this.photoelectricSignal.bit7 = getBit(word6, 15);
      this.photoelectricSignal.bit8 = getBit(word6, 0);
      this.photoelectricSignal.bit9 = getBit(word6, 1);
      this.photoelectricSignal.bit10 = getBit(word6, 2);
      this.photoelectricSignal.bit11 = getBit(word6, 3);
      this.photoelectricSignal.bit12 = getBit(word6, 4);
      this.photoelectricSignal.bit13 = getBit(word6, 5);
      this.photoelectricSignal.bit14 = getBit(word6, 6);
      this.photoelectricSignal.bit15 = getBit(word6, 7);

      // DBW8 电机运行信号 BIT 0~15
      let word8 = this.convertToWord(values.DBW8 ?? 0);
      this.motorRunning.bit0 = getBit(word8, 8);
      this.motorRunning.bit1 = getBit(word8, 9);
      this.motorRunning.bit2 = getBit(word8, 10);
      this.motorRunning.bit3 = getBit(word8, 11);
      this.motorRunning.bit4 = getBit(word8, 12);
      this.motorRunning.bit5 = getBit(word8, 13);
      this.motorRunning.bit6 = getBit(word8, 14);
      this.motorRunning.bit7 = getBit(word8, 15);
      this.motorRunning.bit8 = getBit(word8, 0);
      this.motorRunning.bit9 = getBit(word8, 1);
      this.motorRunning.bit10 = getBit(word8, 2);
      this.motorRunning.bit11 = getBit(word8, 3);
      this.motorRunning.bit12 = getBit(word8, 4);
      this.motorRunning.bit13 = getBit(word8, 5);
      this.motorRunning.bit14 = getBit(word8, 6);
      this.motorRunning.bit15 = getBit(word8, 7);

      // DBW10 A工位当前码垛数量
      this.stationAPalletQty = Number(values.DBW10 ?? 0);
      // DBW12 B工位当前码垛数量
      this.stationBPalletQty = Number(values.DBW12 ?? 0);
      // DBW18 机器人抓取成功（先于码垛完成赋值，确保同轮先入队再封托）
      this.robotGrabSuccess = Number(values.DBW18 ?? 0);
      // DBW14 A工位码垛完成
      this.stationAPalletDone = Number(values.DBW14 ?? 0);
      // DBW16 B工位码垛完成
      this.stationBPalletDone = Number(values.DBW16 ?? 0);

      // DBB30 10009扫码
      this.palletScanCode = values.DBB30 ?? '';
      // DBW20-26 四段任务号
      this.taskNo10009 = Number(values.DBW20 ?? 0);
      this.taskNo10012 = Number(values.DBW22 ?? 0);
      this.taskNo10013 = Number(values.DBW24 ?? 0);
      this.taskNo10014 = Number(values.DBW26 ?? 0);
      // DBW90 10009请求任务号
      this.requestTaskNo10009 = Number(values.DBW90 ?? 0);
      // DBB50 A工位空托盘码，DBB70 B工位空托盘码
      this.stationAEmptyTrayCode = values.DBB50 ?? '';
      this.stationBEmptyTrayCode = values.DBB70 ?? '';

      // 区域报警与设备故障字：上升沿记报警日志
      const oldAlarmPoints = { ...this.alarmPoints };
      this.alarmPoints.DBW4 = word4;
      this.alarmPoints.DBW92 = this.convertToWord(values.DBW92 ?? 0);
      this.alarmPoints.DBW94 = this.convertToWord(values.DBW94 ?? 0);
      this.alarmPoints.DBW96 = this.convertToWord(values.DBW96 ?? 0);
      this.alarmPoints.DBW98 = this.convertToWord(values.DBW98 ?? 0);
      this.alarmPoints.DBW100 = this.convertToWord(values.DBW100 ?? 0);
      this.alarmPoints.DBW102 = this.convertToWord(values.DBW102 ?? 0);
      this.alarmPoints.DBW104 = this.convertToWord(values.DBW104 ?? 0);
      this.alarmPoints.DBW106 = this.convertToWord(values.DBW106 ?? 0);
      this.alarmPoints.DBW108 = this.convertToWord(values.DBW108 ?? 0);
      this.alarmPoints.DBW110 = this.convertToWord(values.DBW110 ?? 0);
      this.checkAlarmPoints(oldAlarmPoints);
      this.maybePushLineStatusSnapshot(false);
    };
    ipcRenderer.on('receivedMsg', this.receivedMsgHandler);
    // 给PLC数据加载时间
    this._dataReadyTimer = setTimeout(() => {
      this.addLog('isDataReady数据加载完成');
      this.isDataReady = true;
    }, 3000);
  },
  methods: {
    // 获取队列托盘数量
    getQueueTrayCount(queueId) {
      const queue = this.queues.find((item) => item.id === queueId);
      return queue?.trayInfo?.length || 0;
    },
    getStationPalletQty(queueId) {
      if (queueId === 2) return this.stationAPalletQty;
      if (queueId === 3) return this.stationBPalletQty;
      return 0;
    },
    cleanPlcCode(raw) {
      return String(raw == null ? '' : raw)
        .replace(/\0/g, '')
        .trim();
    },
    buildStableM04RequestId(station, sealKey) {
      // 32-bit FNV-1a hex hash，确保任意长度作业号下同一工位不同托盘均不冲突且总长 <= 32 字符。
      let hash = 2166136261;
      for (let i = 0; i < sealKey.length; i += 1) {
        hash ^= sealKey.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      const hex = (hash >>> 0).toString(16).padStart(8, '0').toUpperCase();
      const stamp = this.generateOrderTimeStamp();
      return `M04-${station}-${hex}-${stamp}`.slice(0, 64);
    },
    handleStationPalletReset(station) {
      const runningM02 = this.ordersList.find(
        (item) => item.orderStatus === 1 && item.orderSource === 'M02'
      );
      const queueId = station === 'A' ? 2 : 3;
      const queue = this.queues.find((item) => item.id === queueId);
      const trays =
        queue && Array.isArray(queue.trayInfo) ? queue.trayInfo : [];
      const hasBoxes = trays.length > 0;
      const activeKey = this.stationActiveSealKeys[station];
      const seal = activeKey ? this.stationM04Seals[activeKey] : null;
      let canClear = !runningM02 || !hasBoxes;
      if (
        !canClear &&
        seal &&
        (seal.status === 'confirmed' || seal.status === 'pending_retry') &&
        Array.isArray(seal.boxCodes)
      ) {
        const currentPalletCode = this.resolveActualStationPalletCode(station);
        const expectedKey = currentPalletCode
          ? `${runningM02.batchTaskNo}|${station}|${currentPalletCode}`
          : '';
        if (expectedKey && expectedKey === activeKey) {
          const currentBoxes = this.buildM04BoxesForStation(
            station,
            runningM02,
            currentPalletCode,
            trays
          );
          const currentCodes = currentBoxes
            .map((b) => (b && b.boxCode ? String(b.boxCode) : ''))
            .filter(Boolean)
            .sort();
          const sealedCodes = [...seal.boxCodes].sort();
          canClear =
            currentCodes.length === sealedCodes.length &&
            currentCodes.every((c, idx) => c === sealedCodes[idx]);
        }
      }
      if (!canClear) {
        this.addLog(
          `${station}工位完成信号复位，但 M04 尚未可靠登记或当前箱清单与已登记清单不一致，保留队列防丢箱请人工核对`,
          'alarm'
        );
        this.maybePushLineStatusSnapshot(true);
        return;
      }
      this.clearStationQueueAfterPalletChange(station);
      this.manualClearStations[station] = false;
      this.stationActiveSealKeys[station] = '';
      this.stationBindings[station] = { batchTaskNo: null, palletCode: null };
      this.maybePushLineStatusSnapshot(true);
    },
    clearStationPallet(station) {
      const addr = station === 'A' ? 'W_DBW20' : 'W_DBW22';
      this.$confirm(`确定要${station}清空码垛吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          this.manualClearStations[station] = true;
          const reportRes = await this.reportStationPalletToWcs(station, {
            trigger: 'manual_clear',
            palletType: 'PARTIAL'
          });
          if (!reportRes || !reportRes.okToProceed) {
            this.manualClearStations[station] = false;
            this.$message.error(
              (reportRes && reportRes.message) ||
                `${station}工位 M04 未可靠登记，已阻止强制清托指令`
            );
            return;
          }
          this.pulseWriteToPLC(addr, 1, 2000);
          this.addLog(`${station}工位尾箱清码垛，${addr}=1 持续 2 秒`);
        })
        .catch(() => {});
    },
    resolveActualStationPalletCode(station) {
      return this.cleanPlcCode(
        station === 'A'
          ? this.stationAEmptyTrayCode
          : this.stationBEmptyTrayCode
      );
    },
    resolveStationPalletCode(station, order) {
      const scanned = this.resolveActualStationPalletCode(station);
      if (scanned) return scanned;
      if (order && order.partialPalletCode) {
        const half = Number(order.halfPalletCode || 0);
        const stationHasHalf =
          (station === 'A' && (half === 10 || half === 11)) ||
          (station === 'B' && (half === 1 || half === 11));
        if (stationHasHalf) {
          return this.cleanPlcCode(order.partialPalletCode);
        }
      }
      return '';
    },
    buildM04BoxesForStation(station, order, palletCode, trays) {
      const boxes = [];
      const seen = new Set();
      const isContinuingPartial =
        order &&
        order.partialPalletCode &&
        this.cleanPlcCode(order.partialPalletCode) === palletCode;
      if (isContinuingPartial && Array.isArray(order.goodsList)) {
        order.goodsList.forEach((g) => {
          if (g.sourceType !== 'ORIGINAL' || !g.boxCode) return;
          const code = String(g.boxCode);
          if (seen.has(code)) return;
          seen.add(code);
          boxes.push({
            boxCode: code,
            batchTaskNo: g.batchTaskNo || '',
            itemCode: g.itemCode || order.itemCode,
            batchNo: g.batchNo || order.batchNo,
            productionDate: g.productionDate || order.productionDate,
            productionLotNo:
              g.productionLotNo ||
              g.batchNo ||
              order.productionLotNo ||
              order.batchNo,
            qualityStatus: g.qualityStatus || order.qualityStatus,
            quantity: Number(g.quantity || order.quantityPerBox || 1),
            unitCode: g.unitCode || order.unitCode
          });
        });
      }
      (trays || []).forEach((tray) => {
        const code = String(tray.boxCode || tray.labelCode || '').trim();
        if (!code || seen.has(code)) return;
        const trayPalletCode = this.cleanPlcCode(tray.palletCode);
        // 换入新托（如 TP003）时，忽略队列中明确属于另一只旧托（如 TP001）的残留箱。
        if (trayPalletCode && palletCode && trayPalletCode !== palletCode) {
          return;
        }
        seen.add(code);
        boxes.push({
          boxCode: code,
          batchTaskNo: tray.batchTaskNo || order.batchTaskNo,
          itemCode: tray.itemCode || order.itemCode,
          batchNo: tray.batchNo || order.batchNo,
          productionDate: tray.productionDate || order.productionDate,
          productionLotNo:
            tray.productionLotNo ||
            tray.batchNo ||
            order.productionLotNo ||
            order.batchNo,
          qualityStatus: tray.qualityStatus || order.qualityStatus,
          quantity: Number(tray.quantity || order.quantityPerBox || 1),
          unitCode: tray.unitCode || order.unitCode
        });
      });
      return boxes;
    },
    flushPendingMarkedGoodsForStation(station) {
      const sortQueue = this.queues.find((item) => item.id === 4);
      const trays =
        sortQueue && Array.isArray(sortQueue.trayInfo)
          ? sortQueue.trayInfo
          : [];
      // 无论抓取脉冲是否已经回零，只要分拣区已按数量增量标给该工位，封托前先完成归集。
      const hasMarkedForStation = trays.some(
        (tray) => tray.palletStation === station
      );
      if (hasMarkedForStation) {
        this.moveMarkedGoodsToStationQueues();
      }
    },
    isStationLockedForPartialPallet(station, order) {
      if (!order || !order.partialPalletCode) return false;
      const half = Number(order.halfPalletCode || 0);
      return (
        (station === 'A' && (half === 10 || half === 11)) ||
        (station === 'B' && (half === 1 || half === 11))
      );
    },
    async reportStationPalletToWcs(station, options = {}) {
      try {
        this.hydrateStationStateFromOrders(
          options.order ? [options.order, ...this.ordersList] : this.ordersList
        );
        // 先归集已标给该工位的分拣区货物，兼容抓取脉冲先回零、数量/完成分帧到达的时序。
        this.flushPendingMarkedGoodsForStation(station);

        const queueId = station === 'A' ? 2 : 3;
        const queue = this.queues.find((item) => item.id === queueId);
        const trays =
          queue && Array.isArray(queue.trayInfo) ? queue.trayInfo : [];
        const actualScannedCode = this.resolveActualStationPalletCode(station);
        const order =
          options.order ||
          this.ordersList.find(
            (item) => item.orderStatus === 1 && item.orderSource === 'M02'
          );

        // 无运行中 M02 订单时：若在位托盘已有已核清的 M04 记录且箱清单一致，允许“先完单再清托”且不重发 M04；
        // 否则若遗留未核清的 M02 货物，禁止放行强制清托指令。
        if (!order || order.orderSource !== 'M02' || !order.batchTaskNo) {
          const hasOrphanM02Boxes = trays.some(
            (t) =>
              t &&
              (t.sourceType === 'NEW' ||
                t.sourceType === 'ORIGINAL' ||
                Boolean(t.batchTaskNo))
          );
          if (hasOrphanM02Boxes) {
            const binding = this.stationBindings[station];
            const firstTrayBatch =
              (trays.find((t) => t && t.batchTaskNo) || {}).batchTaskNo || '';
            const candidateBatch =
              (binding && binding.batchTaskNo) || firstTrayBatch;
            const sealKey =
              candidateBatch && actualScannedCode
                ? `${candidateBatch}|${station}|${actualScannedCode}`
                : '';
            const seal = sealKey ? this.stationM04Seals[sealKey] : null;
            if (
              seal &&
              (seal.status === 'confirmed' ||
                seal.status === 'pending_retry') &&
              Array.isArray(seal.boxCodes) &&
              seal.boxCodes.length > 0
            ) {
              const sealedSet = new Set(seal.boxCodes);
              const queueCodes = trays
                .map((t) =>
                  t ? String(t.boxCode || t.labelCode || '').trim() : ''
                )
                .filter(Boolean);
              const allQueueBoxesSealed =
                queueCodes.length > 0 &&
                queueCodes.every((c) => sealedSet.has(c));
              if (allQueueBoxesSealed) {
                return {
                  okToProceed: true,
                  status: seal.status,
                  record: seal.record || null,
                  message: '已完成订单的在位托盘已核清 M04，允许人工清托'
                };
              }
            }
            const msg = `${station}工位存在未核清的 M02 货物但当前无运行中 M02 订单，已阻止清托`;
            this.addLog(msg, 'alarm');
            return {
              okToProceed: false,
              status: 'orphan_m02_boxes',
              message: msg
            };
          }
          return { okToProceed: true, status: 'no_pallet', message: '' };
        }

        // 若该工位仍绑定上一作业未移走的托盘，不以当前新作业重复上报。
        const currentBinding = this.stationBindings[station];
        if (
          currentBinding &&
          currentBinding.batchTaskNo &&
          currentBinding.batchTaskNo !== order.batchTaskNo &&
          actualScannedCode &&
          currentBinding.palletCode === actualScannedCode
        ) {
          return {
            okToProceed: true,
            status: 'other_order_pallet',
            message: `${station}工位仍为旧作业 ${currentBinding.batchTaskNo} 待取托盘，本次跳过`
          };
        }

        const isHalfStation = this.isStationLockedForPartialPallet(
          station,
          order
        );
        const plannedPartialCode = this.cleanPlcCode(order.partialPalletCode);
        const partialSealKey = plannedPartialCode
          ? `${order.batchTaskNo}|${station}|${plannedPartialCode}`
          : '';
        const partialSeal = partialSealKey
          ? this.stationM04Seals[partialSealKey]
          : null;
        const partialAlreadyReported = Boolean(
          partialSeal &&
            (partialSeal.status === 'confirmed' ||
              partialSeal.status === 'pending_retry')
        );

        // 首次续码原半托尚未回传前，严格核对实际扫码是否等于计划半托；
        // 原半托已回传移走后，同一作业同一工位换入的新托（如 TP003）按新托正常上报，不再误判错托。
        if (isHalfStation && plannedPartialCode && !partialAlreadyReported) {
          if (!actualScannedCode) {
            const msg = `${station}工位计划半托 ${plannedPartialCode} 尚未扫码到位，禁止按计划半托封托或清托`;
            this.addLog(msg, 'alarm');
            return {
              okToProceed: false,
              status: 'partial_not_arrived',
              message: msg
            };
          }
          if (actualScannedCode !== plannedPartialCode) {
            const msg = `${station}工位实际扫码 ${actualScannedCode} 与计划半托 ${plannedPartialCode} 不符，禁止上报请人工核对`;
            this.addLog(msg, 'alarm');
            return {
              okToProceed: false,
              status: 'wrong_pallet',
              message: msg
            };
          }
        }

        const palletCode = actualScannedCode;

        // 先合并原半托原箱与当前工位新箱，避免“原半托无新增箱”被误判为空托。
        const boxes = palletCode
          ? this.buildM04BoxesForStation(station, order, palletCode, trays)
          : [];

        // 无原箱、无新箱且无实际扫码托盘：工位空置，不虚构托盘码也不发 M04。
        if (!trays.length && !boxes.length && !palletCode) {
          if (options.trigger === 'manual_clear') {
            return {
              okToProceed: false,
              status: 'no_pallet_for_clear',
              message: `${station}工位无实物托盘且无在位货物，无需下发强制清托`
            };
          }
          return { okToProceed: true, status: 'no_pallet', message: '' };
        }
        if ((trays.length > 0 || boxes.length > 0) && !palletCode) {
          const msg = `${station}工位有 ${
            trays.length || boxes.length
          } 箱货物但未读取到实体托盘码，暂停 M04 上报请人工核对`;
          this.addLog(msg, 'alarm');
          return {
            okToProceed: false,
            status: 'missing_pallet_code',
            message: msg
          };
        }

        const palletType = !boxes.length
          ? 'EMPTY'
          : options.palletType ||
            (this.manualClearStations[station] ? 'PARTIAL' : 'FULL');
        const sealKey = `${order.batchTaskNo}|${station}|${palletCode}`;
        const currentBoxCodes = boxes.map((b) => b.boxCode).sort();
        const existingSeal = this.stationM04Seals[sealKey];

        if (
          existingSeal &&
          (existingSeal.status === 'confirmed' ||
            existingSeal.status === 'pending_retry')
        ) {
          const prevCodes = Array.isArray(existingSeal.boxCodes)
            ? existingSeal.boxCodes
            : [];
          const sameBoxes =
            prevCodes.length === currentBoxCodes.length &&
            prevCodes.every((c, idx) => c === currentBoxCodes[idx]);
          if (!sameBoxes) {
            const msg = `${station}工位已登记封托清单(${prevCodes.length}箱)与当前在位箱(${currentBoxCodes.length}箱)不一致，请人工核对`;
            this.addLog(msg, 'alarm');
            return {
              okToProceed: false,
              status: 'seal_mismatch',
              message: msg
            };
          }
          this.stationActiveSealKeys[station] = sealKey;
          return {
            okToProceed: true,
            status: existingSeal.status,
            record: existingSeal.record || null,
            message: '本托已完成 M04 登记'
          };
        }

        if (existingSeal && existingSeal.status === 'rejected') {
          const msg =
            existingSeal.errorMessage ||
            `${station}工位 M04 已被 WCS 业务拒绝，请人工核对后再重试`;
          return {
            okToProceed: false,
            status: 'rejected',
            record: existingSeal.record || null,
            message: msg
          };
        }

        // 超时/未获响应后重试：复用首次保存的完整原报文，防止 FULL 变成 PARTIAL 触发 1002 冲突。
        let payload;
        let requestId;
        let completedAt;
        if (existingSeal && existingSeal.payload) {
          payload = existingSeal.payload;
          requestId = existingSeal.requestId;
          completedAt = existingSeal.completedAt;
        } else {
          requestId = this.buildStableM04RequestId(station, sealKey);
          completedAt = this.formatBeijingDateTime();
          payload = {
            requestId,
            batchTaskNo: order.batchTaskNo,
            positionCode:
              this.stationPositionCodes[station] ||
              (station === 'A' ? 'STACK01' : 'STACK02'),
            palletCode,
            palletType,
            completedAt,
            boxes
          };
        }

        this.stationM04Seals[sealKey] = {
          requestId,
          completedAt,
          payload,
          boxCodes: currentBoxCodes,
          status: 'sending',
          record: null,
          errorMessage: ''
        };
        this.stationActiveSealKeys[station] = sealKey;
        this.stationBindings[station] = {
          batchTaskNo: order.batchTaskNo,
          palletCode
        };

        const res = await HttpUtil.post(
          '/mes_order/reportPalletResult',
          payload
        );
        const deliveryStatus = res && res.data ? res.data.deliveryStatus : null;
        if (res && res.code === '200' && deliveryStatus === 1) {
          this.stationM04Seals[sealKey] = {
            requestId,
            completedAt,
            payload,
            boxCodes: currentBoxCodes,
            status: 'confirmed',
            record: res.data,
            errorMessage: ''
          };
          this.addLog(
            `${station}工位 M04(${payload.palletType}, ${palletCode}, ${payload.boxes.length}箱) 已获 WCS 确认`
          );
          return {
            okToProceed: true,
            status: 'confirmed',
            record: res.data,
            message: res.message || 'M04已获WCS确认'
          };
        }
        if (res && res.code === '200' && deliveryStatus === 0) {
          this.stationM04Seals[sealKey] = {
            requestId,
            completedAt,
            payload,
            boxCodes: currentBoxCodes,
            status: 'pending_retry',
            record: res.data,
            errorMessage: ''
          };
          this.addLog(
            `${station}工位 M04(${payload.palletType}, ${palletCode}, ${
              payload.boxes.length
            }箱) 已登记待补传：${res.message || ''}`
          );
          return {
            okToProceed: true,
            status: 'pending_retry',
            record: res.data,
            message: res.message || 'M04已登记待补传'
          };
        }
        const errMsg =
          (res && res.message) || `${station}工位 M04 业务拒绝或校验失败`;
        this.stationM04Seals[sealKey] = {
          requestId,
          completedAt,
          payload,
          boxCodes: currentBoxCodes,
          status: 'rejected',
          record: (res && res.data) || null,
          errorMessage: errMsg
        };
        this.addLog(
          `${station}工位 M04(${payload.palletType}, ${palletCode}) 上报失败/业务拒绝：${errMsg}`,
          'alarm'
        );
        return {
          okToProceed: false,
          status: 'rejected',
          record: (res && res.data) || null,
          message: errMsg
        };
      } catch (error) {
        const msg = `${station}工位 M04 上报异常：${
          (error && error.message) || '请检查中间层服务'
        }`;
        this.addLog(msg, 'alarm');
        return { okToProceed: false, status: 'error', message: msg };
      }
    },
    buildLineStatusPayload() {
      this.hydrateStationStateFromOrders(this.ordersList);
      const runningOrder = this.ordersList.find(
        (item) => item.orderStatus === 1 && item.orderSource === 'M02'
      );
      // 本机为 DB-01 机械码垛线，避免历史 DB-02 或测试订单导致 DB-01 的 M05 状态查不到。
      const lineCode = 'DB-01';
      const now = Date.now();
      const stackerOnline =
        this._lastHeartbeatChangeAt > 0
          ? now - this._lastHeartbeatChangeAt <= 10000
          : null;
      const buildPos = (station) => {
        const queueId = station === 'A' ? 2 : 3;
        const queue = this.queues.find((item) => item.id === queueId);
        const trays =
          queue && Array.isArray(queue.trayInfo) ? queue.trayInfo : [];
        const trayCount = trays.length;
        // 仅依据实际 PLC 扫码或实际在位货物判断占用，不把尚未到位的计划半托码当成已占位。
        const scannedPalletCode = this.resolveActualStationPalletCode(station);
        const binding = this.stationBindings[station] || {
          batchTaskNo: null,
          palletCode: null
        };
        const doneVal =
          station === 'A' ? this.stationAPalletDone : this.stationBPalletDone;
        const palletCode =
          scannedPalletCode ||
          (trayCount > 0 ? binding.palletCode || null : null);
        const occupied = trayCount > 0 || Boolean(scannedPalletCode);
        let state = 'IDLE';
        if (Number(doneVal) !== 0 && occupied) {
          state = 'WAITING_PICKUP';
        } else if (runningOrder && occupied) {
          state = 'RUNNING';
        } else if (runningOrder && runningOrder.lineCode === lineCode) {
          state = 'RUNNING';
        }
        // 逐工位按“工位 + 当前托盘码”严格匹配绑定作业号：
        // 同托待取保留原绑定；换托后若未建立新绑定则返回 null，不沿用旧托作业号也不直接套用全局运行单。
        const bindingMatchesCurrentPallet = Boolean(
          binding.batchTaskNo &&
            palletCode &&
            binding.palletCode &&
            binding.palletCode === palletCode
        );
        const firstTray = trays[0] || null;
        const firstTrayPalletCode = firstTray
          ? this.cleanPlcCode(firstTray.palletCode)
          : '';
        const trayMatchesCurrentPallet = Boolean(
          firstTray &&
            firstTray.batchTaskNo &&
            (!firstTrayPalletCode ||
              !palletCode ||
              firstTrayPalletCode === palletCode)
        );
        let batchTaskNo = null;
        if (occupied || state === 'WAITING_PICKUP') {
          batchTaskNo =
            (bindingMatchesCurrentPallet ? binding.batchTaskNo : null) ||
            (trayMatchesCurrentPallet ? firstTray.batchTaskNo : null) ||
            null;
        }
        return {
          positionCode:
            this.stationPositionCodes[station] ||
            (station === 'A' ? 'STACK01' : 'STACK02'),
          occupied,
          palletCode,
          batchTaskNo,
          state,
          errorMessage: null
        };
      };
      return {
        lineCode,
        labelerOnline: null,
        stackerOnline,
        positions: [buildPos('A'), buildPos('B')]
      };
    },
    maybePushLineStatusSnapshot(force) {
      if (!this.isDataReady) return;
      const payload = this.buildLineStatusPayload();
      const signature = JSON.stringify(payload);
      const now = Date.now();
      const lastAt = this._lastLineStatusPushAt || 0;
      if (
        !force &&
        signature === this._lastLineStatusSignature &&
        now - lastAt < 5000
      ) {
        return;
      }
      this._lastLineStatusPushAt = now;
      this._lastLineStatusSignature = signature;
      HttpUtil.post('/mes_order/updateLineStatus', payload).catch(() => {});
    },
    markPalletGoods(station, count) {
      const queue = this.queues.find((item) => item.id === 4);
      const trays =
        queue && Array.isArray(queue.trayInfo) ? queue.trayInfo : [];
      let left = count;
      trays.forEach((tray) => {
        if (left <= 0 || tray.rejectCode === 2 || tray.palletStation) return;
        tray.palletStation = station;
        left -= 1;
      });
      const marked = count - left;
      this.addLog(
        `${station}工位码垛数量增加 ${count}，分拣区标记 ${marked} 件为${station}`
      );
      this.refreshQueueView(4);
    },
    moveMarkedGoodsToStationQueues() {
      const sortQueue = this.queues.find((item) => item.id === 4);
      const trays =
        sortQueue && Array.isArray(sortQueue.trayInfo)
          ? sortQueue.trayInfo
          : [];
      const marked = trays.filter(
        (tray) => tray.palletStation === 'A' || tray.palletStation === 'B'
      );
      if (!marked.length) {
        this.addLog('抓取成功，分拣区没有已标记货物');
        return;
      }
      sortQueue.trayInfo = trays.filter(
        (tray) => tray.palletStation !== 'A' && tray.palletStation !== 'B'
      );
      marked.forEach((tray) => {
        const station = tray.palletStation === 'B' ? 'B' : 'A';
        const queueId = station === 'A' ? 2 : 3;
        const target = this.queues.find((item) => item.id === queueId);
        if (!target) return;
        if (!Array.isArray(target.trayInfo)) target.trayInfo = [];
        if (!this.cleanPlcCode(tray.palletCode)) {
          const scanned = this.resolveActualStationPalletCode(station);
          if (scanned) {
            tray.palletCode = scanned;
          }
        }
        target.trayInfo.push(tray);
      });
      this.addLog(`抓取成功，${marked.length} 件货物已移入对应A/B队列`);
      this.refreshQueueView();
    },
    clearStationQueueAfterPalletChange(station) {
      const queueId = station === 'A' ? 2 : 3;
      const queue = this.queues.find((item) => item.id === queueId);
      if (!queue || !Array.isArray(queue.trayInfo) || !queue.trayInfo.length) {
        return;
      }
      queue.trayInfo = [];
      this.addLog(`${station}工位码垛更换空托盘完成`);
      this.refreshQueueView(queueId);
    },
    refreshQueueView(queueId) {
      const selected = this.queues[this.selectedQueueIndex];
      if (!selected) return;
      if (queueId == null || selected.id === queueId) {
        this.showTrays(this.selectedQueueIndex);
      }
    },
    simulate10012TaskChange() {
      const raw = String(this.taskNo10012Input || '').trim();
      const taskNo = Number(raw);
      if (!raw || Number.isNaN(taskNo)) {
        this.$message.warning('请输入10012虚拟ID');
        return;
      }
      const prev = Number(this.taskNo10012 || 0);
      this.taskNo10012 = taskNo;
      this.addLog(`模拟10012虚拟ID变化：${prev} -> ${taskNo}`);
    },
    simulate10014TaskChange() {
      const raw = String(this.taskNo10014Input || '').trim();
      const taskNo = Number(raw);
      if (!raw || Number.isNaN(taskNo)) {
        this.$message.warning('请输入10014虚拟ID');
        return;
      }
      const prev = Number(this.taskNo10014 || 0);
      this.taskNo10014 = taskNo;
      this.addLog(`模拟10014虚拟ID变化：${prev} -> ${taskNo}`);
    },
    simulateStationPalletQty(station) {
      const inputKey =
        station === 'A' ? 'stationAPalletQtyInput' : 'stationBPalletQtyInput';
      const field = station === 'A' ? 'stationAPalletQty' : 'stationBPalletQty';
      const raw = String(this[inputKey] || '').trim();
      const qty = Number(raw);
      if (!raw || Number.isNaN(qty)) {
        this.$message.warning(`请输入${station}工位码垛数量`);
        return;
      }
      const prev = Number(this[field] || 0);
      this[field] = qty;
      this.addLog(`模拟${station}工位码垛数量：${prev} -> ${qty}`);
    },
    simulateGrabSuccess() {
      this.addLog('模拟机器人抓取成功');
      this.robotGrabSuccess = 0;
      this.$nextTick(() => {
        this.robotGrabSuccess = 1;
      });
    },
    simulatePalletDone(station, value) {
      const field =
        station === 'A' ? 'stationAPalletDone' : 'stationBPalletDone';
      const prev = Number(this[field] || 0);
      const next = Number(value);
      if (prev === next) {
        this.$message.warning(`${station}工位码垛完成当前已是${next}`);
        return;
      }
      this[field] = next;
      this.addLog(`模拟${station}工位码垛完成：${prev} -> ${next}`);
    },
    simulate1009Request() {
      const code = String(this.palletScanCode || '')
        .replace(/\0/g, '')
        .trim();
      this.palletScanCode = code;
      this.addLog(`模拟1009请求任务号：${code || '空'}`);
      this.requestTaskNo10009 = 0;
      this.$nextTick(() => {
        this.requestTaskNo10009 = 1;
      });
    },
    changeQueueExpanded() {
      this.isQueueExpanded = !this.isQueueExpanded;
      // 当展开面板时，刷新当前选中队列的托盘信息
      if (this.isQueueExpanded && this.selectedQueueIndex !== -1) {
        this.showTrays(this.selectedQueueIndex);
      }
    },
    // 显示订单查询对话框
    showOrderQueryDialog() {
      this.orderQueryDialogVisible = true;
    },
    formatSpec(code) {
      return mesProductLabel(code);
    },
    formatHalfPallet(code) {
      return halfPalletLabel(code);
    },
    sourceTypeLabel(sourceType) {
      const labels = {
        LEGACY: '旧订单',
        ORIGINAL: '半托原箱',
        NEW: '新贴码箱'
      };
      return labels[sourceType] || sourceType || '--';
    },
    getOrderStatusText(status) {
      if (status === 1) return '执行中';
      if (status === 2) return '已完成';
      return '未开始';
    },
    getLoginUser() {
      try {
        return remote.getGlobal('sharedObject').userInfo || {};
      } catch (e) {
        return {};
      }
    },
    generateOrderTimeStamp() {
      const now = new Date(Date.now() + 8 * 60 * 60 * 1000);
      const pad = (n) => String(n).padStart(2, '0');
      return (
        `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(
          now.getUTCDate()
        )}` +
        `${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(
          now.getUTCSeconds()
        )}`
      );
    },
    formatBeijingDate() {
      const now = new Date(Date.now() + 8 * 60 * 60 * 1000);
      const pad = (n) => String(n).padStart(2, '0');
      return `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(
        now.getUTCDate()
      )}`;
    },
    formatBeijingDateTime() {
      const now = new Date(Date.now() + 8 * 60 * 60 * 1000);
      const pad = (n) => String(n).padStart(2, '0');
      return `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(
        now.getUTCDate()
      )} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(
        now.getUTCSeconds()
      )}`;
    },
    resolveStationFromPositionCode(positionCode) {
      const code = this.cleanPlcCode(positionCode);
      if (!code) return null;
      if (code === this.stationPositionCodes.B || code === 'STACK02') {
        return 'B';
      }
      if (code === this.stationPositionCodes.A || code === 'STACK01') {
        return 'A';
      }
      return null;
    },
    hydrateStationStateFromOrders(orders) {
      if (!Array.isArray(orders)) return;
      orders.forEach((order) => {
        if (!order || !Array.isArray(order.palletResults)) return;
        order.palletResults.forEach((rec) => {
          if (!rec || !rec.batchTaskNo || !rec.palletCode) return;
          const station = this.resolveStationFromPositionCode(rec.positionCode);
          if (!station) return;
          const palletCode = this.cleanPlcCode(rec.palletCode);
          const sealKey = `${rec.batchTaskNo}|${station}|${palletCode}`;
          const status =
            rec.deliveryStatus === 1
              ? 'confirmed'
              : rec.deliveryStatus === 0
              ? 'pending_retry'
              : 'rejected';
          let parsedPayload = null;
          let boxCodes = null;
          if (rec.requestPayload) {
            try {
              parsedPayload =
                typeof rec.requestPayload === 'string'
                  ? JSON.parse(rec.requestPayload)
                  : rec.requestPayload;
              if (parsedPayload && Array.isArray(parsedPayload.boxes)) {
                boxCodes = parsedPayload.boxes
                  .map((b) => (b && b.boxCode ? String(b.boxCode) : ''))
                  .filter(Boolean)
                  .sort();
              }
            } catch (error) {
              parsedPayload = null;
              boxCodes = null;
            }
          }
          const prev = this.stationM04Seals[sealKey];
          // 同步最新投递状态（如 0->1 已确认 或 0->2 业务拒绝），并还原完整箱码清单避免刷新后卡单。
          this.stationM04Seals[sealKey] = {
            requestId: rec.requestId || (prev && prev.requestId) || '',
            completedAt:
              (parsedPayload && parsedPayload.completedAt) ||
              rec.completedAt ||
              (prev && prev.completedAt) ||
              '',
            payload: parsedPayload || (prev && prev.payload) || null,
            boxCodes:
              boxCodes !== null
                ? boxCodes
                : prev && Array.isArray(prev.boxCodes)
                ? prev.boxCodes
                : [],
            status,
            record: rec,
            errorMessage: rec.lastErrorMessage || ''
          };
          const scanned = this.resolveActualStationPalletCode(station);
          if (scanned && scanned === palletCode) {
            this.stationActiveSealKeys[station] = sealKey;
            this.stationBindings[station] = {
              batchTaskNo: rec.batchTaskNo,
              palletCode
            };
          }
        });
      });
    },
    async refreshOrders() {
      this.ordersLoading = true;
      try {
        const res = await HttpUtil.post('/mes_order/queryOrderList', {});
        if (res && res.code === '200') {
          this.ordersList = res.data || [];
          this.hydrateStationStateFromOrders(this.ordersList);
        } else {
          this.$message.error((res && res.message) || '查询订单失败');
        }
      } catch (error) {
        this.$message.error('查询订单失败');
      } finally {
        this.ordersLoading = false;
      }
    },
    // 规格和半托保持写入，不在 2 秒后从写入数组移除
    holdWriteToPLC(addr, value) {
      if (this._plcPulseTimers && this._plcPulseTimers[addr]) {
        clearTimeout(this._plcPulseTimers[addr]);
        this._plcPulseTimers[addr] = null;
      }
      ipcRenderer.send('writeSingleValueToPLC', addr, Number(value));
    },
    async executeOrder(order) {
      const running = this.ordersList.find((item) => item.orderStatus === 1);
      if (running && String(running.id) !== String(order.id)) {
        this.$message.warning('当前已有订单正在执行，请先完成或取消当前订单');
        return;
      }
      if (
        order.orderSource === 'M02' &&
        order.lineCode &&
        String(order.lineCode).trim() === 'DB-02'
      ) {
        this.$message.error('DB-02 为人工包装线，禁止下发至机械码垛 PLC');
        return;
      }
      // 匹配目标原位 -> 优先空闲 A -> 空闲 B；两位均被其他托盘占用时拦截执行保留待办。
      let halfPalletStation = 'A';
      if (order.orderSource === 'M02') {
        const aCode = this.resolveActualStationPalletCode('A');
        const bCode = this.resolveActualStationPalletCode('B');
        const aFree = this.getQueueTrayCount(2) === 0 && !aCode;
        const bFree = this.getQueueTrayCount(3) === 0 && !bCode;
        if (order.partialPalletCode) {
          const targetCode = this.cleanPlcCode(order.partialPalletCode);
          if (aCode && aCode === targetCode) {
            halfPalletStation = 'A';
          } else if (bCode && bCode === targetCode) {
            halfPalletStation = 'B';
          } else if (aFree) {
            halfPalletStation = 'A';
          } else if (bFree) {
            halfPalletStation = 'B';
          } else {
            this.$message.warning(
              'A、B 两个工位均被其他托盘占用，请先人工清场后再执行半托订单'
            );
            return;
          }
        } else if (!aFree && !bFree) {
          this.$message.warning(
            'A、B 两个工位均已被占用，请先人工清场后再执行新订单'
          );
          return;
        }
      }
      try {
        await this.$confirm(
          `确认执行订单 ${order.orderId}？将下发 A 品种 ${
            order.stationASpec
          }、B 品种 ${order.stationBSpec}、半托工位 ${
            order.partialPalletCode ? halfPalletStation : '无'
          }。`,
          '执行订单',
          { type: 'warning' }
        );
      } catch (error) {
        return;
      }
      order.isLoading = true;
      const user = this.getLoginUser();
      try {
        const res = await HttpUtil.post('/mes_order/executeOrder', {
          id: order.id,
          executorName: user.userName || '',
          executorCode: user.userCode || '',
          halfPalletStation
        });
        if (res && res.code === '200' && res.data) {
          const data = res.data;
          if (order.orderSource === 'M02' && order.batchTaskNo) {
            if (order.partialPalletCode) {
              this.stationBindings[halfPalletStation] = {
                batchTaskNo: order.batchTaskNo,
                palletCode: this.cleanPlcCode(order.partialPalletCode)
              };
            }
          }
          this.holdWriteToPLC('W_DBW8', data.stationASpec);
          this.holdWriteToPLC('W_DBW10', data.stationBSpec);
          this.holdWriteToPLC('W_DBW40', data.halfPalletCode);
          this.addLog(
            `订单 ${order.orderId} 开始执行，A工位品种 ${data.stationASpec} 写入 DB1001.DBW8，B工位品种 ${data.stationBSpec} 写入 DB1001.DBW10，半托 ${data.halfPalletCode} 写入 DB1001.DBW40`
          );
          if (order.orderSource === 'M02' && order.partialPalletCode) {
            const halfCode = Number(data.halfPalletCode || 0);
            if (halfCode === 10 || halfCode === 1) {
              const lockedStation = halfCode === 1 ? 'B' : 'A';
              const targetCode = this.cleanPlcCode(order.partialPalletCode);
              const currentScanned =
                this.resolveActualStationPalletCode(lockedStation);
              const targetQueueId = lockedStation === 'B' ? 3 : 2;
              const occupiedByOther =
                (Boolean(currentScanned) && currentScanned !== targetCode) ||
                (this.getQueueTrayCount(targetQueueId) > 0 &&
                  currentScanned !== targetCode);
              if (occupiedByOther) {
                this.addLog(
                  `${lockedStation}工位在确认执行后已被其他托盘(${
                    currentScanned || '有货'
                  })占用，停止发送 M06 半托就绪通知`,
                  'alarm'
                );
              } else if (currentScanned !== targetCode) {
                await this.reportStationPalletReadyToWcs(data, lockedStation);
              }
            }
          }
          this.$message.success('订单已开始执行');
          this.refreshOrders();
        } else {
          this.$message.error((res && res.message) || '执行订单失败');
        }
      } catch (error) {
        this.$message.error('执行订单失败');
      } finally {
        order.isLoading = false;
      }
    },
    async reportStationPalletReadyToWcs(order, station) {
      if (!order || !order.batchTaskNo || !order.partialPalletCode) {
        return null;
      }
      const palletCode = this.cleanPlcCode(order.partialPalletCode);
      const positionCode =
        this.stationPositionCodes[station] ||
        (station === 'B' ? 'STACK02' : 'STACK01');
      const sealKey = `READY|${order.batchTaskNo}|${station}|${palletCode}`;
      const requestId = this.buildStableM04RequestId(station, sealKey).replace(
        /^M04-/,
        'READY-'
      );
      const payload = {
        requestId,
        batchTaskNo: order.batchTaskNo,
        lineCode: order.lineCode || 'DB-01',
        positionCode,
        palletCode,
        readyAt: this.formatBeijingDateTime()
      };
      try {
        const res = await HttpUtil.post(
          '/mes_order/reportPalletReady',
          payload
        );
        if (res && res.code === '200') {
          this.addLog(
            `${station}工位(${positionCode})已锁定半托 ${palletCode}，M06 就绪通知已获 WCS 确认`
          );
        } else {
          this.addLog(
            `${station}工位(${positionCode}) M06 半托就绪通知失败：${
              (res && res.message) || '请人工核对'
            }`,
            'alarm'
          );
        }
        return res;
      } catch (error) {
        this.addLog(
          `${station}工位(${positionCode}) M06 半托就绪通知通信异常`,
          'alarm'
        );
        return null;
      }
    },
    async finishOrder(order) {
      try {
        await this.$confirm('确认完成该订单吗？完成后半托字写 0。', '提示', {
          type: 'warning'
        });
      } catch (error) {
        return;
      }
      order.isLoading = true;
      const user = this.getLoginUser();
      try {
        if (order.orderSource === 'M02') {
          // 分别独立登记 A、B 两个工位，A 失败时不得跳过 B；汇总两位结果后再决定是否允许结束订单。
          const resA = await this.reportStationPalletToWcs('A', {
            order,
            trigger: 'finish_order',
            palletType: 'PARTIAL'
          });
          const resB = await this.reportStationPalletToWcs('B', {
            order,
            trigger: 'finish_order',
            palletType: 'PARTIAL'
          });
          if (!resA || !resA.okToProceed) {
            this.$message.error(
              (resA && resA.message) || 'A工位 M04 未可靠登记，已阻止结束订单'
            );
            return;
          }
          if (!resB || !resB.okToProceed) {
            this.$message.error(
              (resB && resB.message) || 'B工位 M04 未可靠登记，已阻止结束订单'
            );
            return;
          }
        }
        const res = await HttpUtil.post('/mes_order/update', {
          id: order.id,
          orderStatus: 2,
          finisherName: user.userName || '',
          finisherCode: user.userCode || ''
        });
        if (res && res.code === '200') {
          this.holdWriteToPLC('W_DBW40', 0);
          this.manualClearStations.A = false;
          this.manualClearStations.B = false;
          this.addLog(`订单 ${order.orderId} 已完成，DB1001.DBW40 写 0`);
          this.$message.success('订单已完成');
          this.refreshOrders();
          this.maybePushLineStatusSnapshot(true);
        } else {
          this.$message.error((res && res.message) || '完成订单失败');
        }
      } catch (error) {
        this.$message.error('完成订单失败');
      } finally {
        order.isLoading = false;
      }
    },
    async cancelOrder(order) {
      try {
        await this.$confirm(
          '确认取消该订单的执行吗？取消后半托字写 0。',
          '提示',
          { type: 'warning' }
        );
      } catch (error) {
        return;
      }
      order.isLoading = true;
      try {
        const res = await HttpUtil.post('/mes_order/update', {
          id: order.id,
          orderStatus: 0
        });
        if (res && res.code === '200') {
          this.holdWriteToPLC('W_DBW40', 0);
          order.orderStatus = 0;
          order.loadedQuantity = 0;
          if (order.goodsList) {
            order.goodsList.forEach((goods) => {
              goods.labelCode = '';
              goods.loadStatus = 0;
              goods.loadTime = null;
            });
          }
          if (order.orderId) {
            const next = { ...this.batchFirstArrived };
            delete next[order.orderId];
            this.batchFirstArrived = next;
          }
          this.addLog(
            `订单 ${order.orderId} 已取消执行，状态恢复为未开始，已上货数量清零`
          );
          this.$message.success('订单已恢复为未开始');
          this.refreshOrders();
        } else {
          this.$message.error((res && res.message) || '取消订单失败');
        }
      } catch (error) {
        this.$message.error('取消订单失败');
      } finally {
        order.isLoading = false;
      }
    },
    async deleteOrder(order) {
      try {
        await this.$confirm('确认要删除该订单吗？删除后无法恢复。', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        });
      } catch (error) {
        return;
      }
      order.isDeleting = true;
      try {
        const res = await HttpUtil.post('/mes_order/update', {
          id: order.id,
          invalidFlag: 1
        });
        if (res && res.code === '200') {
          this.$message.success('订单删除成功');
          this.addLog(`订单 ${order.orderId} 已删除`);
          this.refreshOrders();
        } else {
          this.$message.error((res && res.message) || '删除订单失败');
        }
      } catch (error) {
        this.$message.error('删除订单失败');
      } finally {
        order.isDeleting = false;
      }
    },
    async createSimulatedOrder(withHalfPallet) {
      if (this.simulatingOrder) return;
      this.simulatingOrder = true;
      const product = pickRandomProduct();
      const stamp = this.generateOrderTimeStamp();
      const rand = String(Math.floor(Math.random() * 900) + 100);
      const itemCode = product.itemCode;
      const productionDate = this.formatBeijingDate();
      const sizeParts = String(product.specSize || '').split('*');
      // 模拟业务编码统一保留 TEST 前缀，后端据此标记 simulationFlag。
      const payload = {
        requestId: `TEST-M02-${stamp}${rand}`,
        batchTaskNo: `TEST-BT-${stamp}${rand}`,
        lineCode: 'TEST-LINE-AB',
        itemCode,
        batchNo: `TEST-BATCH-${productionDate}-${stamp}${rand}`,
        productionDate,
        productionLotNo: `TEST-LOT-${stamp}${rand}`,
        qualityStatus: 'TEST-QUALITY',
        material: {
          itemName: `TEST-${product.productName}`,
          lengthMm: Number.parseFloat(sizeParts[0]),
          widthMm: Number.parseFloat(sizeParts[1]),
          heightMm: Number.parseFloat(sizeParts[2]),
          boxWeightKg: Number.parseFloat(product.weight),
          stackLayers: Number.parseInt(product.layerCount, 10),
          quantityPerBox: 10,
          unitCode: 'TEST-PCS'
        },
        partialPallet: null
      };
      if (withHalfPallet) {
        const boxCode = `TEST-BOX-${stamp}-${rand}`;
        const prevBatchTaskNo = `TEST-BT-PREV-${stamp}${rand}`;
        const finishedItemCode = `TEST-PROD-${String(product.specCode).padStart(
          2,
          '0'
        )}`;
        payload.partialPallet = {
          palletCode: `TEST-PALLET-${stamp}${rand}`,
          batchTaskNo: prevBatchTaskNo,
          boxes: [
            {
              boxCode,
              batchTaskNo: prevBatchTaskNo,
              itemCode: finishedItemCode,
              batchNo: payload.batchNo,
              productionDate,
              productionLotNo: payload.productionLotNo,
              qualityStatus: payload.qualityStatus,
              quantity: payload.material.quantityPerBox,
              unitCode: payload.material.unitCode
            }
          ]
        };
      }
      try {
        const res = await HttpUtil.post('/api/palletizing/batches', payload);
        if (res && res.code === 0) {
          this.$message.success('模拟 M02 订单已生成');
          this.addLog(
            `模拟订单 ${payload.batchTaskNo} 已生成，A/B品种 ${
              product.specCode
            }，半托 ${halfPalletLabel(
              withHalfPallet ? 10 : 0
            )}，所有参数均为 TEST 模拟数据`
          );
          this.simulateOrderDialogVisible = false;
          this.refreshOrders();
        } else {
          this.$message.error((res && res.message) || '生成订单失败');
        }
      } catch (error) {
        this.$message.error('生成订单失败');
      } finally {
        this.simulatingOrder = false;
      }
    },
    async simulateMesLabel() {
      if (this.labelingGoods) return;
      const runningOrder = this.ordersList.find(
        (item) => item.orderStatus === 1
      );
      if (!runningOrder || runningOrder.orderSource !== 'M02') {
        this.addLog('贴标失败：当前没有执行中的 M02 订单', 'alarm');
        this.$message.warning('当前没有执行中的 M02 订单，无法模拟贴标');
        return;
      }
      let code = (this.labelBarcodeInput || '').trim();
      if (code && !code.startsWith('TEST-')) {
        code = `TEST-${code}`;
      }
      if (!code) {
        const rand = String(Math.floor(Math.random() * 900) + 100);
        code = `TEST-BOX-${this.generateOrderTimeStamp()}-${rand}`;
      }
      const payload = {
        requestId: `TEST-LABEL-${this.generateOrderTimeStamp()}-${String(
          Math.floor(Math.random() * 900) + 100
        )}`,
        batchTaskNo: runningOrder.batchTaskNo,
        boxCode: code,
        completedAt: this.formatBeijingDateTime()
      };
      this.labelingGoods = true;
      try {
        const res = await HttpUtil.post('/mes_order/receiveLabel', payload);
        if (!(res && res.code === '200' && res.data)) {
          this.$message.error((res && res.message) || '贴标上货失败');
          this.addLog(`贴标失败：${(res && res.message) || '请重试'}`, 'alarm');
          return;
        }
        this.applyMesLabelEvent(res.data);
        this.labelBarcodeInput = '';
        this.$message.success('模拟贴标成功，箱码已进入上货区');
        await this.refreshOrders();
      } catch (error) {
        this.$message.error('贴标上货失败');
        this.addLog('贴标上货失败', 'alarm');
      } finally {
        this.labelingGoods = false;
      }
    },
    startLabelEventPolling() {
      if (this.labelEventPollingStopped || this.labelEventTimer) return;
      // TCP 由 Java 服务端维护，渲染进程按字符串游标增量补取，避免雪花 ID 精度丢失。
      try {
        const savedCursor = localStorage.getItem('mes-label-event-after-id');
        this.labelEventAfterId = /^\d+$/.test(savedCursor || '')
          ? savedCursor
          : '0';
      } catch (error) {
        this.labelEventAfterId = '0';
      }
      this.pollLabelEvents();
      this.labelEventTimer = setInterval(() => this.pollLabelEvents(), 1000);
    },
    async pollLabelEvents() {
      if (this.labelEventPollingStopped || this.labelEventPolling) return;
      this.labelEventPolling = true;
      try {
        const res = await HttpUtil.post('/mes_order/queryLabelEvents', {
          afterId: String(this.labelEventAfterId || '0'),
          limit: 200
        });
        if (!(res && res.code === '200' && Array.isArray(res.data))) {
          return;
        }
        let enqueued = false;
        for (const event of res.data) {
          const result = this.applyMesLabelEvent(event);
          if (result === 'deferred') {
            await this.refreshOrders();
            break;
          }
          if (result === 'applied') {
            enqueued = true;
          }
          this.labelEventAfterId = String(event.eventId);
          try {
            localStorage.setItem(
              'mes-label-event-after-id',
              this.labelEventAfterId
            );
          } catch (error) {
            console.warn('保存贴码事件游标失败:', error);
          }
        }
        if (enqueued) {
          await this.refreshOrders();
        }
      } catch (error) {
        console.warn('轮询贴码事件失败:', error);
      } finally {
        this.labelEventPolling = false;
      }
    },
    applyMesLabelEvent(event) {
      if (!event || event.sourceType !== 'NEW') return 'processed';
      // 模拟贴码响应与轮询可能携带同一事件，按 eventId 防止删除卡片后被重新入队。
      if (!this._handledLabelEventIds) {
        this._handledLabelEventIds = new Set();
      }
      const eventId = String(event.eventId || '');
      if (eventId && this._handledLabelEventIds.has(eventId))
        return 'processed';
      if (Number(event.orderStatus) !== 1) return 'processed';
      const runningOrder = this.ordersList.find(
        (item) => item.orderStatus === 1 && item.orderSource === 'M02'
      );
      if (!runningOrder) return 'deferred';
      if (
        String(event.orderDbId || '') !== String(runningOrder.id || '') ||
        String(event.batchTaskNo || '') !==
          String(runningOrder.batchTaskNo || '')
      ) {
        return 'deferred';
      }
      const goodsId = String(event.goodsId || '');
      const exists = this.queues.some((queue) =>
        (queue.trayInfo || []).some(
          (tray) => goodsId && String(tray.goodsId || '') === goodsId
        )
      );
      if (exists) return 'processed';
      const loadQueue = this.queues.find((item) => item.id === 1);
      if (!loadQueue) return 'deferred';
      if (!Array.isArray(loadQueue.trayInfo)) loadQueue.trayInfo = [];
      const boxCode = String(event.boxCode || '');
      if (eventId) this._handledLabelEventIds.add(eventId);
      loadQueue.trayInfo.push({
        eventId: String(event.eventId || ''),
        boxCode,
        labelCode: boxCode,
        barcode: boxCode,
        trayCode: boxCode,
        packageNo: boxCode,
        goodsId,
        orderDbId: String(event.orderDbId || ''),
        orderId: event.orderId || '',
        batchTaskNo: event.batchTaskNo || '',
        lineCode: event.lineCode || '',
        itemCode: event.itemCode || '',
        batchNo: event.batchNo || '',
        productionDate: event.productionDate || '',
        productionLotNo: event.productionLotNo || '',
        qualityStatus: event.qualityStatus || '',
        quantity: event.quantity,
        unitCode: event.unitCode || '',
        sourceType: event.sourceType,
        productName: event.productName || '',
        specCode: event.specCode,
        specSize: event.specSize || '',
        weight: event.weight || '',
        usageType: event.usageType || '',
        layerCount: event.layerCount || '',
        remark: event.remark || '',
        station: event.station || '',
        halfPallet: event.halfPallet,
        palletCode: event.palletCode || '',
        loadTime: event.loadTime || event.completedAt || '',
        trayTime: event.loadTime || event.completedAt || '',
        sequenceNumber: String(loadQueue.trayInfo.length + 1)
      });
      this.sampleInfo = {
        field1: event.orderId || '--',
        field2: event.productName || '--',
        field3: boxCode,
        field4: event.weight || '--'
      };
      this.mesLabelCode = boxCode;
      if (this.selectedQueueIndex === 0) {
        this.showTrays(0);
      }
      this.addLog(
        `M03贴码入队：订单 ${event.orderId}，箱码 ${boxCode}，工位 ${event.station}`
      );
      return 'applied';
    },
    // 脉冲写：先下发值，2秒后取消该点位写入（从写入数组移除）。
    // 点动（按1松0）走 writeStrArr 保持写，其余命令不常驻写入数组，
    // 避免 WCS 启动时用初值覆盖 PLC 侧已有指令
    pulseWriteToPLC(addr, value, holdMs = 2000) {
      if (!this._plcPulseTimers) this._plcPulseTimers = {};
      if (this._plcPulseTimers[addr]) {
        clearTimeout(this._plcPulseTimers[addr]);
      }
      ipcRenderer.send('writeSingleValueToPLC', addr, value);
      this._plcPulseTimers[addr] = setTimeout(() => {
        ipcRenderer.send('cancelWriteToPLC', addr);
        this._plcPulseTimers[addr] = null;
      }, holdMs);
    },
    nextTaskNo() {
      if (
        !this._taskNoSeq ||
        this._taskNoSeq < 10000 ||
        this._taskNoSeq > 30000
      ) {
        this._taskNoSeq = 10000;
      }
      const taskNo = this._taskNoSeq;
      this._taskNoSeq = taskNo >= 30000 ? 10000 : taskNo + 1;
      return taskNo;
    },
    trayMatchesBarcode(tray, code) {
      const fields = [
        tray.boxCode,
        tray.barcode,
        tray.labelCode,
        tray.scanBarcode,
        tray.packageNo,
        tray.trayCode,
        tray.goodsCode,
        tray.productCode
      ];
      return fields.some((field) => String(field || '').trim() === code);
    },
    handle10009ScanRequest() {
      // 调试模式：不校验条码、上货队列与执行中订单，直接下发任务号和允许出货
      if (this.debugMode) {
        const taskNo = this.nextTaskNo();
        this.pulseWriteToPLC('W_DBW48', taskNo, 1000);
        this.pulseWriteToPLC('W_DBW50', 1, 1000);
        this.addLog(
          `调试模式：10009请求直接下发任务号 ${taskNo} 写入 DB1001.DBW48，允许出货 DB1001.DBW50=1，均持续 1 秒`
        );
        return;
      }
      const code = String(this.palletScanCode || '')
        .replace(/\0/g, '')
        .trim();
      if (!code) {
        this.addLog('10009请求任务号，扫码为空', 'alarm');
        return;
      }
      const queue = this.queues.find((item) => item.id === 1);
      const trays =
        queue && Array.isArray(queue.trayInfo) ? queue.trayInfo : [];
      const tray = trays.find(
        (item) => this.trayMatchesBarcode(item, code) && !item.taskNo
      );
      if (!tray) {
        this.addLog(`10009扫码 ${code} 未匹配上货队列`, 'alarm');
        return;
      }
      const taskNo = this.nextTaskNo();
      const now = new Date();
      tray.scanBarcode = code;
      tray.taskNo = taskNo;
      tray.scanTime = now.toLocaleString('zh-CN', { hour12: false });
      this.sampleInfo = {
        field1: tray.orderId || tray.batchNo || '--',
        field2: tray.productName || tray.goodsName || '--',
        field3: code,
        field4: tray.weight || tray.packingWeight || '--'
      };
      if (this.selectedQueueIndex === 0) {
        this.showTrays(0);
      }
      this.pulseWriteToPLC('W_DBW48', taskNo, 1000);
      this.pulseWriteToPLC('W_DBW50', 1, 1000);
      this.addLog(
        `10009扫码 ${code} 匹配上货队列，任务号 ${taskNo} 写入 DB1001.DBW48，允许出货 DB1001.DBW50=1，均持续 1 秒`
      );
    },
    goodsMatchesRunningOrder(tray, runningOrder) {
      if (!tray || !runningOrder) return false;
      if (String(tray.orderId || '') !== String(runningOrder.orderId || '')) {
        return false;
      }
      if (
        tray.orderDbId &&
        String(tray.orderDbId) !== String(runningOrder.id || '')
      ) {
        return false;
      }
      if (
        runningOrder.orderSource === 'M02' &&
        (!tray.boxCode ||
          String(tray.batchTaskNo || '') !==
            String(runningOrder.batchTaskNo || ''))
      ) {
        return false;
      }
      const spec = Number(tray.specCode);
      if (tray.station === 'A')
        return spec === Number(runningOrder.stationASpec);
      if (tray.station === 'B')
        return spec === Number(runningOrder.stationBSpec);
      return false;
    },
    // 10012 任务号从 0 变为非 0：匹配订单后写 DBW46，货物从上货区移到分拣区
    handle10012Arrive(taskNo) {
      const loadQueue = this.queues.find((item) => item.id === 1);
      const sortQueue = this.queues.find((item) => item.id === 4);
      const trays =
        loadQueue && Array.isArray(loadQueue.trayInfo)
          ? loadQueue.trayInfo
          : [];
      const index = trays.findIndex(
        (item) => Number(item.taskNo) === Number(taskNo)
      );
      const runningOrder = this.ordersList.find(
        (item) => item.orderStatus === 1
      );
      let command = 2;
      let reason = '任务号未匹配上货队列';
      let tray = null;
      if (this.debugMode) {
        // 调试模式：10012 直接允许进入码垛，不校验订单与上货队列匹配
        command = 1;
        reason = '调试模式直接允许进入码垛';
        if (index >= 0) tray = trays[index];
      } else if (index >= 0) {
        tray = trays[index];
        if (this.goodsMatchesRunningOrder(tray, runningOrder)) {
          command = 1;
          reason = '正常，进入码垛';
        } else if (!runningOrder) {
          reason = '没有执行中的订单';
        } else if (
          String(tray.orderId || '') !== String(runningOrder.orderId || '')
        ) {
          reason = '订单与当前生产不匹配';
        } else if (
          runningOrder.orderSource === 'M02' &&
          String(tray.batchTaskNo || '') !==
            String(runningOrder.batchTaskNo || '')
        ) {
          reason = '码垛作业与当前生产不匹配';
        } else {
          reason = '产品与当前生产不匹配';
        }
      }
      this.pulseWriteToPLC('W_DBW46', command, 1000);
      if (tray && sortQueue) {
        tray.rejectCode = command;
        tray.rejectReason = reason;
        tray.rejectTime = new Date().toLocaleString('zh-CN', { hour12: false });
        trays.splice(index, 1);
        if (!Array.isArray(sortQueue.trayInfo)) sortQueue.trayInfo = [];
        sortQueue.trayInfo.push(tray);
        const selected = this.queues[this.selectedQueueIndex];
        if (selected && (selected.id === 1 || selected.id === 4)) {
          this.showTrays(this.selectedQueueIndex);
        }
      }
      const resultText = command === 1 ? '正常' : '剔除';
      this.addLog(
        `10012任务号 ${taskNo} ${resultText}，DB1001.DBW46=${command} 持续 1 秒，${reason}`,
        command === 1 ? 'running' : 'alarm'
      );
    },
    findTrayByTaskNo(taskNo) {
      for (let i = 0; i < this.queues.length; i += 1) {
        const list = Array.isArray(this.queues[i].trayInfo)
          ? this.queues[i].trayInfo
          : [];
        const found = list.find(
          (item) => Number(item.taskNo) === Number(taskNo)
        );
        if (found) return found;
      }
      return null;
    },
    isHalfPalletOrder(tray) {
      const runningOrder = this.ordersList.find(
        (item) => item.orderStatus === 1
      );
      if (
        !runningOrder ||
        String(runningOrder.orderId || '') !== String(tray.orderId || '')
      ) {
        return false;
      }
      return Number(runningOrder.halfPalletCode) !== 0;
    },
    emptyTrayScanned(station) {
      const raw =
        station === 'B'
          ? this.stationBEmptyTrayCode
          : this.stationAEmptyTrayCode;
      return (
        String(raw || '')
          .replace(/\0/g, '')
          .trim().length > 0
      );
    },
    palletAllowAddr(station) {
      return station === 'B' ? 'W_DBW18' : 'W_DBW16';
    },
    palletQtyAddr(station) {
      return station === 'B' ? 'W_DBW14' : 'W_DBW12';
    },
    isStationEligibleForRunningOrder(station) {
      if (!this.emptyTrayScanned(station)) {
        return false;
      }
      const runningOrder = this.ordersList.find(
        (item) => item.orderStatus === 1 && item.orderSource === 'M02'
      );
      if (!runningOrder) {
        return true;
      }
      const scannedCode = this.resolveActualStationPalletCode(station);
      const binding = this.stationBindings[station];
      if (
        binding &&
        binding.batchTaskNo &&
        binding.batchTaskNo !== runningOrder.batchTaskNo
      ) {
        return false;
      }
      const queueId = station === 'A' ? 2 : 3;
      const queue = this.queues.find((item) => item.id === queueId);
      const trays =
        queue && Array.isArray(queue.trayInfo) ? queue.trayInfo : [];
      if (
        trays.some(
          (t) =>
            t &&
            t.batchTaskNo &&
            String(t.batchTaskNo) !== String(runningOrder.batchTaskNo)
        )
      ) {
        return false;
      }
      if (this.isStationLockedForPartialPallet(station, runningOrder)) {
        const expectedCode = this.cleanPlcCode(runningOrder.partialPalletCode);
        const partialSealKey = expectedCode
          ? `${runningOrder.batchTaskNo}|${station}|${expectedCode}`
          : '';
        const partialSeal = partialSealKey
          ? this.stationM04Seals[partialSealKey]
          : null;
        const partialAlreadyReported = Boolean(
          partialSeal &&
            (partialSeal.status === 'confirmed' ||
              partialSeal.status === 'pending_retry')
        );
        // 首次原半托尚未回传前须严格匹配计划托码；原托已回传移走后，同作业换入新托正常放行。
        if (!partialAlreadyReported) {
          return !expectedCode || scannedCode === expectedCode;
        }
      }
      return true;
    },
    allowPalletize(station) {
      if (!this.emptyTrayScanned(station)) {
        this.addLog(`${station}工位空托未扫码成功，不下发允许码垛`, 'alarm');
        return false;
      }
      if (!this.isStationEligibleForRunningOrder(station)) {
        this.addLog(
          `${station}工位存在非本单旧托盘或托盘码不匹配，禁止下发允许码垛`,
          'alarm'
        );
        return false;
      }
      const addr = this.palletAllowAddr(station);
      this.pulseWriteToPLC(addr, 1, 2000);
      this.addLog(`${station}工位允许码垛，${addr}=1 持续 2 秒`);
      return true;
    },
    handle10014Arrive(taskNo) {
      const tray = this.findTrayByTaskNo(taskNo);
      if (!tray) {
        this.addLog(`10014任务号 ${taskNo} 未匹配货物`, 'alarm');
        return;
      }
      const station = tray.station === 'B' ? 'B' : 'A';
      const orderKey = String(tray.orderId || '');
      const isFirst = !!orderKey && !this.batchFirstArrived[orderKey];
      if (isFirst) {
        this.batchFirstArrived = {
          ...this.batchFirstArrived,
          [orderKey]: true
        };
      }
      if (isFirst && this.isHalfPalletOrder(tray)) {
        if (!this.halfPalletAlarm.visible) {
          this.pulseWriteToPLC('W_DBW16', 0, 2000);
          this.pulseWriteToPLC('W_DBW18', 0, 2000);
          this.holdWriteToPLC('W_DBW42', 1);
          this.halfPalletAlarm = {
            visible: true,
            taskNo,
            orderId: tray.orderId || '',
            batchNo: tray.batchNo || '',
            productName: tray.productName || '',
            quantityA: 0,
            quantityB: 0
          };
          this.$nextTick(() => this.updateMarkerPositions());
        }
        this.addLog(
          '批次首箱半托，A、B工位不允许码垛，请在同一面板确认两个工位已有数量',
          'alarm'
        );
        return;
      }
      this.allowPalletize(station);
    },
    confirmHalfPalletQty() {
      const alarm = this.halfPalletAlarm;
      const quantityA = Number(alarm.quantityA);
      const quantityB = Number(alarm.quantityB);
      if (
        !Number.isInteger(quantityA) ||
        quantityA < 0 ||
        !Number.isInteger(quantityB) ||
        quantityB < 0
      ) {
        this.$message.warning('请确认A、B工位已有数量');
        return;
      }
      const eligibleA = this.isStationEligibleForRunningOrder('A');
      const eligibleB = this.isStationEligibleForRunningOrder('B');
      if (!eligibleA && !eligibleB) {
        this.$message.warning(
          'A、B 工位均未满足本单半托放行条件，请核对工位扫码托盘及旧托清场状态'
        );
        return;
      }
      const writtenParts = [];
      if (eligibleA) {
        this.holdWriteToPLC('W_DBW12', quantityA);
        writtenParts.push(`A=${quantityA} 写入 DB1001.DBW12`);
      }
      if (eligibleB) {
        this.holdWriteToPLC('W_DBW14', quantityB);
        writtenParts.push(`B=${quantityB} 写入 DB1001.DBW14`);
      }
      this.pulseWriteToPLC('W_DBW42', 0, 2000);
      this.halfPalletAlarm = { ...alarm, visible: false };
      this.addLog(
        `半托已有数量已下发（${writtenParts.join('，')}），已清除报警`
      );
      if (eligibleA) {
        this.allowPalletize('A');
      }
      if (eligibleB) {
        this.allowPalletize('B');
      }
    },
    // 左侧操作区入口：开关手动操作面板
    toggleManualPanel() {
      this.manualDrawerVisible = !this.manualDrawerVisible;
      if (!this.manualDrawerVisible) this.releaseManualJogs();
    },
    closeManualPanel() {
      this.manualDrawerVisible = false;
      this.releaseManualJogs();
    },
    // 按 MANUAL_PANEL_INIT 的 right、top 放初始位置
    placeManualPanel() {
      const el = this.$refs.manualPanel;
      const w = el ? el.offsetWidth : 460;
      this.manualPanelPos = this.clampManualPanelPos(
        window.innerWidth - w - MANUAL_PANEL_INIT.right,
        MANUAL_PANEL_INIT.top
      );
    },
    clampManualPanelPos(x, y) {
      const el = this.$refs.manualPanel;
      const w = el ? el.offsetWidth : 460;
      return {
        x: Math.max(0, Math.min(x, window.innerWidth - w)),
        y: Math.max(0, Math.min(y, window.innerHeight - 48))
      };
    },
    startManualPanelDrag(event) {
      if (event.button !== 0) return;
      if (event.target.closest('.manual-panel-close')) return;
      this._panelDrag = {
        dx: event.clientX - this.manualPanelPos.x,
        dy: event.clientY - this.manualPanelPos.y
      };
      document.addEventListener('mousemove', this.onManualPanelDrag);
      document.addEventListener('mouseup', this.stopManualPanelDrag);
    },
    onManualPanelDrag(event) {
      if (!this._panelDrag) return;
      this.manualPanelPos = this.clampManualPanelPos(
        event.clientX - this._panelDrag.dx,
        event.clientY - this._panelDrag.dy
      );
    },
    stopManualPanelDrag() {
      this._panelDrag = null;
      document.removeEventListener('mousemove', this.onManualPanelDrag);
      document.removeEventListener('mouseup', this.stopManualPanelDrag);
    },
    // 手自动模式切换（DB1001.DBW30：手动0、自动1，单按钮两状态）
    toggleManualMode() {
      const next = this.manualMode === 0 ? 1 : 0;
      const toManual = next === 0;
      this.$confirm(
        toManual
          ? '切换到手动模式后产线将由人工控制，确认切换？'
          : '切换到自动模式后将恢复自动运行，确认切换？',
        '模式切换',
        {
          confirmButtonText: '确认切换',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => this.applyManualMode(next))
        .catch(() => {});
    },
    applyManualMode(mode) {
      this.manualMode = mode;
      this.pulseWriteToPLC('W_DBW30', mode);
      this.addLog(
        `手动操作：切换为${mode === 0 ? '手动' : '自动'}模式（DBW30=${mode}）`
      );
      // 切回自动时松开全部点动，避免残留输出
      if (mode === 1) this.releaseManualJogs();
    },
    // 手动执行电机编号下发（未选择写0，电机1001-1015）
    handleManualMotorChange(index, value) {
      const addr = MANUAL_MOTOR_ADDRS[index];
      this.pulseWriteToPLC(addr, value);
      this.addLog(
        `手动操作：电机编号${index + 1}设为${
          value === 0 ? '未选择' : value + 9000 + '电机'
        }（${addr}=${value}）`
      );
    },
    // 点动按下：下发1（writeStrArr 保持写）
    jogPress(action) {
      if (this.manualMode !== 0 || this.manualJogStates[action]) return;
      this.manualJogStates[action] = true;
      ipcRenderer.send('writeValuesToPLC', MANUAL_JOG_ADDRS[action], 1);
      this.addLog(
        `手动操作：${MANUAL_JOG_NAMES[action]}按下（${MANUAL_JOG_ADDRS[action]}=1）`
      );
    },
    // 点动松开：下发0（writeStrArr 保持写）
    jogRelease(action) {
      if (!this.manualJogStates[action]) return;
      this.manualJogStates[action] = false;
      ipcRenderer.send('writeValuesToPLC', MANUAL_JOG_ADDRS[action], 0);
      this.addLog(
        `手动操作：${MANUAL_JOG_NAMES[action]}松开（${MANUAL_JOG_ADDRS[action]}=0）`
      );
    },
    // 松开全部点动按钮（面板关闭/退出页面时兜底）
    releaseManualJogs() {
      ['init', 'start', 'up', 'down', 'center', 'block'].forEach((action) =>
        this.jogRelease(action)
      );
    },
    toggleButtonState(button) {
      if (button === 'start') {
        this.$confirm('确定要全线启动吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            this.buttonStates = {
              start: false,
              stop: false,
              reset: false,
              fault_reset: false,
              clear: false
            };
            ipcRenderer.send('writeValuesToPLC', 'W_DBW2', 1);
            setTimeout(() => {
              ipcRenderer.send('writeValuesToPLC', 'W_DBW2', 0);
            }, 2000);
            this.buttonStates[button] = !this.buttonStates[button];
            this.$message.success('全线启动成功');
            this.addLog('全线启动成功');
          })
          .catch(() => {
            // 用户取消操作，不做任何处理
          });
      } else if (button === 'stop') {
        this.$confirm('确定要全线停止吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            this.buttonStates = {
              start: false,
              stop: false,
              reset: false,
              fault_reset: false,
              clear: false
            };
            ipcRenderer.send('writeValuesToPLC', 'W_DBW4', 1);
            setTimeout(() => {
              ipcRenderer.send('writeValuesToPLC', 'W_DBW4', 0);
            }, 2000);
            this.buttonStates[button] = !this.buttonStates[button];
            this.$message.success('全线停止成功');
            this.addLog('全线停止成功');
          })
          .catch(() => {
            // 用户取消操作，不做任何处理
          });
      } else if (button === 'reset') {
        this.$confirm('确定要全线暂停吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            this.buttonStates = {
              start: false,
              stop: false,
              reset: false,
              fault_reset: false,
              clear: false
            };
            this.buttonStates[button] = !this.buttonStates[button];
            ipcRenderer.send('writeSingleValueToPLC', 'W_DBW4', 1);
            setTimeout(() => {
              ipcRenderer.send('writeSingleValueToPLC', 'W_DBW4', 0);
            }, 2000);
            this.$message.success('全线暂停成功');
            this.addLog('全线暂停成功');
          })
          .catch(() => {
            // 用户取消操作，不做任何处理
          });
      } else if (button === 'fault_reset') {
        this.$confirm('确定要故障复位吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            ipcRenderer.send('writeValuesToPLC', 'W_DBW6', 1);
            setTimeout(() => {
              ipcRenderer.send('writeValuesToPLC', 'W_DBW6', 0);
            }, 2000);
            this.$message.success('故障复位成功');
            this.addLog('故障复位成功');
          })
          .catch(() => {
            // 用户取消操作，不做任何处理
          });
      } else if (button === 'clear') {
        this.$confirm('确定要全线清空吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            // 把所有的队列、初始状态都清空（复制新数组触发监听器）
            this.queues.forEach((queue) => {
              queue.trayInfo = [];
            });
            this.runningLogs = []; // 修改为空数组
            this.alarmLogs = []; // 修改为空数组
            this.nowTrays = [];
            this.$message.success('全线清空成功');
            this.addLog('全线清空成功');
          })
          .catch(() => {
            // 用户取消操作，不做任何处理
          });
      }
    },
    formatTime(timestamp) {
      const date = new Date(timestamp);
      return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    },
    initializeMarkers() {
      this.$nextTick(() => {
        this.updateMarkerPositions();
        window.addEventListener('resize', this.updateMarkerPositions);
      });
    },
    updateMarkerPositions() {
      const images = document.querySelectorAll('.floor-image');
      images.forEach((image) => {
        const imageWrapper = image.parentElement;
        if (!imageWrapper) return;

        const markers = imageWrapper.querySelectorAll(
          '.marker, .marker-with-panel, .marker-with-button, .marker-with-flow, .queue-marker, .motor-marker, .task-no-box, .half-pallet-alarm, .preheating-room-marker, .analysis-status-marker'
        );
        const carts = imageWrapper.querySelectorAll('.cart-container');
        const wrapperRect = imageWrapper.getBoundingClientRect();

        // 计算图片的实际显示区域
        const displayedWidth = image.width;
        const displayedHeight = image.height;
        const scaleX = displayedWidth / image.naturalWidth;
        const scaleY = displayedHeight / image.naturalHeight;

        // 计算图片在容器中的偏移量
        const imageOffsetX = (wrapperRect.width - displayedWidth) / 2;
        const imageOffsetY = (wrapperRect.height - displayedHeight) / 2;

        markers.forEach((marker) => {
          const x = parseFloat(marker.dataset.x);
          const y = parseFloat(marker.dataset.y);
          if (!isNaN(x) && !isNaN(y)) {
            marker.style.left = `${imageOffsetX + x * scaleX}px`;
            marker.style.top = `${imageOffsetY + y * scaleY}px`;
          }
        });

        // 更新小车位置和大小
        carts.forEach((cart) => {
          const x = parseFloat(cart.dataset.x);
          const y = parseFloat(cart.dataset.y);
          const width = parseFloat(cart.dataset.width);
          if (!isNaN(x) && !isNaN(y)) {
            cart.style.left = `${imageOffsetX + x * scaleX}px`;
            cart.style.top = `${imageOffsetY + y * scaleY}px`;
            if (!isNaN(width)) {
              cart.style.width = `${width * scaleX}px`;
            }
          }
        });
      });
    },
    normalizeTrayInfo(tray) {
      // 旧队列只有 labelCode，读取时补齐正式箱码和来源字段。
      const boxCode = String(
        tray.boxCode || tray.labelCode || tray.barcode || ''
      );
      return {
        ...tray,
        boxCode,
        labelCode: tray.labelCode || boxCode,
        sourceType: tray.sourceType || 'LEGACY'
      };
    },
    showTrays(index) {
      if (index < 0 || index >= this.queues.length) {
        this.nowTrays = [];
        return;
      }

      this.selectedQueueIndex = index;
      const selectedQueue = this.queues[index];

      if (!selectedQueue) {
        this.nowTrays = [];
        return;
      }

      try {
        // 确保 trayInfo 是数组
        const trayInfo = Array.isArray(selectedQueue.trayInfo)
          ? selectedQueue.trayInfo
          : [];

        this.nowTrays = trayInfo.map((tray, trayIndex) => {
          const normalized = this.normalizeTrayInfo(tray);
          return {
            ...normalized,
            id: String(
              normalized.goodsId || normalized.boxCode || `item-${trayIndex}`
            ),
            loadTime: normalized.loadTime || normalized.trayTime || '',
            taskNo: normalized.taskNo || '',
            palletStation: normalized.palletStation || '',
            rejectCode: normalized.rejectCode || 0,
            rejectReason: normalized.rejectReason || ''
          };
        });
      } catch (error) {
        console.error('处理托盘信息时出错:', error);
        this.nowTrays = [];
      }
    },
    handleDragStart(event, tray, queueIndex, trayIndex) {
      if (!tray || queueIndex === undefined || trayIndex === undefined) return;

      this.isDragging = true;
      this.draggedTray = tray;
      this.draggedTrayIndex = trayIndex;
      this.dragSourceQueue = queueIndex;

      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', tray.id);

      setTimeout(() => {
        event.target.classList.add('dragging');
      }, 0);
    },
    handleDragEnd(event) {
      this.isDragging = false;
      event.target.classList.remove('dragging');
    },
    async handleDrop(targetQueueIndex) {
      const draggedTray = this.draggedTray;
      const dragSourceQueue = this.dragSourceQueue;
      const draggedTrayIndex = this.draggedTrayIndex;
      if (
        !draggedTray ||
        dragSourceQueue === null ||
        draggedTrayIndex === null ||
        targetQueueIndex === null
      )
        return;
      if (dragSourceQueue === targetQueueIndex) return;

      const sourceQueue = this.queues[dragSourceQueue];
      const targetQueue = this.queues[targetQueueIndex];

      if (!sourceQueue || !targetQueue) {
        this.$message.error('队列不存在，无法移动托盘');
        return;
      }

      sourceQueue.trayInfo = Array.isArray(sourceQueue.trayInfo)
        ? sourceQueue.trayInfo
        : [];
      targetQueue.trayInfo = Array.isArray(targetQueue.trayInfo)
        ? targetQueue.trayInfo
        : [];

      try {
        // 确认移动操作
        await this.$confirm(
          `确认将托盘 ${draggedTray.name} 从 ${sourceQueue.queueName} 移动到 ${targetQueue.queueName}？`,
          '移动托盘确认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        );

        if (
          draggedTrayIndex < 0 ||
          draggedTrayIndex >= sourceQueue.trayInfo.length
        ) {
          throw new Error('找不到要移动的托盘');
        }

        const trayIndex = draggedTrayIndex;

        const [movedTray] = sourceQueue.trayInfo.splice(trayIndex, 1);
        targetQueue.trayInfo.push(movedTray);

        // 更新队列数据
        this.updateQueueTrays(sourceQueue.id, sourceQueue.trayInfo);
        this.updateQueueTrays(targetQueue.id, targetQueue.trayInfo);

        const currentQueueIndex = this.selectedQueueIndex;
        if (
          currentQueueIndex === targetQueueIndex ||
          currentQueueIndex === dragSourceQueue
        ) {
          this.$nextTick(() => {
            this.showTrays(currentQueueIndex);
          });
        }

        // 添加托盘移动日志
        this.addLog(
          `托盘 ${draggedTray.name} 从 ${sourceQueue.queueName} 移动到 ${targetQueue.queueName}`
        );

        this.$message({
          type: 'success',
          message: `${draggedTray.name} 已成功移动到 ${targetQueue.queueName}`,
          duration: 2000
        });
      } catch (error) {
        if (error === 'cancel' || error === 'close') {
          // 用户取消操作
          return;
        }
        console.error('移动托盘时出错:', error);
        this.$message.error(error.message || '移动托盘失败，请重试');
        this.addLog(`移动大包失败：${error.message || '请重试'}`);
      } finally {
        this.draggedTray = null;
        this.draggedTrayIndex = null;
        this.dragSourceQueue = null;
        this.isDragging = false;
      }
    },
    // 添加更新队列托盘的方法
    updateQueueTrays(queueId, trayInfo) {
      // 查找对应ID的队列
      const queueIndex = this.queues.findIndex((queue) => queue.id === queueId);
      if (queueIndex !== -1) {
        // 直接更新前端队列数据
        this.queues[queueIndex].trayInfo = trayInfo;
        // 添加日志
        this.addLog(`队列 ${this.queues[queueIndex].queueName} 数据已更新`);
      } else {
        this.$message.error('找不到队列ID: ' + queueId);
      }
    },
    async deleteTray(tray, index) {
      if (!this.selectedQueue) return;

      try {
        // 确认是否删除
        await this.$confirm(
          '确认要删除该托盘吗？删除后请注意是否需要同步修改PLC队列数据！',
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        );

        // 从队列中移除托盘，直接使用传递的index
        if (index >= 0 && index < this.selectedQueue.trayInfo.length) {
          this.selectedQueue.trayInfo.splice(index, 1);

          // 更新队列数据
          this.updateQueueTrays(
            this.selectedQueue.id,
            this.selectedQueue.trayInfo
          );

          // 刷新显示
          this.showTrays(this.selectedQueueIndex);

          // 添加删除托盘日志
          this.addLog(
            `托盘 ${tray.name} 已从 ${this.selectedQueue.queueName} 删除`
          );

          this.$message.success('托盘删除成功');
        }
      } catch (error) {
        if (error !== 'cancel' && error !== 'close') {
          this.$message.error('删除托盘失败，请重试');
        }
      }
    },
    // 上移托盘
    async moveTrayUp(index) {
      if (!this.selectedQueue || index <= 0) return;

      try {
        // 获取当前队列的托盘信息
        const trayInfo = Array.isArray(this.selectedQueue.trayInfo)
          ? this.selectedQueue.trayInfo
          : [];

        const currentTray = trayInfo[index];
        const prevTray = trayInfo[index - 1];
        const currentLabel = this.nowTrays[index]?.name || '';
        const prevLabel = this.nowTrays[index - 1]?.name || '';

        // 确认上移操作
        await this.$confirm(
          `确认将 ${currentLabel} 上移一位（与 ${prevLabel} 交换位置）？`,
          '上移托盘确认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        );

        // 交换位置
        trayInfo[index] = prevTray;
        trayInfo[index - 1] = currentTray;

        // 更新队列数据
        this.updateQueueTrays(this.selectedQueue.id, trayInfo);

        // 刷新显示
        this.showTrays(this.selectedQueueIndex);

        // 添加操作日志
        this.addLog(
          `${currentLabel} 在 ${this.selectedQueue.queueName} 中上移`
        );

        this.$message.success('托盘上移成功');
      } catch (error) {
        if (error === 'cancel' || error === 'close') {
          // 用户取消操作
          return;
        }
        this.$message.error('托盘上移失败，请重试');
      }
    },
    // 下移托盘
    async moveTrayDown(index) {
      if (!this.selectedQueue || index >= this.nowTrays.length - 1) return;

      try {
        // 获取当前队列的托盘信息
        const trayInfo = Array.isArray(this.selectedQueue.trayInfo)
          ? this.selectedQueue.trayInfo
          : [];

        const currentTray = trayInfo[index];
        const nextTray = trayInfo[index + 1];
        const currentLabel = this.nowTrays[index]?.name || '';
        const nextLabel = this.nowTrays[index + 1]?.name || '';

        // 确认下移操作
        await this.$confirm(
          `确认将 ${currentLabel} 下移一位（与 ${nextLabel} 交换位置）？`,
          '下移托盘确认',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        );

        // 交换位置
        trayInfo[index] = nextTray;
        trayInfo[index + 1] = currentTray;

        // 更新队列数据
        this.updateQueueTrays(this.selectedQueue.id, trayInfo);

        // 刷新显示
        this.showTrays(this.selectedQueueIndex);

        // 添加操作日志
        this.addLog(
          `${currentLabel} 在 ${this.selectedQueue.queueName} 中下移`
        );

        this.$message.success('托盘下移成功');
      } catch (error) {
        if (error === 'cancel' || error === 'close') {
          // 用户取消操作
          return;
        }
        this.$message.error('托盘下移失败，请重试');
      }
    },
    // 点击队列标识
    handleQueueMarkerClick(queueId) {
      // 展开队列面板
      this.isQueueExpanded = true;
      // 找到队列在数组中的索引
      const queueIndex = this.queues.findIndex((item) => item.id === queueId);
      if (queueIndex !== -1) {
        // 选中并显示对应队列
        this.selectedQueueIndex = queueIndex;
        this.showTrays(queueIndex);
      }
    },
    // 添加新的日志方法
    addLog(message, type = 'running') {
      const now = new Date();
      const log = {
        id: this.logId++,
        type,
        message,
        timestamp: now.getTime(),
        timeStr: now.toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }),
        unread: type === 'alarm'
      };

      // 只要是日志就往运行日志中添加
      this.runningLogs.unshift(log);
      // 保持日志数量在合理范围内
      if (this.runningLogs.length > 100) {
        this.runningLogs.pop();
      }

      if (type === 'alarm') {
        this.alarmLogs.unshift(log);
        if (this.alarmLogs.length > 100) {
          this.alarmLogs.pop();
        }
      }
      // 同时写入本地文件
      const logTypeText = type === 'running' ? '运行日志' : '报警日志';
      ipcRenderer.send('writeLogToLocal', `[${logTypeText}] ${message}`);
    },
    // 检查报警点位变化并触发报警（0→1 上升沿）
    checkAlarmPoints(oldAlarmPoints) {
      if (!this.isDataReady) return;

      const getBit = (word, bitIndex) => ((word >> bitIndex) & 1).toString();

      Object.keys(this.alarmPoints).forEach((address) => {
        const newValue = this.alarmPoints[address];
        const oldValue = oldAlarmPoints[address];

        if (newValue !== oldValue) {
          for (let logicalBit = 0; logicalBit < 16; logicalBit++) {
            // S7大端序：逻辑bit0→word.bit8, bit7→word.bit15, bit8→word.bit0, bit15→word.bit7
            const actualBit = logicalBit < 8 ? logicalBit + 8 : logicalBit - 8;
            const newBit = getBit(newValue, actualBit);
            const oldBit = getBit(oldValue, actualBit);

            if (oldBit === '0' && newBit === '1') {
              const bitKey = `bit${logicalBit}`;
              const alarmMessage = this.alarmMapping[address]?.[bitKey];

              if (alarmMessage && alarmMessage.trim() !== '') {
                this.addLog(`报警: ${alarmMessage}`, 'alarm');
              }
            }
          }
        }
      });
    },
    toggleBitValue(obj, bit) {
      obj[bit] = obj[bit] === '1' ? '0' : '1';
    },
    convertToWord(value) {
      if (value < 0) {
        return (value & 0xffff) >>> 0; // 负数转换为无符号的16位整数
      }
      return value; // 非负数保持不变
    },
    // 更新数据库队列信息
    updateQueueInfo(id) {
      const queue = this.queues.find((item) => item.id === id);
      if (!queue) return;
      HttpUtil.post('/queue_info/update', {
        id,
        trayInfo: JSON.stringify(queue.trayInfo)
      }).catch((err) => {
        this.$message.error(err);
      });
    },
    // 从数据库加载队列信息
    loadQueueInfoFromDatabase() {
      return HttpUtil.post('/queue_info/queryQueueList', {})
        .then((res) => {
          if (res.data && res.data.length > 0) {
            // 遍历数据库返回的队列信息
            res.data.forEach((queueData) => {
              // 按id查找前端队列（数据库残留的已删除队列id匹配不到即跳过）
              const queueIndex = this.queues.findIndex(
                (item) => item.id === queueData.id
              );
              // 确保队列索引有效
              if (queueIndex >= 0 && queueIndex < this.queues.length) {
                try {
                  // 解析托盘信息JSON字符串
                  const trayInfo = queueData.trayInfo
                    ? JSON.parse(queueData.trayInfo)
                    : [];
                  // 赋值给对应的队列
                  this.queues[queueIndex].trayInfo = Array.isArray(trayInfo)
                    ? trayInfo.map((tray) => this.normalizeTrayInfo(tray))
                    : [];
                  this.addLog(
                    `已加载队列${
                      queueData.queueName || queueData.id
                    }的托盘信息，共${
                      this.queues[queueIndex].trayInfo.length
                    }个托盘`
                  );
                } catch (error) {
                  console.error(
                    `解析队列${queueData.id}的托盘信息失败:`,
                    error
                  );
                  this.queues[queueIndex].trayInfo = [];
                  this.addLog(
                    `队列${queueData.id}托盘信息解析失败，已重置为空`
                  );
                }
              }
            });
            this.addLog('队列信息加载完成');
          } else {
            this.addLog('数据库中暂无队列信息');
          }
        })
        .catch((err) => {
          console.error('加载队列信息失败:', err);
          this.$message.error('加载队列信息失败: ' + err);
          this.addLog('队列信息加载失败');
        })
        .finally(() => {
          // 等本次赋值触发的监听先跑完，再允许写回，避免加载时把队列又提交一次
          this.$nextTick(() => {
            this._queueInitDone = true;
            if (this.isQueueExpanded && this.selectedQueueIndex !== -1) {
              this.showTrays(this.selectedQueueIndex);
            }
          });
        });
    },
    // 切换到报警日志时清除未读状态
    switchToAlarmLog() {
      this.activeLogType = 'alarm';
      // 清除所有报警日志的未读状态
      this.alarmLogs.forEach((log) => {
        log.unread = false;
      });
    }
  },
  beforeUnmount() {
    this.labelEventPollingStopped = true;
    if (this.labelEventTimer) {
      clearInterval(this.labelEventTimer);
      this.labelEventTimer = null;
    }
    if (this._dataReadyTimer) {
      clearTimeout(this._dataReadyTimer);
      this._dataReadyTimer = null;
    }
    window.removeEventListener('resize', this.updateMarkerPositions);
    // 退出页面时松开手动点动，避免PLC侧残留1
    this.releaseManualJogs();
    this.stopManualPanelDrag();
    // 清理脉冲写定时器，避免退出后继续下发/取消写入
    Object.values(this._plcPulseTimers || {}).forEach((timer) => {
      if (timer) clearTimeout(timer);
    });
    this._plcPulseTimers = {};
    // 清理PLC数据接收监听器，防止重复注册和内存泄漏
    if (this.receivedMsgHandler) {
      ipcRenderer.removeListener('receivedMsg', this.receivedMsgHandler);
      this.receivedMsgHandler = null;
    }
    // 取消队列监听器
    if (this._queueWatchers && this._queueWatchers.length > 0) {
      this._queueWatchers.forEach((unwatch) => {
        if (typeof unwatch === 'function') {
          unwatch();
        }
      });
      this._queueWatchers = [];
    }
  }
};
</script>
<style lang="less" scoped>
.smart-workshop {
  --mp-surface: #ffffff;
  --mp-surface-muted: #eef2f8;
  --mp-border: #d4deef;
  --mp-border-light: #dce4f2;
  --mp-text: #262626;
  --mp-text-secondary: #8c8c8c;
  --mp-text-muted: #606266;
  --mp-accent: #4385ff;
  --mp-accent-hover: #3e7bfa;
  --mp-accent-deep: #2f54eb;
  --mp-accent-bg: rgba(67, 133, 255, 0.08);
  --mp-accent-bg-hover: rgba(67, 133, 255, 0.14);
  --mp-accent-border: rgba(67, 133, 255, 0.25);
  --mp-module-border: rgba(67, 133, 255, 0.42);
  --mp-module-header-start: #4572ef;
  --mp-module-header-mid: #5594ff;
  --mp-module-header-end: #5ad4f6;
  --mp-module-header-font-size: 17px;
  --mp-module-header-padding: 9px 13px;
  --mp-module-header-height: 38px;
  --mp-shadow: 0 2px 8px rgba(47, 84, 235, 0.08);
  --mp-shadow-lg: 0 4px 14px rgba(47, 84, 235, 0.1);
  width: 100%;
  height: 100%;
  background: transparent;
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  user-select: none;
  color: var(--mp-text);
  .header {
    position: relative;
    width: 100%;
    height: 80px;
    overflow: hidden;
    flex-shrink: 0;
    .header-bg {
      position: absolute;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .header-content {
      position: relative;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      z-index: 1;
      .title {
        font-size: 32px;
        font-weight: bold;
        color: #fff;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
        letter-spacing: 2px;
      }

      .current-time {
        font-size: 24px;
        color: #fff;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
      }
    }
  }
  .content-wrapper {
    flex: 1;
    display: flex;
    min-height: 0;
    overflow: hidden;
    .side-info-panel {
      width: 420px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 5px;
      box-sizing: border-box;
      flex-shrink: 0;
      overflow: hidden;
      .plc-info-section,
      .order-list-section,
      .operation-panel {
        background: var(--mp-surface);
        padding: 0;
        border-radius: 12px;
        box-shadow: var(--mp-shadow);
        border: 1px solid var(--mp-module-border);
        color: var(--mp-text);
        box-sizing: border-box;
        overflow: hidden;
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: var(--mp-module-header-font-size);
          color: #fff;
          font-weight: 700;
          margin: 0;
          padding: var(--mp-module-header-padding);
          border-bottom: none;
          background: linear-gradient(
            135deg,
            var(--mp-module-header-start) 0%,
            var(--mp-module-header-mid) 55%,
            var(--mp-module-header-end) 100%
          );
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
          letter-spacing: 0.5px;
          .section-title {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .el-button {
            background: rgba(255, 255, 255, 0.16);
            border: 1px solid rgba(255, 255, 255, 0.45);
            color: #fff;
            font-size: 12px;
          }
          .el-button:hover {
            background: rgba(255, 255, 255, 0.28);
            border-color: rgba(255, 255, 255, 0.65);
            color: #fff;
          }
        }
        .scrollable-content {
          overflow-y: auto;
          padding: 10px 12px;
          box-sizing: border-box;
        }
      }
      .plc-info-section {
        .scrollable-content {
          .status-overview {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            .data-card {
              box-sizing: border-box;
              height: 65px;
              width: 185px;
            }

            .data-card-border {
              width: 100%;
              height: 100%;
              border-radius: 12px;
              background: var(--mp-surface-muted);
              border: 1px solid var(--mp-border);
              box-shadow: none;
              display: flex;
              flex-direction: column;
              justify-content: center;
              padding: 0 12px;
              box-sizing: border-box;
            }

            .data-card-border-borderTop {
              font-weight: 400;
              letter-spacing: 0;
              color: var(--mp-text-secondary);
              text-align: left;
              font-size: 12px;
              line-height: 16px;
              margin-bottom: 4px;
            }
            .granient-text {
              background-image: linear-gradient(
                to right,
                rgba(72, 146, 254, 1),
                rgba(71, 207, 245, 1)
              );
              background-clip: text;
              -webkit-background-clip: text;
              color: transparent;
            }

            .data-card-border-borderDown {
              font-weight: 700;
              letter-spacing: 0;
              color: var(--mp-text);
              text-align: left;
              font-size: 15px;
              line-height: 20px;
              /* 添加省略号效果 */
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              max-width: 100%;
            }
          }
        }
      }
      /* 订单列表区域专用样式，与参考页一致 */
      .order-list-section {
        .section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          .title-actions {
            display: flex;
            gap: 4px;
            margin-left: auto;
            .refresh-btn,
            .add-order-btn {
              width: 26px;
              height: 26px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              cursor: pointer;
              background: rgba(255, 255, 255, 0.2);
              color: #fff;
              transition: background 0.2s;
              i {
                font-size: 14px;
              }
              &:hover {
                background: rgba(255, 255, 255, 0.35);
              }
              &.is-loading i {
                animation: spin 1s linear infinite;
              }
            }
            .add-order-btn {
              background: rgba(103, 194, 58, 0.4);
              &:hover {
                background: rgba(103, 194, 58, 0.6);
              }
            }
          }
        }
        .scrollable-content {
          height: 220px;
          overflow-y: auto;
          padding: 6px 8px;
          display: flex;
          flex-direction: column;
        }
        .order-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .order-item {
          position: relative;
          background: #ffffff;
          border: 1px solid var(--mp-border-light);
          border-radius: 10px;
          padding: 6px 10px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          cursor: pointer;
          &.pending {
            border-left: 3px solid #b8c9e6;
            background: #ffffff;
          }
          &.running {
            border-left: 3px solid var(--mp-accent);
            background: #eaf2ff;
            border-color: #c4d8f5;
          }
          &.complete {
            border-left: 3px solid #85a5d6;
            background: #f3f7fc;
          }
          .order-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            padding-bottom: 3px;
            border-bottom: 1px dashed var(--mp-border-light);
            .order-header-left {
              display: flex;
              align-items: center;
              gap: 8px;
              min-width: 0;
              overflow: hidden;
              .order-id {
                font-weight: 700;
                font-size: 13px;
                color: var(--mp-accent-deep);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                background: var(--mp-accent-bg);
                padding: 1px 8px;
                border-radius: 4px;
              }
              .order-status {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                font-size: 12px;
                color: var(--mp-text-secondary);
                white-space: nowrap;
                &::before {
                  content: '';
                  display: inline-block;
                  width: 6px;
                  height: 6px;
                  border-radius: 50%;
                  background: #c0c4cc;
                  flex-shrink: 0;
                }
                &.running {
                  color: var(--mp-accent-deep);
                  font-weight: 600;
                  &::before {
                    background: var(--mp-accent);
                    box-shadow: 0 0 0 3px rgba(67, 133, 255, 0.2);
                  }
                }
                &.simulation {
                  color: #b7791f;
                  &::before {
                    background: #e6a23c;
                  }
                }
              }
            }
            .order-header-actions {
              display: flex;
              align-items: center;
              gap: 6px;
              flex-shrink: 0;
            }
          }
          .order-info {
            .info-row {
              display: flex;
              flex-wrap: wrap;
              gap: 2px 12px;
              margin-bottom: 1px;
              font-size: 12px;
              line-height: 16px;
              .info-label {
                color: var(--mp-text-secondary);
                white-space: nowrap;
              }
              .info-value {
                color: var(--mp-text);
                font-weight: 500;
              }
            }
          }
        }
        .order-action-btn {
          padding: 4px 12px;
          border: none;
          border-radius: 6px;
          color: #fff;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          height: 26px;
          line-height: 1;
          &:hover {
            opacity: 0.9;
            transform: translateY(-1px);
          }
          &.loading {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
          }
          &--execute {
            background: linear-gradient(135deg, #4385ff, #2f54eb);
          }
          &--complete {
            background: linear-gradient(135deg, #67c23a, #529b2e);
          }
          &--edit {
            background: linear-gradient(135deg, #e6a23c, #cf8e22);
          }
          &--delete {
            background: linear-gradient(135deg, #f56c6c, #dd4a4a);
          }
          &--cancel {
            background: linear-gradient(135deg, #909399, #737680);
          }
        }
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 0;
          color: var(--mp-text-secondary);
          flex: 1;
          i {
            font-size: 36px;
            margin-bottom: 12px;
            color: #c0c4cc;
          }
          p {
            font-size: 14px;
            margin: 0 0 12px 0;
          }
          .refresh-link {
            padding: 0;
            font-size: 14px;
            color: var(--mp-accent);
            i {
              font-size: 14px;
              margin-right: 4px;
              color: inherit;
              margin-bottom: 0;
            }
            &:hover {
              color: var(--mp-accent-hover);
            }
          }
        }
      }
      .log-section {
        background: var(--mp-surface);
        padding: 0;
        border-radius: 12px;
        box-shadow: var(--mp-shadow);
        border: 1px solid var(--mp-module-border);
        height: 257px;
        display: flex;
        flex-direction: column;
        flex: 1;
        overflow: hidden;
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--mp-module-header-padding);
          color: #fff;
          font-size: var(--mp-module-header-font-size);
          font-weight: 700;
          border-bottom: none;
          background: linear-gradient(
            135deg,
            var(--mp-module-header-start) 0%,
            var(--mp-module-header-mid) 55%,
            var(--mp-module-header-end) 100%
          );
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
          letter-spacing: 0.5px;
          .log-tabs {
            display: flex;
            gap: 4px;
            background: rgba(0, 0, 0, 0.08);
            padding: 3px;
            border-radius: 6px;
            border: 1px solid rgba(255, 255, 255, 0.18);
          }
          .log-tab {
            position: relative;
            font-size: 13px;
            color: rgba(255, 255, 255, 0.82);
            cursor: pointer;
            padding: 3px 11px;
            border-radius: 4px;
            transition: all 0.3s ease;
            .alarm-badge {
              position: absolute;
              top: -8px;
              right: -8px;
              background: #f56c6c;
              color: #fff;
              font-size: 12px;
              padding: 2px 6px;
              border-radius: 10px;
              min-width: 16px;
              height: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
            }
          }
          .log-tab.active {
            color: var(--mp-accent-deep);
            background: #fff;
            font-weight: 600;
          }
          .log-tab:hover:not(.active) {
            color: #fff;
            background: rgba(255, 255, 255, 0.16);
          }
        }
        .scrollable-content {
          flex: 1;
          overflow-y: auto;
          padding: 6px 8px;
          box-sizing: border-box;
          .log-list {
            padding: 0;
            width: 100%;
            box-sizing: border-box;
            .log-item {
              background: var(--mp-surface-muted);
              border-radius: 4px;
              padding: 10px;
              margin-bottom: 8px;
              cursor: pointer;
              width: 100%;
              box-sizing: border-box;
              border: 1px solid var(--mp-border);
              .log-time {
                font-size: 12px;
                color: var(--mp-text-secondary);
                margin-bottom: 6px;
              }
              .log-item-content {
                color: var(--mp-text);
                font-size: 13px;
                line-height: 1.6;
                overflow-wrap: break-word;
                word-wrap: break-word;
                word-break: normal;
                hyphens: auto;
                display: block;
                width: 100%;
                padding-right: 10px;
              }
            }
            .log-item:hover {
              background: #eef2f8;
              border-color: var(--mp-accent-border);
            }

            .log-item.alarm {
              background: rgba(245, 108, 108, 0.06);
            }

            .log-item.alarm.unread {
              background: rgba(245, 108, 108, 0.1);
              border-left: 2px solid #f56c6c;
            }
            /* 添加空状态样式 */
            .empty-state {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              padding: 40px 0;
              color: var(--mp-text-secondary);
              .el-icon {
                font-size: 48px;
                margin-bottom: 16px;
                color: #c0c4cc;
              }
              p {
                font-size: 14px;
                margin: 0 0 16px 0;
              }
              .el-button {
                color: #4385ff;
                font-size: 14px;
                .el-icon {
                  font-size: 14px;
                  margin-right: 4px;
                  color: inherit;
                }
              }
              .el-button:hover {
                color: #3e7bfa;
              }
            }
          }
        }
        .scrollable-content::-webkit-scrollbar {
          width: 4px;
        }

        .scrollable-content::-webkit-scrollbar-track {
          background: transparent;
        }

        .scrollable-content::-webkit-scrollbar-thumb {
          background: rgba(67, 133, 255, 0.12);
          border-radius: 2px;
        }

        .scrollable-content::-webkit-scrollbar-thumb:hover {
          background: rgba(67, 133, 255, 0.25);
        }
      }
      .operation-panel {
        .operation-buttons {
          display: flex;
          justify-content: flex-start;
          gap: 8px;
          margin-top: 0;
          padding: 10px 12px;
          box-sizing: border-box;
          button {
            width: 70px;
            height: 70px;
            font-size: 0.8em;
            color: #fff;
            background: linear-gradient(135deg, #4385ff, #2f54eb);
            border: none;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(67, 133, 255, 0.25);
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            padding: 8px;
            gap: 5px;
            .el-icon {
              font-size: 1.8em;
            }
            span {
              font-size: 12px;
              margin-top: 4px;
            }
          }
          button:hover {
            background: linear-gradient(135deg, #5a9bff, #4385ff);
            box-shadow: 0 6px 16px rgba(67, 133, 255, 0.35);
          }
          button.pressed {
            transform: scale(0.98);
            box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.55);
          }
          button.btn-start.pressed {
            background: linear-gradient(135deg, #52c41a, #237804);
          }
          button.btn-start.pressed:hover {
            background: linear-gradient(135deg, #73d13d, #389e0d);
          }
          button.btn-stop.pressed {
            background: linear-gradient(135deg, #ff4d4f, #a8071a);
          }
          button.btn-stop.pressed:hover {
            background: linear-gradient(135deg, #ff7875, #cf1322);
          }
          button.btn-reset.pressed {
            background: linear-gradient(135deg, #faad14, #d48806);
          }
          button.btn-reset.pressed:hover {
            background: linear-gradient(135deg, #ffc53d, #fa8c16);
          }
          button.btn-disable.pressed {
            background: linear-gradient(135deg, #8c8c8c, #595959);
          }
          button.btn-disable.pressed:hover {
            background: linear-gradient(135deg, #a6a6a6, #737373);
          }
          button.btn-manual.pressed {
            background: linear-gradient(135deg, #faad14, #d48806);
          }
        }
      }
    }
    .main-content {
      flex: 1;
      display: flex;
      padding: 5px 5px 5px 0px;
      box-sizing: border-box;
      overflow: hidden;
      height: 100%;
      .floor-container {
        display: flex;
        gap: 10px;
        height: 100%;
        width: 100%;
        min-height: 0;

        .floor-left {
          .floor-image-container {
            flex: 1;
            background: #ffffff;
            padding: 4px 6px 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid var(--mp-border);
            min-height: 0;
            margin: 0;
            height: calc(100% - var(--mp-module-header-height));
            position: relative;
            box-sizing: border-box;

            .floor-map-legend {
              position: absolute;
              bottom: 10px;
              left: 10px;
              z-index: 20;
              display: flex;
              flex-direction: column;
              gap: 6px;
              padding: 8px 10px;
              background: linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.96) 0%,
                rgba(245, 248, 252, 0.94) 100%
              );
              border: 1px solid var(--mp-border);
              border-radius: 6px;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
              pointer-events: none;

              .legend-item {
                display: grid;
                grid-template-columns: 18px 1fr;
                align-items: center;
                column-gap: 8px;
              }

              .legend-text {
                display: flex;
                flex-direction: column;
                gap: 1px;
                line-height: 1.2;
                min-width: 0;
              }

              .legend-name {
                font-size: 12px;
                font-weight: 600;
                color: var(--mp-text);
              }

              .legend-desc {
                font-size: 10px;
                color: var(--mp-text-muted, #6b7280);
              }

              .legend-dot {
                justify-self: center;
                display: inline-block;
                width: 10px;
                height: 10px;
                font-style: normal;

                &--photo {
                  border-radius: 50%;
                  background: rgba(128, 128, 128, 0.85);
                }

                &--motor {
                  border-radius: 1px;
                  background: rgba(128, 128, 128, 0.85);
                }
              }

              .legend-arrow {
                justify-self: center;
                position: relative;
                display: inline-block;
                width: 18px;
                height: 10px;
                font-style: normal;

                &::before {
                  content: '';
                  position: absolute;
                  left: 0;
                  top: 50%;
                  transform: translateY(-50%);
                  width: 8px;
                  height: 6px;
                  background-color: #4385ff;
                }

                &::after {
                  content: '';
                  position: absolute;
                  left: 6px;
                  top: 50%;
                  transform: translateY(-50%) rotate(45deg);
                  width: 0;
                  height: 0;
                  border-right: 8px solid #4385ff;
                  border-bottom: 8px solid transparent;
                }
              }
            }

            .image-wrapper {
              position: relative;
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              justify-content: center;
              background-color: white;
              .floor-image {
                display: block;
                max-width: 100%;
                max-height: 100%;
                width: auto;
                height: auto;
                object-fit: contain;
              }
              /* --- 光电点位样式 --- */
              .marker {
                position: absolute;
                width: 12px;
                height: 12px;
                transform: translate(-50%, -50%);
                cursor: pointer;
                z-index: 2;
                pointer-events: auto;
                .marker-label {
                  position: absolute;
                  white-space: nowrap;
                  background: #4385ff;
                  color: #fff;
                  padding: 4px 8px;
                  border-radius: 4px;
                  font-size: 12px;
                  /* 默认定位在下方 */
                  top: calc(100% + 5px);
                  left: 50%;
                  transform: translateX(-50%);
                  opacity: 0;
                  transition: opacity 0.3s;
                  pointer-events: none; /* 添加此行 */
                }
              }
              .marker::before {
                content: '';
                position: absolute;
                width: 100%;
                height: 100%;
                border-radius: 50%;
                background: rgba(128, 128, 128, 0.8); /* 默认灰色核心 */
              }
              /* 扫描状态 (红色) */
              .marker.scanning::before {
                background: rgba(255, 0, 0, 0.8); /* 红色核心 */
              }
              /* 升降到位箭头指示灯：未触发灰色，升到位黄色，降到位蓝色 */
              .marker.lift-arrow {
                width: 16px;
                height: 24px;
              }
              .marker.lift-arrow::before {
                border-radius: 0;
                background: rgba(128, 128, 128, 0.55);
              }
              .marker.lift-arrow--up::before {
                clip-path: polygon(
                  50% 0%,
                  100% 40%,
                  70% 40%,
                  70% 100%,
                  30% 100%,
                  30% 40%,
                  0% 40%
                );
              }
              .marker.lift-arrow--down::before {
                clip-path: polygon(
                  30% 0%,
                  70% 0%,
                  70% 60%,
                  100% 60%,
                  50% 100%,
                  0% 60%,
                  30% 60%
                );
              }
              .marker.lift-arrow--up.scanning::before {
                background: #ffd000;
                filter: drop-shadow(0 0 3px rgba(255, 208, 0, 0.95));
              }
              .marker.lift-arrow--down.scanning::before {
                background: #2f80ff;
                filter: drop-shadow(0 0 3px rgba(47, 128, 255, 0.95));
              }

              /* 默认隐藏标签，hover时显示 */
              .marker:hover .marker-label {
                opacity: 1;
                box-shadow: 0 0 0 0 rgba(255, 0, 0, 0); /* 灰色辉光 */
              }
              /* 始终显示标签的点位 */
              .marker-show-label .marker-label {
                opacity: 1;
              }
              /* 控制标签位置的样式 */
              .marker.label-top .marker-label {
                top: auto; /* 重置默认 top */
                bottom: calc(100% + 5px); /* 定位到上方 */
                left: 50%;
                transform: translateX(-50%);
              }
              .marker.label-left .marker-label {
                top: 50%; /* 垂直居中 */
                left: auto; /* 重置默认 left */
                right: calc(100% + 5px); /* 定位到左方 */
                transform: translateY(-50%); /* 垂直居中 */
              }
              .marker.label-right .marker-label {
                top: 50%; /* 垂直居中 */
                left: calc(100% + 5px); /* 定位到右方 */
                transform: translateY(-50%); /* 垂直居中 */
              }
              /* --- 光电点位样式结束 --- */

              .task-no-box {
                position: absolute;
                transform: translate(-50%, -50%);
                z-index: 3;
                pointer-events: none;
                min-width: 52px;
                padding: 1px 5px 2px;
                border-radius: 3px;
                background: rgba(255, 255, 255, 0.94);
                border: 1px solid var(--mp-accent-border);
                text-align: center;
                line-height: 1;
                .task-no-label {
                  color: #262626;
                  font-size: 12px;
                  font-weight: 600;
                  white-space: nowrap;
                }
                .task-no-value {
                  color: var(--mp-accent-deep);
                  font-size: 13px;
                  font-weight: 700;
                }
              }

              /* --- 新增电机点位样式 --- */
              .motor-marker {
                position: absolute;
                width: 12px;
                height: 12px;
                transform: translate(-50%, -50%);
                cursor: pointer;
                z-index: 2;
                pointer-events: auto;
                .marker-label {
                  position: absolute;
                  white-space: nowrap;
                  background: rgba(0, 0, 0, 0.8);
                  color: #fff;
                  padding: 4px 8px;
                  border-radius: 4px;
                  font-size: 12px;
                  /* 默认定位在下方 */
                  top: calc(100% + 5px);
                  left: 50%;
                  transform: translateX(-50%);
                  opacity: 0; /* 默认隐藏 */
                  transition: opacity 0.3s;
                }
              }

              .motor-marker::before {
                content: '';
                position: absolute;
                width: 100%;
                height: 100%;
                background: rgba(128, 128, 128, 0.8); /* 默认灰色方块 */
                /* 无 border-radius，保持方形 */
              }

              .motor-marker.running::before {
                background: #00ff3f; /* 运行状态绿色方块 */
              }

              /* 始终显示电机标签 */
              .motor-marker.marker-show-label .marker-label {
                opacity: 1;
              }
              /* 悬停显示电机标签 */
              .motor-marker:hover .marker-label {
                opacity: 1;
              }

              /* 控制电机标签位置的样式 (复制并适配) */
              .motor-marker.label-top .marker-label {
                top: auto;
                bottom: calc(100% + 5px);
                left: 50%;
                transform: translateX(-50%);
              }
              .motor-marker.label-left .marker-label {
                top: 50%;
                left: auto;
                right: calc(100% + 5px);
                transform: translateY(-50%);
              }
              .motor-marker.label-right .marker-label {
                top: 50%;
                left: calc(100% + 5px);
                transform: translateY(-50%);
              }
              /* --- 电机点位样式结束 --- */

              /* 流水线流动箭头容器定位（置于光电/电机之下，避免遮挡点位） */
              .marker-with-flow {
                position: absolute;
                transform: translate(-50%, -50%);
                z-index: 1;
                pointer-events: none;
                display: flex;
                align-items: center;
                justify-content: center;
              }

              /* 带数据面板的标识点样式 */
              .marker-with-panel {
                position: absolute;
                width: 16px;
                height: 16px;
                transform: translate(-50%, -50%);
                cursor: pointer;
                z-index: 2;
                .data-panel {
                  position: absolute;
                  background: linear-gradient(135deg, #1a3d82, #2c569e);
                  border: 1px solid rgba(67, 133, 255, 0.48);
                  border-radius: 6px;
                  padding: 6px 8px;
                  width: 176px;
                  // box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
                  opacity: 0;
                  transition: all 0.3s ease;
                  pointer-events: none;
                  .data-panel-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    white-space: nowrap;
                    font-size: 14px;
                    color: #ffffff;
                    margin-bottom: 4px;
                    padding-bottom: 4px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.22);
                    .data-panel-clear {
                      padding: 0;
                      border: none;
                      background: transparent;
                      color: rgba(255, 255, 255, 0.85);
                      font-size: 12px;
                      white-space: nowrap;
                      flex-shrink: 0;
                      text-decoration: underline;
                      text-underline-offset: 2px;
                      cursor: pointer;
                    }
                  }
                  .data-panel-content {
                    font-size: 12px;
                    .status-dot {
                      display: inline-block;
                      width: 6px;
                      height: 6px;
                      border-radius: 50%;
                      margin-right: 4px;
                    }
                    .data-panel-row {
                      display: flex;
                      justify-content: space-between;
                      align-items: center;
                      color: #ffffff;
                      .data-panel-label {
                        color: rgba(255, 255, 255, 0.88);
                        font-size: 12px;
                        white-space: nowrap;
                        flex-shrink: 0;
                        margin-right: 6px;
                        display: inline-flex;
                        align-items: center;
                      }
                      .barcode-value {
                        flex: 1;
                        min-width: 0;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                      }
                    }
                    /* 新增：复选框组样式 */
                    .checkbox-group {
                      display: flex;
                      justify-content: space-between; /* 或 space-between */
                      align-items: center;
                      padding-top: 5px; /* 增加一点顶部间距 */
                    }

                    .checkbox-group .el-checkbox {
                      margin-right: 10px; /* 增加复选框之间的间距 */
                    }

                    /* 调整复选框标签颜色 */
                    .checkbox-group :deep(.el-checkbox__label) {
                      color: rgba(255, 255, 255, 0.8); /* 调整标签颜色 */
                      font-size: 12px; /* 调整标签字体大小 */
                    }

                    /* 执行控制区域的特殊样式 */
                    .exec-controls {
                      display: flex;
                      align-items: center;
                      gap: 3px;
                    }

                    /* 调整选中状态下的颜色 */
                    .checkbox-group
                      :deep(
                        .el-checkbox__input.is-checked + .el-checkbox__label
                      ) {
                      color: #0ac5a8; /* 选中时标签颜色 */
                    }

                    .checkbox-group
                      :deep(
                        .el-checkbox__input.is-checked .el-checkbox__inner
                      ) {
                      background-color: #0ac5a8; /* 选中时背景色 */
                      border-color: #0ac5a8; /* 选中时边框色 */
                    }

                    /* 扫码分组网格布局 */
                    .scan-groups-grid {
                      display: flex;
                      flex-direction: column;
                      gap: 12px;
                    }

                    .scan-group-row {
                      display: grid;
                      grid-template-columns: repeat(4, 1fr);
                      gap: 8px;
                    }

                    .scan-group {
                      display: flex;
                      flex-direction: column;
                      justify-content: center;
                      min-height: 50px;
                      background: rgba(64, 158, 255, 0.08);
                      border: 1px solid rgba(64, 158, 255, 0.2);
                      border-left: 3px solid #409eff;
                      border-radius: 6px;
                      padding: 3px 10px;
                    }

                    .scan-group.with-watermark {
                      position: relative;
                      overflow: hidden;
                    }

                    .belt-ids-card {
                      background: rgba(10, 197, 168, 0.1);
                      border-color: rgba(10, 197, 168, 0.25);
                      border-left-color: #0ac5a8;

                      .group-watermark {
                        color: rgba(10, 197, 168, 0.55);
                      }
                    }

                    .sort-port-card {
                      background: rgba(120, 150, 200, 0.1);
                      border-color: rgba(120, 150, 200, 0.25);
                      border-left-color: #7896c8;

                      .group-watermark {
                        color: rgba(170, 195, 235, 0.65);
                        text-shadow: 0 0 5px rgba(0, 0, 0, 0.55);
                      }

                      .port-send-btn {
                        background: rgba(120, 150, 200, 0.1);
                        border-color: rgba(120, 150, 200, 0.3);
                        color: #8aa8d0;

                        &:hover {
                          background: rgba(120, 150, 200, 0.2);
                          border-color: rgba(120, 150, 200, 0.5);
                          color: #a8c0e0;
                        }
                      }
                    }

                    .group-watermark {
                      position: absolute;
                      top: 50%;
                      left: 50%;
                      transform: translate(-50%, -50%);
                      font-size: 24px;
                      font-weight: 900;
                      color: rgba(100, 185, 255, 0.65);
                      text-shadow: 0 0 5px rgba(0, 0, 0, 0.55);
                      pointer-events: none;
                      user-select: none;
                      z-index: 0;
                      letter-spacing: -1px;
                    }

                    .group-items {
                      display: flex;
                      flex-direction: column;
                      gap: 3px;
                      position: relative;
                      z-index: 1;
                    }

                    .scan-item {
                      display: flex;
                      justify-content: space-between;
                      align-items: center;
                      padding: 1px 0;
                    }

                    .scan-label {
                      font-size: 11px;
                      color: rgba(255, 255, 255, 0.75);
                    }

                    .scan-value {
                      font-size: 11px;
                      color: rgba(255, 255, 255, 0.95);
                      font-weight: 500;
                      text-align: right;
                      flex: 1;
                      word-break: break-all;
                    }

                    .panel-divider {
                      height: 1px;
                      background: linear-gradient(
                        90deg,
                        transparent 0%,
                        rgba(64, 158, 255, 0.4) 20%,
                        rgba(64, 158, 255, 0.4) 80%,
                        transparent 100%
                      );
                      margin: 0;
                    }

                    .port-send-btn {
                      background: rgba(64, 158, 255, 0.15);
                      border: 1px solid rgba(64, 158, 255, 0.4);
                      color: rgba(64, 158, 255, 0.9);
                      border-radius: 3px;
                      padding: 2px 6px;
                      font-size: 14px;
                      cursor: pointer;
                      transition: all 0.2s;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      line-height: 1;
                    }

                    .port-send-btn:hover {
                      background: rgba(64, 158, 255, 0.3);
                      border-color: rgba(64, 158, 255, 0.6);
                      color: #409eff;
                    }
                  }
                }

                /* 管理员密码对话框样式 */
                .admin-password-content {
                  padding: 20px 0;
                }

                .admin-password-content .el-form-item {
                  margin-bottom: 20px;
                }

                .admin-password-content .el-input {
                  width: 100%;
                }

                .dialog-footer {
                  text-align: right;
                  padding-top: 20px;
                }
                /* 面板位置样式 */
                .data-panel.position-right {
                  left: calc(100% + 15px);
                  top: 50%;
                  transform: translateY(-50%);
                }
                .data-panel.position-left {
                  right: calc(100% + 15px);
                  top: 50%;
                  transform: translateY(-50%);
                }
                .data-panel.position-top {
                  bottom: calc(100% + 15px);
                  left: 50%;
                  transform: translateX(-50%);
                }
                .data-panel.position-bottom {
                  top: calc(100% + 15px);
                  left: 50%;
                  transform: translateX(-50%);
                }
                /* 始终显示的面板 */
                .data-panel.always-show {
                  opacity: 1;
                  pointer-events: auto; /* 重新启用指针事件 */
                }
                /* 竖向布局样式 */
                .data-panel.vertical-layout {
                  width: 110px;
                  padding: 8px;
                  .data-panel-row {
                    flex-direction: column;
                    gap: 4px;
                    margin-bottom: 8px;
                    padding-bottom: 8px;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                  }
                  .data-panel-label {
                    margin-bottom: 2px;
                  }
                }
              }
              /* 悬停时显示面板 */
              .marker-with-panel:hover .data-panel:not(.always-show) {
                opacity: 1;
              }

              /* 带按钮的标识点样式 */
              .marker-with-button {
                position: absolute;
                transform: translate(-50%, -50%);
                z-index: 5;
                cursor: pointer;
              }
              .marker-with-button .warehouse-btn {
                background: linear-gradient(135deg, #0e1a27, #3c4c63);
                color: white;
                font-weight: bold;
                border: none;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
                border-radius: 4px;
                padding: 10px 15px;
                transition: all 0.3s ease;
              }
              .marker-with-button .warehouse-btn:hover {
                transform: scale(1.05);
                box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
              }

              /* 预热房选择样式 */
              .preheating-room-marker {
                position: absolute;
                transform: translate(-50%, -50%);
                z-index: 10;
                background: linear-gradient(135deg, #005aff 0%, #000000 100%);
                border-radius: 5px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                overflow: hidden;
                width: 80px;
                .preheating-room-content {
                  display: flex;
                  flex-direction: column;
                  width: 100%;
                  .preheating-room-header {
                    width: 100%;
                    text-align: center;
                    padding: 4px 0;
                    font-size: 11px;
                    color: white;
                    background-color: rgba(0, 0, 0, 0.2);
                    font-weight: bold;
                  }
                  .preheating-room-body {
                    padding: 6px 8px;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 6px;
                  }
                }
              }
              .preheating-room-marker :deep(.el-select) {
                width: 100%;
                --el-fill-color-blank: rgba(255, 255, 255, 0.15);
                --el-border-color: rgba(255, 255, 255, 0.2);
                --el-border-color-hover: rgba(255, 255, 255, 0.45);
                --el-text-color-regular: #fff;
                --el-text-color-placeholder: rgba(255, 255, 255, 0.5);
              }
              .preheating-room-marker :deep(.el-select__wrapper),
              .preheating-room-marker :deep(.el-input__wrapper) {
                background-color: rgba(255, 255, 255, 0.15);
                box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2) inset;
                min-height: 24px;
                height: 24px;
                padding: 0 8px;
                border-radius: 3px;
              }
              .preheating-room-marker :deep(.el-select__selected-item),
              .preheating-room-marker :deep(.el-input__inner),
              .preheating-room-marker :deep(.el-select__placeholder) {
                color: #fff;
                font-size: 11px;
                line-height: 24px;
                height: 24px;
              }

              /* 解析状态标签样式 */
              .analysis-status-marker {
                position: absolute;
                transform: translate(-50%, -50%);
                z-index: 15;
              }

              /* 自定义状态标签样式，让绿色更突出 */
              .analysis-status-marker :deep(.el-tag) {
                background-color: #00cc44;
                border: 1px solid #00aa33;
                color: #ffffff;
              }
            }
          }
        }
        .floor-left {
          flex: 1;
          background: var(--mp-surface);
          padding: 0;
          border-radius: 12px;
          box-shadow: var(--mp-shadow);
          border: 1px solid var(--mp-module-border);
          color: var(--mp-text);
          display: flex;
          flex-direction: column;
          min-height: 0;
          height: 100%;
          overflow: hidden;
          box-sizing: border-box;
          .floor-title {
            font-size: var(--mp-module-header-font-size);
            color: #fff;
            font-weight: 700;
            padding: var(--mp-module-header-padding);
            flex-shrink: 0;
            border-bottom: none;
            background: linear-gradient(
              135deg,
              var(--mp-module-header-start) 0%,
              var(--mp-module-header-mid) 55%,
              var(--mp-module-header-end) 100%
            );
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
            letter-spacing: 0.5px;
            .el-icon {
              margin-right: 6px;
            }
          }
          .floor-image-container {
            .image-wrapper {
              .queue-marker {
                position: absolute;
                transform: translate(-50%, -50%);
                cursor: pointer;
                z-index: 10;
                background: linear-gradient(135deg, #1a3d82, #2c569e);
                padding: 4px 8px;
                border-radius: 4px;
                border: 1px solid rgba(67, 133, 255, 0.55);
                transition: all 0.3s ease;
                min-width: 40px;
                text-align: center;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
                color: #ffffff;
                .queue-marker-content {
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  color: #fff;
                  font-size: 12px;
                  .queue-marker-name {
                    color: #fff;
                  }

                  .queue-marker-count {
                    display: inline-flex;
                    align-items: baseline;
                    font-size: 14px;
                    font-weight: bold;
                    color: #ffffff;

                    .queue-marker-count__plc {
                      color: #e6a23c;
                    }
                  }
                }
              }
              .queue-marker:hover {
                background: linear-gradient(135deg, #224888, #3360aa);
                border-color: rgba(67, 133, 255, 0.72);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
              }

              /* 特殊队列标记样式 - 上货1、上货2、缓存区1、缓存区2 */
              .special-queue {
                background: rgba(0, 123, 191, 0.9) !important;
                border: 1px solid rgba(0, 123, 191, 0.7) !important;
              }

              .special-queue .queue-marker-count {
                color: #ffffff !important;
              }

              .special-queue .queue-marker-name {
                color: #ffffff !important;
              }

              .queue-marker--locked {
                border-color: rgba(245, 108, 108, 0.7) !important;
                background: rgba(60, 20, 20, 0.85) !important;
              }

              .queue-marker-lock-overlay {
                position: absolute;
                top: -6px;
                right: -6px;
                width: 16px;
                height: 16px;
                background: #f56c6c;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 10px;
                color: #fff;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
                cursor: pointer;
                z-index: 10;
              }

              .queue-marker-lock-overlay:hover {
                background: #e6413e;
                transform: scale(1.2);
              }

              // AGV调用失败样式
              .queue-marker--failed {
                border-color: rgba(230, 162, 60, 0.7) !important;
                background: rgba(60, 40, 10, 0.85) !important;
              }

              .queue-marker-fail-overlay {
                position: absolute;
                top: -6px;
                left: -6px;
                width: 16px;
                height: 16px;
                background: #e6a23c;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 10px;
                color: #fff;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
                z-index: 10;
              }

              .special-queue:hover {
                background: rgba(0, 123, 191, 0.95) !important;
                border-color: rgba(40, 167, 235, 0.8) !important;
              }

              /* 添加小车样式 */
              .cart-container {
                position: absolute;
                transform: translate(-50%, -50%);
                z-index: 3;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
              }

              .cart-image {
                width: 100%;
                height: auto;
                object-fit: contain;
              }
            }
          }
        }
      }
    }
  }
  .side-info-panel-queue {
    position: absolute;
    top: 20px;
    right: 20px;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    padding: 0;
    box-sizing: border-box;
    transition: all 0.3s ease;
    pointer-events: auto;
    /* 基础样式 */
    .queue-section {
      background: rgba(30, 42, 56);
      border-radius: 15px;
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.5);
      color: #f5f5f5;
      box-sizing: border-box;
      border: 1px solid rgba(255, 255, 255, 0.1);
      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        transition: color 0.3s ease;
        font-size: 20px;
        color: #7eb8ff;
        font-weight: 900;
        padding-bottom: 12px;
        margin-bottom: 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        flex-shrink: 0;
      }
      .expandable-content-queue {
        flex: 1;
        min-height: 0;
        display: flex;
        overflow: hidden;
        height: calc(100% - 50px);
        .queue-container {
          flex: 1;
          display: flex;
          background: rgba(30, 42, 56, 0.9);
          border-radius: 12px;
          padding: 15px;
          gap: 20px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.1);
          height: 100%;
          min-height: 0;
          box-sizing: border-box;
          .queue-container-left {
            width: 280px;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
            padding-right: 15px;
            border-right: 1px solid rgba(255, 255, 255, 0.1);
            height: 100%;
            min-height: 0;
            /* 队列项样式 */
            .queue {
              display: flex;
              justify-content: space-between;
              align-items: center;
              flex-wrap: nowrap;
              background: rgba(48, 65, 85, 0.9);
              border-radius: 8px;
              padding: 12px 15px;
              margin-bottom: 8px;
              cursor: pointer;
              transition: all 0.3s ease;
              border: 1px solid rgba(255, 255, 255, 0.15);

              .queue-name {
                flex-shrink: 0;
              }

              .tray-count {
                background: rgba(255, 255, 255, 0.1);
                color: rgba(255, 255, 255, 0.7);
                font-size: 12px;
                padding: 2px 8px;
                border-radius: 10px;
                min-width: 24px;
                text-align: center;
                flex-shrink: 0;
              }

              .el-tag {
                flex-shrink: 1;
                min-width: 0;
                max-width: 130px;
                overflow: hidden;
                .el-tag__content {
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                }
              }
            }

            .queue:hover {
              background: rgba(48, 65, 85, 1);
              border-color: rgba(64, 158, 255, 0.45);
              transform: translateX(2px);
            }

            .queue.active {
              background: rgba(64, 158, 255, 0.14);
              border-color: rgba(64, 158, 255, 0.45);
            }
          }
          /* 滚动条样式 */
          .queue-container-left::-webkit-scrollbar,
          .tray-list::-webkit-scrollbar {
            width: 4px;
          }

          .queue-container-left::-webkit-scrollbar-track,
          .tray-list::-webkit-scrollbar-track {
            background: rgba(0, 0, 0, 0.1);
            border-radius: 2px;
          }

          .queue-container-left::-webkit-scrollbar-thumb,
          .tray-list::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.2);
          }

          .queue-container-left::-webkit-scrollbar-thumb:hover,
          .tray-list::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.3);
          }
          .queue-container-right {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            padding: 0 15px;
            height: 100%;
            min-height: 0;
            .selected-queue-header {
              flex-shrink: 0;
              margin-bottom: 15px;
              padding-bottom: 10px;
              border-bottom: 1px solid rgba(255, 255, 255, 0.1);
              display: flex;
              justify-content: space-between;
              align-items: center;
              h3 {
                margin: 0;
                color: rgba(255, 255, 255, 0.9);
                font-size: 16px;
              }
              .queue-header-actions {
                display: flex;
                align-items: center;
                gap: 12px;
                .el-button {
                  background: rgba(64, 158, 255, 0.18);
                  border: 1px solid rgba(64, 158, 255, 0.3);
                  color: #7eb8ff;
                }
                .el-button:hover:not(:disabled) {
                  background: rgba(64, 158, 255, 0.28);
                  border-color: rgba(64, 158, 255, 0.45);
                  color: #fff;
                }
                .tray-total {
                  background: rgba(255, 255, 255, 0.1);
                  color: rgba(255, 255, 255, 0.7);
                  font-size: 13px;
                  padding: 4px 12px;
                  border-radius: 15px;
                  cursor: pointer;
                }
              }
            }
            .tray-list {
              flex: 1;
              overflow-y: auto;
              min-height: 0;
              padding-right: 5px;

              /* 托盘项样式 */
              .tray-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                background: rgba(48, 65, 85, 0.9);
                margin: 0 0 8px 0;
                padding: 12px 15px;
                border-radius: 8px;
                cursor: move;
                transition: all 0.3s ease;
                border: 1px solid rgba(255, 255, 255, 0.15);
                position: relative;

                .tray-info {
                  display: flex;
                  flex-direction: column;
                  gap: 4px;
                  width: 100%;
                  .tray-info-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    .tray-name {
                      font-weight: 500;
                      color: rgba(255, 255, 255, 0.9);
                      font-size: 14px;
                    }

                    .tray-batch-group {
                      display: flex;
                      align-items: center;
                      gap: 4px;
                      flex-wrap: wrap;
                      justify-content: flex-end;
                    }

                    .tray-batch {
                      font-size: 12px;
                      color: #7eb8ff;
                      background: rgba(64, 158, 255, 0.1);
                      padding: 2px 8px;
                      border-radius: 4px;
                      white-space: nowrap;

                      .sequence-number {
                        color: #ffa500;
                        font-weight: bold;
                        margin-left: 4px;
                      }
                    }

                    .tray-detail {
                      font-size: 11px;
                      color: rgba(255, 255, 255, 0.7);
                      word-break: break-word;
                      line-height: 1.4;
                      flex: 1;
                      text-align: left;
                    }
                    .allocated-port {
                      color: #409eff;
                      font-weight: bold;
                      flex: 0 0 auto;
                    }
                    .destination-code {
                      color: #e6a23c;
                      font-weight: bold;
                      flex: 0 0 auto;
                    }
                  }
                  .tray-time {
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.5);
                  }
                }
                .tray-actions {
                  display: flex;
                  gap: 4px;
                  position: absolute;
                  right: 10px;
                  top: 50%;
                  transform: translateY(-50%);
                  opacity: 0;
                  transition: opacity 0.3s ease;
                }

                .move-btn {
                  width: 24px;
                  height: 24px;
                  padding: 0;
                  border-radius: 50%;

                  &:disabled {
                    opacity: 0.4;
                    cursor: not-allowed;
                  }

                  &:not(.is-disabled):hover {
                    background-color: #409eff;
                    border-color: #409eff;
                  }
                }

                .el-button {
                  &:not(.move-btn) {
                    width: 24px;
                    height: 24px;
                    padding: 0;
                    border-radius: 50%;
                  }
                }
              }
              .tray-item:hover {
                background: rgba(48, 65, 85, 1);
                border-color: rgba(64, 158, 255, 0.45);
                transform: translateX(2px);
                .tray-actions {
                  opacity: 1;
                }
              }
              .tray-item:last-child {
                margin-bottom: 0;
              }
              .tray-item.dragging {
                opacity: 0.6;
                transform: scale(0.98);
                border: 1px dashed rgba(255, 255, 255, 0.3);
              }
              /* 添加空状态样式 */
              .empty-state {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 40px 0;
                color: rgba(255, 255, 255, 0.6);
                .el-icon {
                  font-size: 48px;
                  margin-bottom: 16px;
                  color: rgba(255, 255, 255, 0.3);
                }
                p {
                  font-size: 14px;
                  margin: 0 0 16px 0;
                }
                .el-button {
                  color: #7eb8ff;
                  font-size: 14px;
                  .el-icon {
                    font-size: 14px;
                    margin-right: 4px;
                    color: inherit;
                  }
                }
                .el-button:hover {
                  color: #6aabf5;
                }
              }
            }
          }
        }
      }
    }
    /* 展开状态的样式 */
    .queue-section.expanded {
      padding: 15px;
      width: 850px;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    /* 收起状态的样式 */
    .queue-section:not(.expanded) {
      width: 40px;
      height: 40px;
      padding: 0;
      background: none;
      box-shadow: none;
      border: none;
      .section-header {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: #4385ff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 2px 12px rgba(67, 133, 255, 0.25);
        transition: all 0.3s ease;
        padding: 0;
        span {
          display: none;
        }
        .el-icon {
          color: #fff;
          font-size: 20px;
          animation: rotate 10s linear infinite;
        }
      }
      .section-header:hover {
        transform: scale(1.1);
        background: #3e7bfa;
      }
    }
  }

  @keyframes rotate {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  /* 手动操作面板：自写浮层，left/top 由脚本控制，标题栏可拖动 */
  .manual-control-drawer {
    position: fixed;
    z-index: 1500;
    width: 540px;
    max-height: 72vh;
    display: flex;
    flex-direction: column;
    background: var(--mp-surface-muted);
    border: 1px solid var(--mp-module-border);
    border-radius: 12px;
    box-shadow: 0 12px 32px rgba(31, 60, 136, 0.2);
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease;
    user-select: none;

    &.open {
      opacity: 1;
      pointer-events: auto;
    }

    .manual-panel-header {
      cursor: move;
      height: var(--mp-module-header-height);
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 13px;
      color: #fff;
      font-size: var(--mp-module-header-font-size);
      font-weight: 700;
      background: linear-gradient(
        135deg,
        var(--mp-module-header-start) 0%,
        var(--mp-module-header-mid) 55%,
        var(--mp-module-header-end) 100%
      );
      .manual-panel-title {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .manual-panel-close {
        font-size: 18px;
        cursor: pointer;
        transition: color 0.2s ease;
        &:hover {
          color: #ffd666;
        }
      }
    }

    .manual-panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 16px 18px 14px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      background: #fff;
      &::-webkit-scrollbar {
        width: 4px;
      }
      &::-webkit-scrollbar-thumb {
        background: rgba(67, 133, 255, 0.28);
        border-radius: 2px;
      }
    }
    .manual-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-bottom: 14px;
      border-bottom: 1px dashed var(--mp-border);

      &--top {
        align-items: flex-start;
        .manual-row-label {
          line-height: 32px;
        }
      }
      .manual-row-label {
        flex-shrink: 0;
        width: 60px;
        font-size: 13px;
        color: var(--mp-text-muted);
      }
    }

    .manual-mode-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      height: 32px;
      padding: 0 14px 0 6px;
      font-size: 14px;
      font-weight: 600;
      border-radius: 16px;
      cursor: pointer;
      transition: all 0.2s ease;

      .manual-mode-track {
        position: relative;
        width: 36px;
        height: 20px;
        border-radius: 10px;
        background: currentColor;
        i {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #fff;
          transition: left 0.2s ease;
        }
      }
      &.is-manual {
        color: #d48806;
        background: #fff8e6;
        border: 1px solid #ffd77a;
      }
      &.is-auto {
        color: #1e9e5a;
        background: #ebf8f1;
        border: 1px solid #9bdcb8;
        .manual-mode-track i {
          left: 18px;
        }
      }
    }

    .manual-motor-list {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .manual-action-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 10px;
    }

    .manual-action {
      --action-color: var(--mp-accent);
      --action-bg: var(--mp-accent-bg);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 76px;
      font-size: 13px;
      color: var(--action-color);
      background: #fff;
      border: 1px solid var(--mp-border);
      border-radius: 8px;
      box-shadow: 0 1px 2px rgba(47, 84, 235, 0.06);
      cursor: pointer;
      user-select: none;
      transition: all 0.15s ease;

      .el-icon {
        width: 32px;
        height: 32px;
        font-size: 18px;
        border-radius: 50%;
        background: var(--action-bg);
      }
      &:hover:not(:disabled) {
        border-color: var(--action-color);
      }
      &.active {
        color: #fff;
        background: var(--action-color);
        border-color: var(--action-color);
        transform: translateY(1px);
        box-shadow: none;
        .el-icon {
          background: rgba(255, 255, 255, 0.2);
        }
      }
      &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      &--start {
        --action-color: #1e9e5a;
        --action-bg: #ebf8f1;
      }
    }

    .manual-tip {
      font-size: 12px;
      color: var(--mp-text-secondary);
      text-align: center;
    }
  }
}

/* 添加新的测试面板样式 */
.test-panel-container {
  position: absolute; /* 修改位置，为测试按钮留出空间 */
  right: 80px; /* 修改位置，为队列按钮留出空间 */
  top: 20px;
  z-index: 1000;
}

.test-toggle-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #4385ff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(67, 133, 255, 0.25);
  transition: all 0.3s ease;
}

.test-toggle-btn:hover {
  transform: scale(1.1);
  background: #3e7bfa;
}

.test-toggle-btn .el-icon {
  color: #fff;
  font-size: 20px;
  animation: rotate 10s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.test-panel {
  position: absolute;
  right: 50px;
  top: 0;
  width: 300px;
  max-height: 80vh; /* 限制最大高度为视窗高度的80% */
  background: rgba(30, 42, 56, 0.98);
  border: 1px solid rgba(64, 158, 255, 0.25);
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5);
  transition: all 0.3s ease;
  transform-origin: top right;
  opacity: 1;
  transform: scale(1);
  display: flex;
  flex-direction: column;
}

.test-panel.collapsed {
  opacity: 0;
  transform: scale(0);
  pointer-events: none;
}

.test-panel-header {
  padding: 15px;
  background: rgba(64, 158, 255, 0.15);
  border-radius: 15px 15px 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #7eb8ff;
  font-weight: bold;
  pointer-events: auto;
  flex-shrink: 0;
}

.test-panel-content {
  padding: 10px;
  overflow-y: auto;
  pointer-events: auto;
  flex: 1;
}

/* 添加滚动条样式 */
.test-panel-content::-webkit-scrollbar {
  width: 4px;
}

.test-panel-content::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 2px;
}

.test-panel-content::-webkit-scrollbar-thumb {
  background: rgba(64, 158, 255, 0.28);
  border-radius: 2px;
}

.test-panel-content::-webkit-scrollbar-thumb:hover {
  background: rgba(64, 158, 255, 0.45);
}

.test-panel-header .el-icon {
  cursor: pointer;
  transition: all 0.3s ease;
}

.test-panel-header .el-icon:hover {
  color: #ff4d4f;
}

.test-section {
  margin-bottom: 8px;
  background: rgba(0, 0, 0, 0.4);
  padding: 6px;
  border-radius: 8px;
  border: 1px solid rgba(64, 158, 255, 0.1);
}

.test-label {
  display: block;
  color: #7eb8ff;
  margin-bottom: 4px;
  font-size: 13px;
  font-weight: bold;
}

.position-buttons {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  pointer-events: auto;
}

.position-btn {
  padding: 6px 12px;
  background: rgba(64, 158, 255, 0.18);
  border: 1px solid rgba(64, 158, 255, 0.35);
  color: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.position-btn:hover {
  background: rgba(64, 158, 255, 0.32);
}

.position-btn:active {
  transform: scale(0.95);
}

/* 小车位置滑块样式 */
.cart-position-test-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.cart-position-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cart-position-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-value {
  background: rgba(64, 158, 255, 0.14);
  border: 1px solid rgba(64, 158, 255, 0.25);
  color: #7eb8ff;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: bold;
  min-width: 50px;
  text-align: center;
}

.cart-position-slider-container {
  padding: 5px 0;
}

.cart-position-slider {
  width: 100%;
}

.cart-position-slider :deep(.el-slider__runway) {
  background-color: rgba(255, 255, 255, 0.1);
  height: 6px;
}

.cart-position-slider :deep(.el-slider__bar) {
  background-color: #409eff;
  height: 6px;
}

.cart-position-slider :deep(.el-slider__button) {
  border: 2px solid #409eff;
  background-color: #fff;
  width: 20px;
  height: 20px;
}

.cart-position-slider :deep(.el-slider__button:hover) {
  border-color: #409eff;
  box-shadow: 0 0 5px rgba(64, 158, 255, 0.45);
}

/* 测试添加结束 */

.qrcode-test-container {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 6px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.scan-simulate-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.scan-simulate-label {
  width: 36px;
  flex-shrink: 0;
  color: #7eb8ff;
  font-size: 12px;
}

.debug-mode-hint {
  color: rgba(126, 184, 255, 0.75);
  font-size: 12px;
}

.half-pallet-alarm {
  position: absolute;
  z-index: 4;
  width: max-content;
  padding: 8px 10px;
  background: #fff;
  border: 1px solid #e6a23c;
  border-radius: 4px;
  color: #303133;
  font-size: 13px;
  line-height: 1.5;
  transform: translate(0, -50%);
  pointer-events: auto;
}

.half-pallet-alarm__title {
  font-weight: 600;
  color: #e6a23c;
  margin-bottom: 4px;
}

.half-pallet-alarm__body {
  display: flex;
  align-items: stretch;
  gap: 6px;
  margin-top: 6px;
}

.half-pallet-alarm__qty {
  display: flex;
  align-items: center;
  gap: 6px;
}

.half-pallet-alarm__qty + .half-pallet-alarm__qty {
  margin-top: 6px;
}

.half-pallet-alarm__qty span {
  width: 36px;
  flex-shrink: 0;
}

.half-pallet-alarm__qty :deep(.el-input-number) {
  width: 110px;
}

.half-pallet-alarm__confirm {
  align-self: stretch;
  height: auto;
  margin-left: 0;
  padding: 0 14px;
  font-size: 16px;
}

.scan-simulate-row .qrcode-input {
  flex: 1;
}

.qrcode-test-container .el-button {
  padding: 4px 8px;
  font-size: 12px;
  margin: 0;
  line-height: 1.4;
}

.qrcode-btn-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px;
}

.qrcode-btn-grid .el-button {
  width: 100%;
}

.qrcode-input-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4px;
}

.qrcode-input-grid .qrcode-input-group {
  gap: 2px;
}

.qrcode-input-grid .qrcode-label {
  width: 32px;
  font-size: 11px;
}

.qrcode-input-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.qrcode-label {
  width: 40px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  text-align: right;
  flex-shrink: 0;
}

.send-label {
  width: 60px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  text-align: right;
}

.qrcode-input {
  flex: 1;
  // Element Plus：背景/边框在 wrapper，文字色在 inner；旧写法只改 inner 会导致白字打在浅色底上看不见
  --el-input-bg-color: rgba(255, 255, 255, 0.1);
  --el-input-text-color: #fff;
  --el-input-border-color: rgba(64, 158, 255, 0.25);
  --el-input-hover-border-color: #409eff;
  --el-input-focus-border-color: #409eff;
  --el-input-placeholder-color: rgba(255, 255, 255, 0.4);
}

.qrcode-input :deep(.el-input__wrapper) {
  background-color: var(--el-input-bg-color);
  box-shadow: 0 0 0 1px var(--el-input-border-color) inset;
  padding: 0 6px;
  min-height: 24px;
  height: 24px;
}

.qrcode-input :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px var(--el-input-hover-border-color) inset;
}

.qrcode-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--el-input-focus-border-color) inset;
}

.qrcode-input :deep(.el-input__inner) {
  color: var(--el-input-text-color);
  height: 24px;
  line-height: 24px;
  font-size: 11px;
}

.qrcode-input :deep(.el-input__inner::placeholder) {
  font-size: 11px;
  color: var(--el-input-placeholder-color);
}

.qrcode-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 8px;
}

.qrcode-actions .el-button {
  background: rgba(64, 158, 255, 0.14);
  border: 1px solid rgba(64, 158, 255, 0.25);
  color: #7eb8ff;
}

.qrcode-actions .el-button:hover {
  background: rgba(64, 158, 255, 0.28);
  border-color: rgba(64, 158, 255, 0.45);
  color: #fff;
}

/* PLC 变量写入测试分组样式 */
.plc-test-wrapper :deep(.el-collapse) {
  border: none;
  background: transparent;
}

.plc-test-wrapper :deep(.el-collapse-item__header) {
  background: rgba(64, 158, 255, 0.1);
  color: #7eb8ff;
  border: none;
  padding: 0 10px;
  height: 32px;
  line-height: 32px;
  border-radius: 4px;
  margin-bottom: 4px;
  font-size: 13px;
}

.plc-test-wrapper :deep(.el-collapse-item__header.is-active) {
  background: rgba(64, 158, 255, 0.18);
}

.plc-test-wrapper :deep(.el-collapse-item__wrap) {
  background: transparent;
  border: none;
}

.plc-test-wrapper :deep(.el-collapse-item__content) {
  padding: 8px 4px;
  color: #fff;
}

.compact-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px;
}

.compact-input-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.compact-label {
  width: 70px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  flex-shrink: 0;
  text-align: right;
}

.plc-test-wrapper :deep(.el-input) {
  --el-input-bg-color: rgba(255, 255, 255, 0.1);
  --el-input-text-color: #fff;
  --el-input-border-color: rgba(64, 158, 255, 0.25);
  --el-input-hover-border-color: #409eff;
  --el-input-focus-border-color: #409eff;
}

.plc-test-wrapper :deep(.el-input__wrapper) {
  background-color: var(--el-input-bg-color);
  box-shadow: 0 0 0 1px var(--el-input-border-color) inset;
  padding: 0 5px;
  min-height: 24px;
  height: 24px;
}

.plc-test-wrapper :deep(.el-input__inner) {
  height: 24px;
  line-height: 24px;
  color: var(--el-input-text-color);
}

.plc-test-wrapper :deep(.el-button--small) {
  padding: 4px 8px;
  min-width: 32px;
}

/* 添加队列移动相关样式 */
.queue-move-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.queue-select-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.queue-move-label {
  width: 60px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  text-align: right;
}

.queue-move-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin-top: 8px;
}

.upload-area-actions {
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  display: flex;
  justify-content: center;
}

.upload-area-actions .el-button {
  background: rgba(64, 158, 255, 0.14);
  border: 1px solid rgba(64, 158, 255, 0.25);
  color: #7eb8ff;
  width: 100%;
}

.upload-area-actions .el-button:hover:not(:disabled) {
  background: rgba(64, 158, 255, 0.28);
  border-color: rgba(64, 158, 255, 0.45);
  color: #fff;
}

.upload-area-actions .el-button:disabled {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.4);
  cursor: not-allowed;
}

.quantity-test-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.quantity-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quantity-title {
  font-size: 14px;
  color: #7eb8ff;
  font-weight: bold;
}

.quantity-controls {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.quantity-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(30, 42, 56, 0.8);
  border-radius: 4px;
  padding: 8px;
  border: 1px solid rgba(64, 158, 255, 0.1);
  margin-bottom: 5px;

  .quantity-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.8);
    min-width: 30px;
  }

  .quantity-value {
    font-size: 14px;
    color: #7eb8ff;
    font-weight: bold;
    min-width: 30px;
    text-align: center;
  }

  .quantity-buttons {
    display: flex;
    gap: 5px;

    .quantity-btn {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      background: rgba(64, 158, 255, 0.18);
      border: none;
      border-radius: 4px;
      color: #fff;
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        transform: scale(1.1);
      }

      &:active {
        transform: scale(0.95);
      }

      &.plus {
        background: rgba(64, 158, 255, 0.32);
        &:hover {
          background: rgba(64, 158, 255, 0.48);
        }
      }

      &.minus {
        background: rgba(245, 108, 108, 0.3);
        &:hover {
          background: rgba(245, 108, 108, 0.5);
        }
      }
    }
  }
}

/* 添加新的测试面板样式 */
.task-test-container {
  margin-top: 10px;

  .task-buttons {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
}

/* 托盘检索弹窗样式 */
.tray-search-form {
  .search-result {
    margin-top: 20px;
  }

  .no-result {
    margin-top: 20px;

    .no-result-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 30px 20px;
      background: rgba(30, 42, 56, 0.8);
      border-radius: 8px;
      border: 1px solid rgba(255, 193, 7, 0.3);

      .el-icon {
        font-size: 48px;
        color: #ffc107;
        margin-bottom: 15px;
      }

      p {
        color: rgba(255, 255, 255, 0.8);
        font-size: 14px;
        margin: 0;
        text-align: center;
      }
    }
  }
}

/* 队列信息标题操作按钮样式 */
.header-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.header-actions {
  display: flex;
  align-items: center;

  .arrow-icon {
    cursor: pointer;
    transition: all 0.3s ease;
    color: #7eb8ff;
    font-size: 16px;

    &:hover {
      color: #fff;
      transform: scale(1.1);
    }
  }
}

/* 流动箭头（scoped 根级；配色与页面 --mp-accent 主题一致） */
.conveyor-arrow-item {
  position: relative;
  display: inline-block;
  width: 45px;
  height: 34px;
}
.conveyor-arrow-item::before {
  content: '';
  display: inline-block;
  position: relative;
  width: 20px;
  height: 16px;
  background-color: #4385ff;
}
.conveyor-arrow-item::after {
  content: '';
  position: relative;
  top: 4px;
  right: 12px;
  display: inline-block;
  width: 0;
  height: 0;
  border-right: 24px solid #4385ff;
  border-bottom: 24px solid transparent;
  transform: rotate(45deg);
}

.flow-item {
  height: 34px;
  position: relative;
  overflow: hidden;
  white-space: nowrap;
  backface-visibility: hidden;
  .conveyor-arrow-item {
    position: relative;
    animation: carousel 1s linear infinite;
    will-change: transform;
  }
}

@keyframes carousel {
  0% {
    transform: translateX(-45px) translateZ(0);
  }
  100% {
    transform: translateX(0px) translateZ(0);
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.simulate-order-tip {
  margin: 0;
  line-height: 1.6;
  color: #606266;
}
</style>
