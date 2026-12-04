export type SampleTask = {
  id: string;
  teamId: string;
  title: string;
  status: "todo" | "in_progress" | "done";
};

const SAMPLE_TASKS: readonly SampleTask[] = [
  { id: "task-1", teamId: "team-a", title: "Preparar tablero", status: "todo" },
  { id: "task-2", teamId: "team-a", title: "Revisar pendientes", status: "in_progress" },
  { id: "task-3", teamId: "team-a", title: "Cerrar iteración", status: "done" },
  { id: "task-4", teamId: "team-b", title: "Definir prioridades", status: "todo" },
  { id: "task-5", teamId: "team-b", title: "Actualizar backlog", status: "in_progress" },
];

export function listSampleTasks(teamId: string | null): SampleTask[] {
  return SAMPLE_TASKS.filter((task) => task.teamId === teamId);
}
