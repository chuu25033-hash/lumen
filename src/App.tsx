import { useCallback, useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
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
import { applyBgTheme, loadBgTheme, type BgTheme } from './lib/bgTheme';
import CalendarView from './components/CalendarView';
import ListView from './components/ListView';
import SettingsView from './components/SettingsView';
import DayPanel from './components/DayPanel';
import TaskDetail from './components/TaskDetail';
import NewTaskForm from './components/NewTaskForm';
import Drawer from './components/Drawer';
import Dock, { type View } from './components/Dock';

type DrawerState =
  | { kind: 'day'; date: string }
  | { kind: 'task'; id: string }
  | { kind: 'new'; date: string }
  | null;

const todayKey = () => format(new Date(), 'yyyy-MM-dd');

export default function App() {
  const [tasks, setTasks] = useState<ParentTask[]>(loadTasks);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [bgTheme, setBgTheme] = useState<BgTheme>(loadBgTheme);
  const [view, setView] = useState<View>('calendar');
  const [month, setMonth] = useState(() => new Date());
  const [drawer, setDrawer] = useState<DrawerState>(null);

  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => applyBgTheme(bgTheme), [bgTheme]);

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
      if (confirm(`${data.length} 件の予定を読み込みます。現在のデータは置き換えられます。`)) {
        setTasks(data);
        setDrawer(null);
      }
    } catch {
      alert('読み込めませんでした。Lumen で書き出した JSON を選んでください。');
    }
  };

  const openTask = drawer?.kind === 'task' ? tasks.find((t) => t.id === drawer.id) : undefined;

  return (
    <div className="mx-auto min-h-full max-w-5xl px-5 pb-20 pt-8 md:px-10">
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
          onOpen={(t) => setDrawer({ kind: 'task', id: t.id })}
          onAdd={() => setDrawer({ kind: 'new', date: todayKey() })}
        />
      )}
      {view === 'settings' && (
        <SettingsView
          settings={settings}
          onSettingsChange={setSettings}
          bgTheme={bgTheme}
          onBgThemeChange={setBgTheme}
          onExport={() => exportJson(tasks)}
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
          {drawer.kind === 'new' && (
            <>
              <h2 className="mb-8 text-2xl font-light text-ink">新しい予定</h2>
              <NewTaskForm defaultDate={drawer.date} showDate onCreate={create} onCancel={closeDrawer} />
            </>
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
