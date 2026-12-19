import { useRef, useState } from 'preact/hooks'
import { Calculator, Settings } from './engine/index.js'
import { HomeMenu, Screen, APPS } from './ui/HomeMenu.js'
import { CalcApp } from './ui/CalcApp.js'
import { TutorialApp } from './ui/Tutorial.js'
import {
  StatsApp, DistApp, EquationApp, InequalityApp, BaseNApp,
  MatrixApp, VectorApp, RatioApp, TableApp, SheetApp, SettingsApp,
} from './ui/apps.js'

const TITLES: Record<Screen, string> = {
  home: '主屏幕',
  calc: '计算',
  stats: '统计',
  dist: '分布',
  table: '函数表格',
  equation: '方程',
  ineq: '不等式',
  complex: '复数',
  base: '基数',
  matrix: '矩阵',
  vector: '向量',
  ratio: '比例',
  sheet: '数据表格',
  settings: '设置',
  tutorial: '使用教程',
}

export function App() {
  const [calc] = useState(() => new Calculator())
  const [settings, setSettings] = useState<Settings>({ ...calc.settings })
  const [screen, setScreen] = useState<Screen>('home')
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const toast = (msg: string) => {
    setToastMsg(msg)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToastMsg(null), 1900)
  }

  const applySettings = (s: Partial<Settings>) => {
    calc.setSettings(s)
    setSettings({ ...calc.settings })
  }

  const open = (s: Screen) => {
    if (s === 'complex') applySettings({ complex: true })
    else if (screen === 'complex') applySettings({ complex: false })
    setScreen(s)
  }

  const goHome = () => {
    if (screen === 'complex') applySettings({ complex: false })
    setScreen('home')
  }

  const shared = { calc, settings, applySettings, toast, onHome: goHome }

  const body = (() => {
    switch (screen) {
      case 'home':
        return <HomeMenu onOpen={open} />
      case 'calc':
        return <CalcApp {...shared} />
      case 'complex':
        return <CalcApp {...shared} complexMode />
      case 'stats':
        return <StatsApp {...shared} />
      case 'dist':
        return <DistApp {...shared} />
      case 'equation':
        return <EquationApp {...shared} />
      case 'ineq':
        return <InequalityApp {...shared} />
      case 'base':
        return <BaseNApp {...shared} />
      case 'matrix':
        return <MatrixApp {...shared} />
      case 'vector':
        return <VectorApp {...shared} />
      case 'ratio':
        return <RatioApp {...shared} />
      case 'table':
        return <TableApp {...shared} />
      case 'sheet':
        return <SheetApp {...shared} />
      case 'settings':
        return <SettingsApp {...shared} />
      case 'tutorial':
        return <TutorialApp onHome={goHome} />
      default:
        return <HomeMenu onOpen={open} />
    }
  })()

  const appMeta = APPS.find((a) => a.id === screen)

  return (
    <div class="app">
      <div class="device">
        <div class="topbar">
          <div class="brand">
            <b>科学计算器</b>
            <span>fx-999CN CW</span>
          </div>
          <div class="top-actions">
            {screen !== 'home' ? (
              <button class="icon-btn" onClick={goHome} title="返回主屏幕">← 主页</button>
            ) : null}
            {screen !== 'settings' ? (
              <button class="icon-btn" onClick={() => open('settings')} title="设置">⚙</button>
            ) : null}
          </div>
        </div>

        {screen === 'home' || screen === 'calc' || screen === 'complex' || screen === 'tutorial' ? null : (
          <div class="app-head">
            <h2>{appMeta?.name ?? TITLES[screen]}</h2>
            <span class="muted">{appMeta?.desc ?? ''}</span>
          </div>
        )}

        {body}

        {toastMsg ? <div class="toast">{toastMsg}</div> : null}
      </div>
    </div>
  )
}
