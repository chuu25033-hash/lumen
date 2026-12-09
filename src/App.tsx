import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ParentTask } from './types';
import {
  exportJson,
  importJson,
  loadSettings,
  loadTasks,
  saveSettings,
  saveTasks,
  type Settings,
} from './lib/storage';
import { isComplete } from './lib/progress';
import { getTemplates, setTemplates } from './lib/templates';
import { applyBgTheme, loadBgTheme, type BgTheme } from './lib/bgTheme';
import CalendarView from './components/CalendarView';
import ListView from './components/ListView';
import SettingsView from './components/SettingsView';
import DayPanel from './components/DayPanel';
import TaskDetail from './components/TaskDetail';
import Drawer from './components/Drawer';
import { useDialog } from './components/Dialog';
import Dock, { type View } from './components/Dock';

type DrawerState =
  | { kind: 'day'; date: string }
  | { kind: 'task'; id: string }
  | null;

export default function App() {
  const [tasks, setTasks] = useState<ParentTask[]>(loadTasks);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [bgTheme, setBgTheme] = useState<BgTheme>(loadBgTheme);
  const [view, setView] = useState<View>('calendar');
  const [month, setMonth] = useState(() => new Date());
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const ask = useDialog();

  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => applyBgTheme(bgTheme), [bgTheme]);
  // スマホのカレンダー画面ではページをスクロールさせない（index.css の .calendar-lock）
  useEffect(() => {
    document.documentElement.classList.toggle('calendar-lock', view === 'calendar');
  }, [view]);

  const visible = useMemo(
    () => (settings.showCompleted ? tasks : tasks.filter((t) => !isComplete(t))),
    [tasks, settings.showCompleted],
  );

  const byDate = useMemo(() => {
    const m = new Map<string, ParentTask[]>();
    for (const t of visible) {
      const list = m.get(t.date) ?? [];
      list.push(t);
      m.set(t.date, list);
    }
    return m;
  }, [visible]);

  const closeDrawer = useCallback(() => setDrawer(null), []);

  const create = (created: ParentTask[]) => {
    setTasks((ts) => [...ts, ...created]);
    setDrawer({ kind: 'task', id: created[0].id });
  };

  const updateTask = (next: ParentTask) => setTasks((ts) => ts.map((t) => (t.id === next.id ? next : t)));

  const deleteTasks = (ids: string[]) => {
    setTasks((ts) => ts.filter((t) => !ids.includes(t.id)));
    setDrawer(null);
  };

  const onImport = async (file: File) => {
    try {
      const data = await importJson(file);
      const ok = await ask({
        title: data.templates
          ? `${data.tasks.length} 件の予定と ${data.templates.length} 件のテンプレートを読み込みますか？`
          : `${data.tasks.length} 件の予定を読み込みますか？`,
        message: data.templates
          ? '現在の予定とテンプレートはすべて置き換えられます。'
          : '現在の予定はすべて置き換えられます（テンプレートはそのまま残ります）。',
        actions: [{ label: '読み込む', value: 'ok', danger: true }],
      });
      if (ok) {
        setTasks(data.tasks);
        if (data.templates) setTemplates(data.templates);
        setDrawer(null);
      }
    } catch {
      await ask({
        title: '読み込めませんでした',
        message: 'Lumen で書き出した JSON ファイルを選んでください。',
      });
    }
  };

  const openTask = drawer?.kind === 'task' ? tasks.find((t) => t.id === drawer.id) : undefined;

  return (
    <div
      className={`mx-auto min-h-full max-w-5xl px-4 pb-[max(5rem,env(safe-area-inset-bottom))] pt-4 sm:px-5 sm:pt-8 md:px-10 ${
        view === 'calendar'
          ? 'max-sm:flex max-sm:h-dvh max-sm:flex-col max-sm:overflow-hidden max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]'
          : ''
      }`}
    >
      <Dock view={view} onChange={setView} />
      {view === 'calendar' && (
        <CalendarView
          month={month}
          onMonthChange={setMonth}
          byDate={byDate}
          onSelectDate={(date) => setDrawer({ kind: 'day', date })}
          onOpenTask={(t) => setDrawer({ kind: 'task', id: t.id })}
        />
      )}
      {view === 'list' && (
        <ListView
          tasks={visible}
          allTasks={tasks}
          onCreate={(created) => setTasks((ts) => [...ts, ...created])}
          onChange={updateTask}
          onDelete={deleteTasks}
        />
      )}
      {view === 'settings' && (
        <SettingsView
          settings={settings}
          onSettingsChange={setSettings}
          bgTheme={bgTheme}
          onBgThemeChange={setBgTheme}
          onExport={() => exportJson(tasks, getTemplates())}
          onImport={onImport}
        />
      )}

      {drawer && (
        <Drawer onClose={closeDrawer}>
          {drawer.kind === 'day' && (
            <DayPanel
              key={drawer.date}
              date={drawer.date}
              tasks={byDate.get(drawer.date) ?? []}
              onCreate={create}
              onOpen={(t) => setDrawer({ kind: 'task', id: t.id })}
            />
          )}
          {openTask && (
            <TaskDetail
              key={openTask.id}
              task={openTask}
              seriesCount={openTask.seriesId ? tasks.filter((t) => t.seriesId === openTask.seriesId).length : 0}
              onBack={() => setDrawer({ kind: 'day', date: openTask.date })}
              onChange={updateTask}
              onDelete={(scope) =>
                deleteTasks(
                  scope === 'series' && openTask.seriesId
                    ? tasks.filter((t) => t.seriesId === openTask.seriesId).map((t) => t.id)
                    : [openTask.id],
                )
              }
            />
          )}
        </Drawer>
      )}
    </div>
  );
}
