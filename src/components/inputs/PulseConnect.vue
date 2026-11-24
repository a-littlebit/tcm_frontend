<template>
  <div class="pulse-detection">
    <div class="pulse-detection-container">
      <!-- 标题区域 -->
      <div class="header-section">
        <h2 class="main-title">脉象检测系统</h2>
        <el-divider direction="vertical" class="title-divider"></el-divider>
        <p class="subtitle">精准采集 · 智能分析 · 专业报告</p>
      </div>

      <!-- 状态卡片 -->
      <el-card class="status-card" shadow="hover">
        <div class="status-grid">
          <div class="status-item">
            <div class="status-label">服务状态</div>
            <div class="status-value">
              <el-badge :value="engine ? '已连接' : '未连接'" :type="engine ? 'success' : 'danger'"></el-badge>
            </div>
          </div>
          <div class="status-item">
            <div class="status-label">当前串口</div>
            <div class="status-value">{{ com || '未选择' }}</div>
          </div>
          <div class="status-item">
            <div class="status-label">检测手位</div>
            <div class="status-value">
              <el-tag :type="position === 'left' ? 'primary' : 'success'">{{ position === 'left' ? '左手' : '右手'
                }}</el-tag>
            </div>
          </div>
          <div class="status-item">
            <div class="status-label">检测状态</div>
            <div class="status-value">
              <el-tag :type="running ? 'warning' : hasSucceed ? 'success' : 'info'">
                {{ running ? '检测中' : hasSucceed ? '已完成' : '未开始' }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 控制面板 -->
      <el-card class="control-panel-card" shadow="hover">
        <div class="card-header">
          <i class="el-icon-setting"></i>
          <span class="card-title">设备控制</span>
        </div>

        <div class="control-section">
          <!-- 连接控制 -->
          <div class="connection-controls">
            <el-button v-if="!engine" @click="reconnect" type="primary" size="default" class="control-btn"
              :loading="connecting">
              <i class="el-icon-link"></i> 连接设备服务
            </el-button>
            <el-button v-else @click="refreshComList" type="default" size="default" class="control-btn">
              <i class="el-icon-refresh"></i> 刷新串口列表
            </el-button>

            <el-tooltip class="item" effect="dark" content="切换左右手检测" placement="bottom">
              <el-button @click="switchPosition" type="info" size="default" class="control-btn" :disabled="!engine">
                <i class="el-icon-exchange"></i> {{ position === 'left' ? '切换至右手' : '切换至左手' }}
              </el-button>
            </el-tooltip>
          </div>

          <!-- 串口选择 -->
          <div class="port-selection">
            <div class="port-loading-container" v-loading="isRefreshing" element-loading-text="正在扫描串口..."
              element-loading-spinner="el-icon-loading" element-loading-background="rgba(255, 255, 255, 0.8)">
              <el-scrollbar class="port-scrollbar">
                <div class="port-buttons">
                  <el-tooltip v-for="item in comList" :key="item" effect="dark" :content="`连接到 ${item}`"
                    placement="top">
                    <el-button @click="checkConnect(item)" :class="['port-btn', com === item ? 'active-port' : '']"
                      size="small" :disabled="!engine || running">
                      {{ item }}
                      <i v-if="com === item" class="el-icon-check"></i>
                    </el-button>
                  </el-tooltip>
                </div>
              </el-scrollbar>
              <p v-if="comList.length === 0 && engine && !isRefreshing" class="no-ports">未发现可用串口，请检查设备连接</p>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 检测控制区 -->
      <div class="detection-section">
        <el-card class="operation-card" shadow="hover">
          <div class="card-header">
            <i class="el-icon-data-analysis"></i>
            <span class="card-title">检测操作</span>
          </div>

          <div class="operation-controls">
            <el-button @click="start" type="success" size="large" class="operation-btn start-btn"
              :disabled="!engine || !com || running">
              <i class="el-icon-play"></i> 开始检测
            </el-button>
            <el-button @click="stop" type="danger" size="large" class="operation-btn stop-btn"
              :disabled="!engine || !running">
              <i class="el-icon-stop"></i> 停止检测
            </el-button>
            <el-button @click="analysis" type="primary" size="large" class="operation-btn analysis-btn"
              :disabled="!canGetReport">
              <i class="el-icon-search"></i> 分析结果
            </el-button>
          </div>

          <!-- 检测进度 -->
          <div v-if="running" class="progress-section">
            <div class="progress-label">检测进度</div>
            <el-progress :percentage="detectionProgress" status="success" class="detection-progress"></el-progress>
            <div class="progress-detail">
              <span>{{ detectionProgress.toFixed(2) }}%</span>
              <el-tag type="info" size="small">正在采集脉象数据...</el-tag>
            </div>
          </div>

          <!-- 检测状态动画 -->
          <div v-if="running" class="detection-animation">
            <div class="pulse-wave"></div>
            <div class="pulse-wave wave-2"></div>
            <div class="pulse-wave wave-3"></div>
          </div>
        </el-card>

        <!-- 结果预览 -->
        <!-- <el-card class="result-card" shadow="hover" v-if="hasSucceed">
          <div class="card-header">
            <i class="el-icon-document"></i>
            <span class="card-title">检测结果预览</span>
            <el-button @click="exportReport" type="text" class="export-btn">
              <i class="el-icon-download"></i> 导出报告
            </el-button>
          </div>

          <el-table :data="previewData" class="result-table" size="small">
            <el-table-column prop="indicator" label="指标" width="140"></el-table-column>
            <el-table-column prop="value" label="数值"></el-table-column>
            <el-table-column prop="status" label="状态">
              <template #default="scope">
                <el-tag :type="scope.row.status === '正常' ? 'success' : 'warning'">{{ scope.row.status }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card> -->
      </div>

      <p v-if="disabled" class="notice">
        初赛未接入仪器：可用「证据 → + 添加 → 脉象原子」手动录入；
        决赛前启动本地脉诊服务（ws://127.0.0.1:5885）即可直接使用本面板。
      </p>

      <!-- 提示对话框 -->
      <el-dialog v-model="showTips" title="操作指南" width="500px" :before-close="handleClose">
        <div class="guide-content">
          <h4>脉象检测步骤：</h4>
          <ol class="steps-list">
            <li>确保设备已连接并启动服务</li>
            <li>选择正确的串口并连接</li>
            <li>选择检测手位（左手/右手）</li>
            <li>点击"开始检测"按钮</li>
            <li>等待检测完成后点击"分析结果"</li>
          </ol>
          <el-divider></el-divider>
          <p class="note-text"><i class="el-icon-info"></i> 注意：检测过程中请保持手部稳定，避免移动影响检测精度。</p>
        </div>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="showTips = false">我知道了</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'
import { getEngine } from '@/lib/pulse/engine'

const emit = defineEmits(['report'])
const props = defineProps({ disabled: { type: Boolean, default: false } })

const MOCK_RESULT = false
const DETECT_SECONDS = 75

// 核心状态变量
const engine = ref(null)
const comList = ref([])
const com = ref('')
const position = ref('left')
const running = ref(false)
const hasSucceed = ref(false)
const connecting = ref(false)
const showTips = ref(false)
const detectionProgress = ref(0)
const previewData = ref([])
const uid = `web-${Date.now()}`

// 初始化
onMounted(() => {
  reconnect()
  // 3秒后显示操作指南
  setTimeout(() => {
    showTips.value = true
  }, 3000)
})

// 监控检测状态变化
watch(running, (newVal) => {
  if (newVal) {
    detectionProgress.value = 0
    // 模拟进度更新
    const interval = 500
    const progressInterval = setInterval(() => {
      if (detectionProgress.value < 100 && running.value) {
        detectionProgress.value += interval / (DETECT_SECONDS * 1000) * 100
        if (detectionProgress.value > 100) detectionProgress.value = 100
      } else {
        clearInterval(progressInterval)
      }
    }, interval)
  }
})

const isRefreshing = ref(false); // 添加局部加载状态变量

function refreshComList() {
  if (!engine.value) {
    ElMessage.error('请先连接设备服务');
    return;
  }

  isRefreshing.value = true; // 启动局部加载
  engine.value.pulse.device.getComPortList(true)
    .then((e) => {
      comList.value = e.data;
      if (comList.value.length === 0) {
        ElMessage.warning('未发现可用串口设备');
      }
    })
    .catch((error) => {
      ElMessage.error('获取串口列表失败: ' + error.message);
    })
    .finally(() => {
      isRefreshing.value = false; // 关闭局部加载
    });
}

// 连接服务
function reconnect() {
  if (engine.value) {
    ElMessage.warning('服务已连接')
    return
  }

  connecting.value = true
  try {
    engine.value = getEngine()
    if (engine.value) {
      ElMessage.success('设备服务连接成功')
      refreshComList()
    } else {
      ElMessage.error('设备服务连接失败，请检查设备')
    }
  } catch (error) {
    ElMessage.error('连接错误: ' + error.message)
  } finally {
    connecting.value = false
  }
}

// 连接串口
async function checkConnect(port) {
  if (!engine.value) {
    ElMessage.error('请先连接设备服务')
    return
  }

  if (running.value) {
    ElMessage.error('检测中无法切换串口')
    return
  }

  const loading = ElLoading.service({
    lock: false,
    text: '正在连接...',
    background: 'rgba(255, 255, 255, 0.7)'
  })

  try {
    await engine.value.pulse.device.checkComPort(port)
    await engine.value.pulse.device.connect(port)
    com.value = port
    ElMessage.success(`已成功连接至 ${port}`)
  } catch (error) {
    ElMessage.error('连接失败: ' + error.message)
  } finally {
    loading.close()
  }
}

// 切换手位
async function switchPosition() {
  if (!engine.value) {
    ElMessage.error('请先连接设备服务')
    return
  }

  if (running.value) {
    ElMessageBox.confirm(
      '检测正在进行中，切换手位将中断当前检测，是否继续？',
      '确认切换',
      {
        confirmButtonText: '继续',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(async () => {
      await stop()
      await doSwitchPosition()
    }).catch(() => {
      // 用户取消操作
    })
  } else {
    await doSwitchPosition()
  }
}

// 执行手位切换
async function doSwitchPosition() {
  try {
    position.value = position.value === 'left' ? 'right' : 'left'
    await engine.value.pulse.device.switchPosition(position.value)
    ElMessage.success(`已切换至${position.value === 'left' ? '左' : '右'}手检测`)
  } catch (error) {
    ElMessage.error('切换失败: ' + error.message)
  }
}

// 开始检测
async function start() {
  if (!engine.value) {
    ElMessage.error('请先连接设备服务')
    return
  }

  if (!com.value) {
    ElMessage.error('请先选择并连接串口')
    return
  }

  running.value = true
  hasSucceed.value = false
  detectionProgress.value = 0

  try {
    await engine.value.pulse.start({
      params: { uid },
      success: () => {
        hasSucceed.value = true
        running.value = false
        detectionProgress.value = 100
        ElMessage.success('检测完成')
        // 生成模拟预览数据
        generatePreviewData()
      },
      fail: (e) => {
        running.value = false
        ElMessage.error('检测失败: ' + e.message)
      },
      complete: () => {
        running.value = false
      }
    })
  } catch (error) {
    running.value = false
    ElMessage.error('启动失败: ' + error.message)
  }
}

// 停止检测
async function stop() {
  if (!engine.value) return

  try {
    await engine.value.pulse.stop()
    running.value = false
    ElMessage.info('检测已停止')
  } catch (error) {
    ElMessage.error('停止失败: ' + error.message)
  }
}

// 分析结果
const canGetReport = computed(() => {
  return MOCK_RESULT || (engine.value && !running.value && hasSucceed.value)
})

// 决赛现场无仪器时的自测样本（与仪器返回结构一致）
const MOCK_SAMPLE = {
  url: 'http://hybrid.reborn-tech.com//report.html#/print3?mid=mock',
  heartrate: 70,
  hand_type: '双手',
  summary: '弦',
  cun: '',
  guan: '',
  chi: '',
  hand_left: { summary: '弦', cun: '弦', guan: '平', chi: '软,细' },
  hand_right: { summary: '弦', cun: '弦', guan: '平', chi: '无' },
  summary_infos: '如按琴弦，端直而长，挺然有力',
  desc_detail: ['由压力大、生活节奏快等导致。'],
  qi: '气滞',
  qi_text: '气滞指人体正气运行不通畅。',
  blood: '血好',
  blood_text: '血好指血液量正好不多不少。',
  fluids: '津少',
  fluids_text: '津少是指人体正常的津减少。',
  humor: '液少',
  humor_text: '液少是指人体正常的液减少。',
  phlegm: '有寒，少有热、',
  phlegm_text: '寒邪是外邪之首。',
  new_food_propose: '吃白萝卜、佛手、百合、银耳、木耳、绿叶蔬菜。',
  new_sport_propose: '适度运动，如慢跑、散步，不要大汗淋漓。',
  other_propose: '避免熬夜、思虑过度。'
}

async function analysis() {
  if (!canGetReport.value) return

  const loading = ElLoading.service({
    lock: true,
    text: '正在获取报告...',
    background: 'rgba(255, 255, 255, 0.8)'
  })

  try {
    const res = MOCK_RESULT
      ? MOCK_SAMPLE
      : JSON.parse((await engine.value.pulse.device.getReport()).data.data)
    emit('report', res)
    ElMessage.success('报告已获取，脉象原子已写入会话')
  } catch (error) {
    ElMessage.error('分析失败: ' + error.message)
  } finally {
    loading.close()
  }
}

  // 生成预览数据
  function generatePreviewData() {
    // 生成模拟数据，实际项目中应从检测结果获取
    previewData.value = [
      { indicator: '脉率', value: `${65 + Math.floor(Math.random() * 15)} 次/分`, status: '正常' },
      { indicator: '脉压', value: `${80 + Math.floor(Math.random() * 20)} mmHg`, status: '正常' },
      { indicator: '脉幅', value: `${0.5 + Math.random() * 0.5.toFixed(2)} mV`, status: '正常' },
      { indicator: '脉象类型', value: ['浮', '滑', '数'][Math.floor(Math.random() * 3)], status: '正常' },
      { indicator: '节律', value: '规则', status: '正常' }
    ]
  }

  // 关闭提示对话框
  function handleClose(done) {
    done()
  }
</script>

<style scoped lang="scss">
.notice {
  margin: 0 0 16px;
  padding: 10px 12px;
  border: 1px solid #e6d9b8;
  background: #fdf7e6;
  border-radius: 8px;
  color: #7a5c12;
  font-size: 13px;
  line-height: 1.7;
}

/* 原有样式 */
// 基础样式变量
$primary-color: #409eff;
$success-color: #67c23a;
$warning-color: #e6a23c;
$danger-color: #f56c6c;
$info-color: #909399;
$light-bg: #f5f7fa;
$card-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
$transition-speed: 0.3s;

.pulse-detection {
  padding: 0 4px;
}

.pulse-detection-container {
  padding: 20px;
  background-color: #f7f9fc;
  background-image: radial-gradient(circle at top right, rgba(64, 158, 255, 0.05), transparent 40%),
    radial-gradient(circle at bottom left, rgba(103, 194, 58, 0.05), transparent 40%);
  border-radius: 12px;
  height: calc(100vh - 220px);
  box-shadow: 0 0 16px 4px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
}

// 基础样式变量
$primary-color: #409eff;
$success-color: #67c23a;
$warning-color: #e6a23c;
$danger-color: #f56c6c;
$info-color: #909399;
$light-bg: #f5f7fa;
$card-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
$transition-speed: 0.3s;

.pulse-detection {
  padding: 0 4px;
}

.pulse-detection-container {
  padding: 20px;
  background-color: #f7f9fc;
  background-image: radial-gradient(circle at top right, rgba(64, 158, 255, 0.05), transparent 40%),
    radial-gradient(circle at bottom left, rgba(103, 194, 58, 0.05), transparent 40%);
  border-radius: 12px;
  height: calc(100vh - 220px);
  box-shadow: 0 0 16px 4px rgba(0, 0, 0, 0.05);
  overflow-y: auto;
}

// 标题区域
.header-section {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);

  .main-title {
    font-size: 24px;
    font-weight: 600;
    color: #1d2129;
    margin-right: 16px;
    background: linear-gradient(90deg, #409eff, #67c23a);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .title-divider {
    height: 24px;
    margin: 0 16px;
  }

  .subtitle {
    color: #606266;
    font-size: 14px;
    letter-spacing: 0.5px;
  }
}

// 状态卡片
.status-card {
  margin-bottom: 24px;
  border-radius: 12px;
  box-shadow: $card-shadow;
  transition: all $transition-speed;

  &:hover {
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }

  .status-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    padding: 16px;
  }

  .status-item {
    padding: 12px;
    border-radius: 8px;
    background-color: $light-bg;
    transition: transform $transition-speed;

    &:hover {
      transform: translateY(-3px);
    }
  }

  .status-label {
    font-size: 14px;
    color: #606266;
    margin-bottom: 8px;
    display: flex;
    align-items: center;

    &::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background-color: $primary-color;
      margin-right: 8px;
    }
  }

  .status-value {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
  }
}

// 卡片通用样式
.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);

  i {
    color: $primary-color;
    font-size: 18px;
    margin-right: 8px;
  }

  .card-title {
    font-size: 16px;
    font-weight: 500;
    color: #1d2129;
  }

  .export-btn {
    margin-left: auto;
    color: $primary-color;
  }
}

// 控制面板卡片
.control-panel-card {
  margin-bottom: 24px;
  border-radius: 12px;
  box-shadow: $card-shadow;
  transition: all $transition-speed;

  &:hover {
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
}

// 控制区域
.control-section {
  padding: 0 16px 16px;
}

.connection-controls {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.control-btn {
  flex: 1;
  min-width: 140px;
  height: 44px;
  border-radius: 8px;
  transition: all $transition-speed;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}

// 串口选择
.port-selection {
  background-color: $light-bg;
  border-radius: 8px;
  padding: 16px;
}

.port-loading-container {
  position: relative;
  min-height: 120px; // 确保加载状态有足够显示空间
}

// 调整无端口提示文字样式
.no-ports {
  text-align: center;
  padding: 20px;
  color: $info-color;
  font-size: 14px;
  margin: 0;
}

.port-scrollbar {
  height: 120px;
}

.port-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.port-btn {
  min-width: 100px;
  border-radius: 6px;
  transition: all $transition-speed;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }

  &.active-port {
    background-color: $primary-color;
    color: white;
    border-color: $primary-color;
  }
}

.no-ports {
  text-align: center;
  padding: 20px;
  color: $info-color;
  font-size: 14px;
}

// 检测区域
.detection-section {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

// 操作卡片
.operation-card {
  border-radius: 12px;
  box-shadow: $card-shadow;
  transition: all $transition-speed;

  &:hover {
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
}

.operation-controls {
  margin-bottom: 20px;
  display: flex;
  gap: 16px;
  justify-content: center;
  margin: 20px 0;
  flex-wrap: wrap;
}

.operation-btn {
  min-width: 160px;
  height: 50px;
  border-radius: 50px;
  font-size: 16px;
  transition: all $transition-speed;
  padding: 0 24px;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 15px rgba(0, 0, 0, 0.15);
  }

  i {
    margin-right: 8px;
    font-size: 18px;
  }
}

.start-btn {
  background: linear-gradient(135deg, #67c23a, #52c41a);
  border: none;

  &:hover {
    background: linear-gradient(135deg, #5daf34, #4dbb1a);
  }
}

.stop-btn {
  background: linear-gradient(135deg, #f56c6c, #e74c3c);
  border: none;

  &:hover {
    background: linear-gradient(135deg, #e65656, #dc3d2e);
  }
}

.analysis-btn {
  background: linear-gradient(135deg, #409eff, #2979ff);
  border: none;

  &:hover {
    background: linear-gradient(135deg, #3a91e8, #1a68e0);
  }
}

// 进度条区域
.progress-section {
  margin: 20px 16px;
}

.progress-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.detection-progress {
  height: 8px;
  border-radius: 4px;
  margin-bottom: 8px;
}

.progress-detail {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

// 检测动画
.detection-animation {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 120px;
  margin: 10px 0;
}

.pulse-wave {
  width: 4px;
  height: 30px;
  background-color: $primary-color;
  border-radius: 2px;
  margin: 0 3px;
  animation: wave 1.5s ease-in-out infinite;
}

.wave-2 {
  height: 50px;
  animation-delay: 0.2s;
  background-color: $success-color;
}

.wave-3 {
  height: 40px;
  animation-delay: 0.4s;
  background-color: $warning-color;
}

@keyframes wave {

  0%,
  100% {
    transform: scaleY(0.5);
    opacity: 0.6;
  }

  50% {
    transform: scaleY(1);
    opacity: 1;
  }
}

// 结果卡片
.result-card {
  border-radius: 12px;
  box-shadow: $card-shadow;
  transition: all $transition-speed;

  &:hover {
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  }
}

.result-table {
  margin-top: 16px;
  border-radius: 8px;
  overflow: hidden;
}

// 指南内容
.guide-content {
  padding: 10px 0;
}

.steps-list {
  padding-left: 20px;
  margin-bottom: 16px;
}

.steps-list li {
  margin-bottom: 8px;
  line-height: 1.6;
}

.note-text {
  color: $info-color;
  font-size: 14px;
  line-height: 1.6;
}

// 响应式设计
@media (max-width: 768px) {
  .status-grid {
    grid-template-columns: 1fr 1fr;
  }

  .operation-controls {
    flex-direction: column;
  }

  .operation-btn {
    width: 100%;
  }

  .header-section {
    flex-direction: column;
    align-items: flex-start;
  }

  .title-divider {
    display: none;
  }

  .subtitle {
    margin-top: 8px;
  }
}

@media (max-width: 480px) {
  .status-grid {
    grid-template-columns: 1fr;
  }

  .control-btn {
    width: 100%;
  }
}
</style>