import { initStationCover } from './station-cover.js?v=20261212'

const stage = document.querySelector('.hero-stage')
const viewport = stage.querySelector('.scene-viewport')
const canvas = document.querySelector('#twin-canvas')
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const modes = {
  network: ['信号如何在网络中传递？', '沿着亮点，从输入层追踪信号经过不同节点到达输出层的过程。', '探索 AI 项目', '#systems', 'NEURAL NETWORK'],
  brain: ['智能的轮廓。', '双半球、皮层褶皱与局部连接，以数字雕塑呈现智能的联想与协同。', '探索知识与关联 ↗', 'https://github.com/yuhangwu97/MailGraphAgent', 'DIGITAL BRAIN'],
  agents: ['一个任务，多种能力。', '规划、检索、知识、执行与评估围绕共享任务协作，形成可追踪的反馈回路。', '探索 LoopForge ↗', 'https://github.com/yuhangwu97/loopforge', 'AGENT COLLECTIVE'],
}
let selected = 'network'
let atlas
let booting = false
let covered = false
const buttons = [...document.querySelectorAll('[data-view]')]
buttons.forEach(button => button.addEventListener('click', () => {
  selected = button.dataset.view
  stage.dataset.mode = selected
  buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)))
  const [title, description, label, href, name] = modes[selected]
  document.querySelector('#scene-title').textContent = title
  document.querySelector('#scene-description').textContent = description
  document.querySelector('#scene-view-name').textContent = name
  const link = document.querySelector('#scene-link')
  link.textContent = label
  link.href = href
  atlas?.select(selected)
}))
function onReady(ready) {
  stage.classList.toggle('scene-ready', ready)
  viewport.tabIndex = ready ? 0 : -1
  document.querySelector('.scene-interaction-hint').textContent = ready
    ? '拖动探索空间 · 方向键旋转 · Home 复位' : '静态示意 · 3D 场景暂不可用'
}
async function boot() {
  if (booting || atlas) return
  booting = true
  try {
    const [THREE, { createAIAtlas }] = await Promise.all([
      import('./vendor/three.module.min.js'),
      import('./ai-scene.js?v=20260927-1'),
    ])
    atlas = createAIAtlas(THREE, { canvas, viewport, motion, onReady })
    atlas.select(selected)
    atlas.setPaused(covered)
  } catch (error) {
    onReady(false)
    console.warn('AI atlas is using its static illustration.', error)
  } finally { booting = false }
}
window.addEventListener('pagehide', event => { if (!event.persisted) atlas?.dispose() })
let requested = false
const cover = initStationCover({ onChange(open) {
  covered = open
  atlas?.setPaused(open)
  if (!open && requested) boot()
} })
const loadAtlas = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  requested = true
  loadAtlas.disconnect()
  if (!cover.isOpen()) boot()
}, { rootMargin: '280px' })
loadAtlas.observe(stage)

const clock = document.querySelector('#clock')
const formatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
function showTime() {
  clock.textContent = formatter.format(new Date())
}
showTime()
setInterval(showTime, 10000)
