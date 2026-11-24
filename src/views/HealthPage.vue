<template>
  <section class="placeholder">
    <h2>健康管理</h2>
    <p>第二期：患者健康档案与脾胃体质自检。</p>
    <p class="muted">
      当前版本已预留入口，数据依赖「同一患者多次就诊」的时间轴，将与疗效回溯一起实现。
    </p>
  </section>
</template>

<style scoped>
.placeholder {
  flex: 1;
  padding: 48px;
  color: var(--text);
}
h2 {
  font-size: 16px;
  margin: 0 0 8px;
}
.muted {
  color: var(--muted);
  font-size: 13px;
  max-width: 520px;
  line-height: 1.7;
}
</style>
