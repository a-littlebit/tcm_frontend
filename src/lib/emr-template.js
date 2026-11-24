export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"]/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]
  ))
}

export function formatTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} `
    + `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function buildBindObject(emr, patient, doctor) {
  const doc = emr || {}
  const who = patient || {}
  return {
    pat_name: who.name || '',
    pat_sex: who.gender || '',
    pat_age: who.age == null ? '' : String(who.age),
    visit_time: formatTime(doc.generated_at),
    firstcall: (who.visit_count || 1) > 1 ? '2' : '1',
    pat_phone: who.phone || '',
    pat_address: '',
    pat_appeal: doc.chief_complaint || '',
    pat_now_history: doc.present_illness || '',
    pat_past_history: who.past_history || '',
    pat_allergy_history: who.allergy || '',
    diagnosis: doc.diagnosis || '',
    principle: doc.treatment_principle || '',
    presc: doc.prescription || '',
    advice: doc.advice || '',
    doctor_name: (doctor && (doctor.display_name || doctor.username)) || ''
  }
}

export function renderBindHtml(templateHtml, bind) {
  if (!templateHtml) return ''
  const doc = document.implementation.createHTMLDocument('emr')
  doc.open()
  doc.write(templateHtml)
  doc.close()

  for (const [key, value] of Object.entries(bind)) {
    const node = doc.getElementById(key)
    if (node) node.textContent = value == null ? '' : value
  }

  doc.querySelectorAll('input[name="firstcall"]').forEach((radio) => {
    radio.removeAttribute('checked')
  })
  const target = doc.querySelector(`input[name="firstcall"][value="${bind.firstcall}"]`)
  if (target) target.setAttribute('checked', 'true')

  return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML
}

export function emrMarkdown(emr, patient, doctor) {
  const bind = buildBindObject(emr, patient, doctor)
  return [
    '# 电子病历',
    '',
    `- 姓名：${bind.pat_name}　性别：${bind.pat_sex}　年龄：${bind.pat_age}`,
    `- 就诊时间：${bind.visit_time}　${bind.firstcall === '2' ? '复诊' : '初诊'}`,
    `- 主诉：${bind.pat_appeal}`,
    `- 现病史：${bind.pat_now_history}`,
    `- 既往史：${bind.pat_past_history}`,
    `- 过敏史：${bind.pat_allergy_history}`,
    `- 诊断：${bind.diagnosis}`,
    `- 治法：${bind.principle}`,
    `- 处方：${bind.presc}`,
    `- 医嘱：${bind.advice}`,
    `- 医生：${bind.doctor_name}`,
    ''
  ].join('\n')
}

export function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
