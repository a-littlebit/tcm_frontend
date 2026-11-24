<template>
  <div class="canvas">
    <div v-if="!nodes.length" class="empty">
      <p>暂无子图数据</p>
    </div>
    <div v-show="nodes.length" ref="container" class="network" />
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Network } from 'vis-network'
import { DataSet } from 'vis-data'
import 'vis-network/styles/vis-network.min.css'

const props = defineProps({
  nodes: { type: Array, default: () => [] },
  edges: { type: Array, default: () => [] }
})
const emit = defineEmits(['select'])

const container = ref(null)
let network = null

async function render() {
  await nextTick()
  if (!container.value || !props.nodes.length) return

  const options = {
    nodes: {
      shape: 'dot',
      size: 16,
      borderWidth: 2,
      font: { size: 12, color: '#2c2c2a' }
    },
    edges: {
      width: 1,
      color: { color: '#cfc8ba' },
      arrows: { to: { enabled: true, scaleFactor: 0.5 } },
      smooth: { type: 'continuous' }
    },
    physics: {
      stabilization: { iterations: 200 },
      barnesHut: { springLength: 140 }
    },
    interaction: { hover: true, dragNodes: true, tooltipDelay: 200 }
  }

  if (network) network.destroy()
  network = new Network(
    container.value,
    { nodes: new DataSet(props.nodes), edges: new DataSet(props.edges) },
    options
  )
  network.on('click', (event) => {
    const id = event.nodes && event.nodes[0]
    if (!id) return
    emit('select', props.nodes.find((node) => node.id === id) || null)
  })
}

watch(() => [props.nodes, props.edges], render, { deep: true, immediate: true })
onBeforeUnmount(() => {
  if (network) network.destroy()
})
</script>

<style scoped>
.canvas {
  height: 100%;
  position: relative;
}

.network {
  width: 100%;
  height: 100%;
}

.empty {
  display: grid;
  place-items: center;
  height: 100%;
  color: var(--muted);
  font-size: 13px;
}
</style>
