<template>
  <section class="placeholder">
    <h2>疗效回溯</h2>
    <p>第二期：44 题 PRO 量表 + 脉象历史 + 舌象对比 + 调方建议。</p>
    <p class="muted">
      量表与对比组件已从旧项目迁出待用；需要先有患者的多次就诊记录才能串成时间轴。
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
