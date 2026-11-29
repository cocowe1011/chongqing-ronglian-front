<template>
  <el-dialog
    title="订单查询"
    v-model="dialogVisible"
    width="92%"
    :close-on-click-modal="false"
    append-to-body
    class="order-query-dialog"
  >
    <div class="query-form">
      <div class="query-item">
        <label>订单号：</label>
        <el-input
          v-model="queryForm.orderId"
          placeholder="订单号"
          style="width: 200px"
          clearable
        ></el-input>
      </div>
      <div class="query-item">
        <label>作业号：</label>
        <el-input
          v-model="queryForm.batchTaskNo"
          placeholder="M02作业号"
          style="width: 200px"
          clearable
        ></el-input>
      </div>
      <div class="query-item">
        <label>产线：</label>
        <el-input
          v-model="queryForm.lineCode"
          placeholder="产线编码"
          style="width: 150px"
          clearable
        ></el-input>
      </div>
      <div class="query-item">
        <label>物料：</label>
        <el-input
          v-model="queryForm.itemCode"
          placeholder="物料编码"
          style="width: 150px"
          clearable
        ></el-input>
      </div>
      <div class="query-item">
        <label>数据：</label>
        <el-select
          v-model="queryForm.simulationFlag"
          placeholder="全部"
          clearable
          style="width: 120px"
        >
          <el-option label="正式" :value="0"></el-option>
          <el-option label="模拟" :value="1"></el-option>
        </el-select>
      </div>
      <div class="query-item">
        <label>状态：</label>
        <el-select
          v-model="queryForm.orderStatus"
          placeholder="全部"
          clearable
          style="width: 140px"
        >
          <el-option label="未开始" :value="0"></el-option>
          <el-option label="执行中" :value="1"></el-option>
          <el-option label="已完成" :value="2"></el-option>
        </el-select>
      </div>
      <div class="query-item query-actions">
        <el-button type="primary" @click="handleSearch" :loading="loading">
          <el-icon><Search /></el-icon>查询
        </el-button>
        <el-button @click="handleReset">
          <el-icon><RefreshLeft /></el-icon>重置
        </el-button>
        <el-button
          type="success"
          @click="handleExportExcel"
          :loading="exportLoading"
          :disabled="pagination.total === 0"
        >
          <el-icon><Download /></el-icon>导出Excel
        </el-button>
      </div>
    </div>

    <el-table
      :data="tableData"
      border
      stripe
      v-loading="loading"
      element-loading-text="正在查询..."
      style="width: 100%"
      max-height="460px"
    >
      <el-table-column type="expand">
        <template #default="props">
          <el-table
            :data="props.row.goodsList || []"
            border
            size="small"
            style="width: 100%"
          >
            <el-table-column label="来源" width="100">
              <template #default="scope">
                {{ sourceTypeLabel(scope.row.sourceType) }}
              </template>
            </el-table-column>
            <el-table-column
              prop="boxCode"
              label="箱码"
              min-width="150"
              show-overflow-tooltip
            />
            <el-table-column
              prop="palletCode"
              label="托盘码"
              min-width="130"
              show-overflow-tooltip
            />
            <el-table-column prop="station" label="工位" width="70" />
            <el-table-column prop="specCode" label="品种" width="70" />
            <el-table-column
              prop="productName"
              label="名称"
              min-width="160"
              show-overflow-tooltip
            />
            <el-table-column
              prop="specSize"
              label="规格"
              min-width="140"
              show-overflow-tooltip
            />
            <el-table-column prop="weight" label="重量" width="90" />
            <el-table-column prop="usageType" label="利用方式" width="110" />
            <el-table-column prop="layerCount" label="层数" width="70" />
            <el-table-column
              prop="remark"
              label="备注"
              min-width="100"
              show-overflow-tooltip
            />
            <el-table-column
              prop="itemCode"
              label="物料编码"
              min-width="130"
              show-overflow-tooltip
            />
            <el-table-column
              prop="batchNo"
              label="箱级批次"
              min-width="140"
              show-overflow-tooltip
            />
            <el-table-column
              prop="productionDate"
              label="生产日期"
              width="110"
              show-overflow-tooltip
            />
            <el-table-column
              prop="qualityStatus"
              label="质量状态"
              min-width="120"
              show-overflow-tooltip
            />
            <el-table-column label="数量" width="100">
              <template #default="scope">
                {{ scope.row.quantity || '--' }} {{ scope.row.unitCode || '' }}
              </template>
            </el-table-column>
            <el-table-column label="半托" width="70">
              <template #default="scope">
                {{ scope.row.halfPallet === 1 ? '是' : '否' }}
              </template>
            </el-table-column>
            <el-table-column label="贴码" min-width="140" show-overflow-tooltip>
              <template #default="scope">
                {{ scope.row.boxCode || scope.row.labelCode || '--' }}
              </template>
            </el-table-column>
            <el-table-column label="上货状态" width="90">
              <template #default="scope">
                {{ scope.row.loadStatus === 1 ? '已上货' : '未上货' }}
              </template>
            </el-table-column>
            <el-table-column
              prop="loadTime"
              label="上货时间"
              width="170"
              show-overflow-tooltip
            />
          </el-table>
        </template>
      </el-table-column>
      <el-table-column
        prop="orderId"
        label="订单号"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="batchTaskNo"
        label="M02作业号"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="lineCode"
        label="产线"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column
        prop="itemCode"
        label="物料编码"
        min-width="130"
        show-overflow-tooltip
      />
      <el-table-column
        prop="productionDate"
        label="生产日期"
        width="110"
        show-overflow-tooltip
      />
      <el-table-column
        prop="qualityStatus"
        label="质量状态"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column label="数据" width="80" align="center">
        <template #default="scope">
          {{ scope.row.simulationFlag === 1 ? '模拟' : '正式' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="productName"
        label="货物名称"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="batchNo"
        label="批次号"
        min-width="160"
        show-overflow-tooltip
      />
      <el-table-column label="状态" width="100" align="center">
        <template #default="scope">
          {{ getOrderStatusText(scope.row.orderStatus) }}
        </template>
      </el-table-column>
      <el-table-column label="A工位" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          {{ formatSpec(scope.row.stationASpec) }}
        </template>
      </el-table-column>
      <el-table-column label="B工位" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          {{ formatSpec(scope.row.stationBSpec) }}
        </template>
      </el-table-column>
      <el-table-column label="半托" width="80" align="center">
        <template #default="scope">
          {{ formatHalfPallet(scope.row.halfPalletCode) }}
        </template>
      </el-table-column>
      <el-table-column
        prop="createTime"
        label="创建时间"
        width="170"
        show-overflow-tooltip
      />
      <el-table-column
        prop="finishTime"
        label="完成时间"
        width="170"
        show-overflow-tooltip
      />
    </el-table>

    <div class="pagination-bar">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.pageNum"
        :page-sizes="[10, 20, 50]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="pagination.total"
      />
    </div>
  </el-dialog>
</template>

<script>
import * as XLSX from 'xlsx';
import fs from 'fs';
import HttpUtil from '@/utils/HttpUtil';
import { mesProductLabel, halfPalletLabel } from '@/utils/mesProductCatalog';

const remote = require('electron').remote;

const emptyQueryForm = () => ({
  orderId: '',
  batchTaskNo: '',
  lineCode: '',
  itemCode: '',
  simulationFlag: null,
  orderStatus: null
});

export default {
  name: 'OrderQueryDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:visible'],
  data() {
    return {
      loading: false,
      exportLoading: false,
      queryForm: emptyQueryForm(),
      tableData: [],
      pagination: {
        pageNum: 1,
        pageSize: 20,
        total: 0
      }
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit('update:visible', val);
      }
    }
  },
  watch: {
    visible(newVal) {
      if (newVal) {
        this.handleSearch();
      }
    }
  },
  methods: {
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
    buildSearchParams(extra) {
      const params = {
        pageNum: this.pagination.pageNum,
        pageSize: this.pagination.pageSize,
        ...extra
      };
      const orderId = (this.queryForm.orderId || '').trim();
      if (orderId) params.orderId = orderId;
      const batchTaskNo = (this.queryForm.batchTaskNo || '').trim();
      if (batchTaskNo) params.batchTaskNo = batchTaskNo;
      const lineCode = (this.queryForm.lineCode || '').trim();
      if (lineCode) params.lineCode = lineCode;
      const itemCode = (this.queryForm.itemCode || '').trim();
      if (itemCode) params.itemCode = itemCode;
      if (
        this.queryForm.simulationFlag !== null &&
        this.queryForm.simulationFlag !== ''
      ) {
        params.simulationFlag = this.queryForm.simulationFlag;
      }
      if (
        this.queryForm.orderStatus !== null &&
        this.queryForm.orderStatus !== ''
      ) {
        params.orderStatus = this.queryForm.orderStatus;
      }
      return params;
    },
    async handleSearch() {
      this.loading = true;
      try {
        const res = await HttpUtil.post(
          '/mes_order/queryHistoryOrderList',
          this.buildSearchParams()
        );
        const page = res && res.data;
        if (res && res.code === '200' && page) {
          this.tableData = page.list || [];
          this.pagination.total = page.total != null ? page.total : 0;
        } else {
          this.tableData = [];
          this.pagination.total = 0;
          this.$message.error((res && res.message) || '查询订单失败');
        }
      } catch (error) {
        console.error('查询订单失败:', error);
        this.$message.error('查询订单失败，请重试');
        this.tableData = [];
        this.pagination.total = 0;
      } finally {
        this.loading = false;
      }
    },
    handleReset() {
      this.queryForm = emptyQueryForm();
      this.pagination.pageNum = 1;
      this.handleSearch();
    },
    handleSizeChange(val) {
      this.pagination.pageSize = val;
      this.pagination.pageNum = 1;
      this.handleSearch();
    },
    handleCurrentChange(val) {
      this.pagination.pageNum = val;
      this.handleSearch();
    },
    mapRowToExport(row) {
      return {
        订单号: row.orderId || '',
        M02作业号: row.batchTaskNo || '',
        产线: row.lineCode || '',
        物料编码: row.itemCode || '',
        货物名称: row.productName || '',
        批次号: row.batchNo || '',
        生产日期: row.productionDate || '',
        生产批号: row.productionLotNo || '',
        质量状态: row.qualityStatus || '',
        每箱数量: row.quantityPerBox || '',
        单位: row.unitCode || '',
        数据: row.simulationFlag === 1 ? '模拟' : '正式',
        状态: this.getOrderStatusText(row.orderStatus),
        A工位: this.formatSpec(row.stationASpec),
        B工位: this.formatSpec(row.stationBSpec),
        半托: this.formatHalfPallet(row.halfPalletCode),
        创建时间: row.createTime || '',
        完成时间: row.finishTime || ''
      };
    },
    async handleExportExcel() {
      if (this.pagination.total === 0) {
        this.$message.warning('暂无数据可导出');
        return;
      }
      this.exportLoading = true;
      try {
        const res = await HttpUtil.post(
          '/mes_order/queryHistoryOrderList',
          this.buildSearchParams({
            pageNum: 1,
            pageSize: this.pagination.total
          })
        );
        const list = (res && res.data && res.data.list) || [];
        if (!list.length) {
          this.$message.warning('暂无数据可导出');
          return;
        }
        const ws = XLSX.utils.json_to_sheet(
          list.map((row) => this.mapRowToExport(row))
        );
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, '订单查询');
        const goodsRows = [];
        list.forEach((order) => {
          (order.goodsList || []).forEach((goods) => {
            goodsRows.push({
              订单号: order.orderId || '',
              M02作业号: order.batchTaskNo || '',
              箱码: String(goods.boxCode || goods.labelCode || ''),
              托盘码: goods.palletCode || '',
              来源: this.sourceTypeLabel(goods.sourceType),
              工位: goods.station || '',
              品种: this.formatSpec(goods.specCode),
              物料编码: goods.itemCode || '',
              货物名称: goods.productName || '',
              箱级批次: goods.batchNo || '',
              生产日期: goods.productionDate || '',
              生产批号: goods.productionLotNo || '',
              质量状态: goods.qualityStatus || '',
              数量: goods.quantity || '',
              单位: goods.unitCode || '',
              规格: goods.specSize || '',
              重量: goods.weight || '',
              利用方式: goods.usageType || '',
              层数: goods.layerCount || '',
              半托: goods.halfPallet === 1 ? '是' : '否',
              上货状态: goods.loadStatus === 1 ? '已上货' : '未上货',
              上货时间: goods.loadTime || ''
            });
          });
        });
        if (goodsRows.length > 0) {
          XLSX.utils.book_append_sheet(
            wb,
            XLSX.utils.json_to_sheet(goodsRows),
            '箱明细'
          );
        }
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const timestamp = `${now.getFullYear()}-${pad(
          now.getMonth() + 1
        )}-${pad(now.getDate())}_${pad(now.getHours())}${pad(
          now.getMinutes()
        )}${pad(now.getSeconds())}`;
        const { canceled, filePath } = await remote.dialog.showSaveDialog({
          title: '导出Excel',
          defaultPath: `订单查询_${timestamp}.xlsx`,
          filters: [{ name: 'Excel文件', extensions: ['xlsx'] }]
        });
        if (canceled || !filePath) return;
        const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });
        fs.writeFileSync(filePath, buffer);
        this.$message.success('导出成功');
      } catch (error) {
        console.error('导出Excel失败:', error);
        this.$message.error('导出失败，请重试');
      } finally {
        this.exportLoading = false;
      }
    }
  }
};
</script>

<style lang="less" scoped>
.query-form {
  padding: 10px 0;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.query-item {
  display: flex;
  align-items: center;
  gap: 8px;

  label {
    font-size: 14px;
    color: #606266;
    white-space: nowrap;
  }
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
</style>
