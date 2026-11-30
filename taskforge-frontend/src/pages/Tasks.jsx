import { useEffect, useState } from 'react';
import {
  FiColumns,
  FiEdit2,
  FiList,
  FiPlus,
  FiTrash2,
  FiX,
} from 'react-icons/fi';
import { getApiErrorMessage } from '../services/api';
import {
  getOrganizationMembers,
  getOrganizations,
} from '../services/organizationService';
import { getProjects } from '../services/projectService';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';

const STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const ALLOWED_NEXT_STATUSES = {
  TODO: ['TODO', 'IN_PROGRESS'],
  IN_PROGRESS: ['IN_PROGRESS', 'TODO', 'IN_REVIEW'],
  IN_REVIEW: ['IN_REVIEW', 'IN_PROGRESS', 'DONE'],
  DONE: ['DONE'],
};

const STATUS_BADGE = {
  TODO: 'bg-secondary',
  IN_PROGRESS: 'bg-primary',
  IN_REVIEW: 'bg-warning text-dark',
  DONE: 'bg-success',
};

const PRIORITY_BADGE = {
  LOW: 'bg-dark text-light border border-secondary',
  MEDIUM: 'bg-info text-dark',
  HIGH: 'bg-warning text-dark',
  URGENT: 'bg-danger',
};

export default function Tasks() {
  const [viewMode, setViewMode] = useState('kanban');
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);

  const [tasks, setTasks] = useState([]);
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize] = useState(20);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [filterProjectId, setFilterProjectId] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterAssigneeId, setFilterAssigneeId] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [direction, setDirection] = useState('desc');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('TODO');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('TODO');
  const [editPriority, setEditPriority] = useState('MEDIUM');
  const [editDueDate, setEditDueDate] = useState('');
  const [editAssigneeId, setEditAssigneeId] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const projectNameMap = Object.fromEntries(
    projects.map((p) => [String(p.id), p.name])
  );

  useEffect(() => {
    let active = true;

    async function fetchReferenceData() {
      try {
        const [projPage, orgs] = await Promise.all([
          getProjects({ page: 0, size: 100, sortBy: 'name', direction: 'asc' }),
          getOrganizations(),
        ]);

        if (!active) return;

        const projList = Array.isArray(projPage.content) ? projPage.content : [];
        setProjects(projList);
        if (projList.length > 0) {
          setProjectId((prev) => prev || String(projList[0].id));
        }

        const orgList = Array.isArray(orgs) ? orgs : [];
        if (orgList.length > 0) {
          const memberLists = await Promise.all(
            orgList.map((org) => getOrganizationMembers(org.id).catch(() => []))
          );
          if (!active) return;
          const deduped = new Map();
          for (const list of memberLists) {
            for (const m of Array.isArray(list) ? list : []) {
              if (!deduped.has(m.userId)) {
                deduped.set(m.userId, m);
              }
            }
          }
          setMembers(Array.from(deduped.values()));
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load projects or members'));
        }
      }
    }

    fetchReferenceData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchTasks() {
      setLoading(true);
      setError('');
      try {
        const params = {
          page: pageNumber,
          size: viewMode === 'kanban' ? 50 : pageSize,
          sortBy,
          direction,
        };
        if (filterProjectId) params.projectId = Number(filterProjectId);
        if (filterStatus) params.status = filterStatus;
        if (filterPriority) params.priority = filterPriority;
        if (filterAssigneeId) params.assigneeId = Number(filterAssigneeId);

        const data = await getTasks(params);
        if (!active) return;

        setTasks(Array.isArray(data.content) ? data.content : []);
        setPageNumber(data.number ?? 0);
        setTotalElements(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load tasks'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchTasks();
    return () => {
      active = false;
    };
  }, [
    viewMode,
    pageNumber,
    pageSize,
    filterProjectId,
    filterStatus,
    filterPriority,
    filterAssigneeId,
    sortBy,
    direction,
    refreshKey,
  ]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!projectId) {
      setError('Please select a project first.');
      return;
    }

    setCreating(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        projectId: Number(projectId),
      };
      if (dueDate) payload.dueDate = dueDate;
      if (assigneeId) payload.assigneeId = Number(assigneeId);

      const created = await createTask(payload);
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
      setDueDate('');
      setAssigneeId('');
      setNotice(`Task "${created.title}" created.`);
      setPageNumber(0);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create task'));
    } finally {
      setCreating(false);
    }
  };

  const handleQuickStatusChange = async (task, nextStatus) => {
    if (nextStatus === task.status) return;
    setError('');
    setNotice('');
    try {
      await updateTaskStatus(task.id, { status: nextStatus });
      setNotice(`Task "${task.title}" moved to ${nextStatus}.`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update task status'));
    }
  };

  const startEditTask = (task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditStatus(task.status);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate || '');
    setEditAssigneeId(task.assigneeId ? String(task.assigneeId) : '');
    setError('');
    setNotice('');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTask) return;
    setSavingEdit(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        title: editTitle.trim(),
        description: editDescription.trim(),
        status: editStatus,
        priority: editPriority,
        projectId: editingTask.projectId,
        assigneeId: editAssigneeId ? Number(editAssigneeId) : null,
      };
      if (editDueDate) payload.dueDate = editDueDate;

      await updateTask(editingTask.id, payload);
      setEditingTask(null);
      setNotice('Task updated.');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update task'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteTask = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    setError('');
    setNotice('');
    try {
      await deleteTask(task.id);
      setNotice(`Task "${task.title}" deleted.`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete task'));
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold text-white mb-1">Tasks ({totalElements})</h3>
          <p className="tf-muted small mb-0">
            Manage tasks in Kanban board or table view with workflow transitions.
          </p>
        </div>

        <div className="btn-group">
          <button
            type="button"
            className={`btn btn-sm d-flex align-items-center gap-1 ${
              viewMode === 'kanban' ? 'btn-primary' : 'btn-outline-secondary text-light'
            }`}
            onClick={() => {
              setPageNumber(0);
              setViewMode('kanban');
            }}
          >
            <FiColumns size={14} />
            <span>Kanban</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm d-flex align-items-center gap-1 ${
              viewMode === 'table' ? 'btn-primary' : 'btn-outline-secondary text-light'
            }`}
            onClick={() => {
              setPageNumber(0);
              setViewMode('table');
            }}
          >
            <FiList size={14} />
            <span>Table</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="alert alert-success" role="alert">
          {notice}
        </div>
      )}

      <div className="tf-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-sm-6 col-md-3">
            <select
              className="form-select form-select-sm tf-select"
              value={filterProjectId}
              onChange={(e) => {
                setPageNumber(0);
                setFilterProjectId(e.target.value);
              }}
            >
              <option value="">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-6 col-md-2">
            <select
              className="form-select form-select-sm tf-select"
              value={filterStatus}
              onChange={(e) => {
                setPageNumber(0);
                setFilterStatus(e.target.value);
              }}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-6 col-md-2">
            <select
              className="form-select form-select-sm tf-select"
              value={filterPriority}
              onChange={(e) => {
                setPageNumber(0);
                setFilterPriority(e.target.value);
              }}
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-6 col-md-3">
            <select
              className="form-select form-select-sm tf-select"
              value={filterAssigneeId}
              onChange={(e) => {
                setPageNumber(0);
                setFilterAssigneeId(e.target.value);
              }}
            >
              <option value="">All Assignees</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.displayName}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 d-flex gap-1">
            <select
              className="form-select form-select-sm tf-select"
              value={sortBy}
              onChange={(e) => {
                setPageNumber(0);
                setSortBy(e.target.value);
              }}
            >
              <option value="createdAt">Newest</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
            <select
              className="form-select form-select-sm tf-select"
              value={direction}
              onChange={(e) => {
                setPageNumber(0);
                setDirection(e.target.value);
              }}
            >
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-3">
          <div className="tf-card p-3">
            <h6 className="fw-semibold text-white mb-3">Create Task</h6>
            {projects.length === 0 ? (
              <p className="tf-muted small mb-0">
                Create a project first before adding tasks.
              </p>
            ) : (
              <form onSubmit={handleCreateTask} noValidate>
                <div className="mb-2">
                  <label htmlFor="task-project" className="form-label small tf-muted">
                    Project
                  </label>
                  <select
                    id="task-project"
                    className="form-select form-select-sm tf-select"
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    required
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-2">
                  <label htmlFor="task-title" className="form-label small tf-muted">
                    Title
                  </label>
                  <input
                    id="task-title"
                    type="text"
                    className="form-control form-control-sm tf-input"
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-2">
                  <label htmlFor="task-desc" className="form-label small tf-muted">
                    Description
                  </label>
                  <textarea
                    id="task-desc"
                    rows={2}
                    className="form-control form-control-sm tf-input"
                    maxLength={2000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label htmlFor="task-status" className="form-label small tf-muted">
                      Status
                    </label>
                    <select
                      id="task-status"
                      className="form-select form-select-sm tf-select"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-6">
                    <label htmlFor="task-priority" className="form-label small tf-muted">
                      Priority
                    </label>
                    <select
                      id="task-priority"
                      className="form-select form-select-sm tf-select"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-2">
                  <label htmlFor="task-due" className="form-label small tf-muted">
                    Due Date
                  </label>
                  <input
                    id="task-due"
                    type="date"
                    className="form-control form-control-sm tf-input"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="task-assignee" className="form-label small tf-muted">
                    Assignee
                  </label>
                  <select
                    id="task-assignee"
                    className="form-select form-select-sm tf-select"
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        {m.displayName} ({m.email})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-sm w-100 d-flex align-items-center justify-content-center gap-1 py-2"
                  disabled={creating}
                >
                  <FiPlus size={15} />
                  <span>{creating ? 'Creating...' : 'Create Task'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="col-xl-9">
          {editingTask && (
            <form onSubmit={handleSaveEdit} className="tf-card p-3 mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small fw-semibold text-white">
                  Editing: {editingTask.title}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-link tf-muted p-0"
                  onClick={() => setEditingTask(null)}
                  aria-label="Cancel edit"
                >
                  <FiX size={16} />
                </button>
              </div>
              <div className="row g-2 mb-2">
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control form-control-sm tf-input"
                    maxLength={200}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control form-control-sm tf-input"
                    maxLength={2000}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Description"
                  />
                </div>
              </div>
              <div className="row g-2">
                <div className="col-sm-3">
                  <select
                    className="form-select form-select-sm tf-select"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                  >
                    {(ALLOWED_NEXT_STATUSES[editingTask.status] || STATUSES).map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="col-sm-3">
                  <select
                    className="form-select form-select-sm tf-select"
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-3">
                  <select
                    className="form-select form-select-sm tf-select"
                    value={editAssigneeId}
                    onChange={(e) => setEditAssigneeId(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        {m.displayName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-3 d-flex gap-1">
                  <input
                    type="date"
                    className="form-control form-control-sm tf-input"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-sm btn-primary"
                    disabled={savingEdit}
                  >
                    {savingEdit ? '...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {loading ? (
            <div className="tf-card p-4 tf-muted small">Loading tasks...</div>
          ) : viewMode === 'kanban' ? (
            <div className="row g-3">
              {STATUSES.map((colStatus) => {
                const colTasks = tasks.filter((t) => t.status === colStatus);
                return (
                  <div key={colStatus} className="col-sm-6 col-lg-3">
                    <div className="tf-kanban-col">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="small fw-semibold text-white">
                          {colStatus.replace('_', ' ')}
                        </span>
                        <span className="badge bg-secondary-subtle text-light">
                          {colTasks.length}
                        </span>
                      </div>

                      <div className="d-flex flex-column gap-2">
                        {colTasks.length === 0 ? (
                          <div className="tf-muted small text-center py-4">
                            No tasks
                          </div>
                        ) : (
                          colTasks.map((task) => {
                            const allowedStatuses =
                              ALLOWED_NEXT_STATUSES[task.status] || [task.status];
                            return (
                              <div key={task.id} className="tf-card-elevated p-3">
                                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                                  <span
                                    className={`badge ${
                                      PRIORITY_BADGE[task.priority] || 'bg-secondary'
                                    }`}
                                  >
                                    {task.priority}
                                  </span>
                                  <div className="d-flex gap-1">
                                    <button
                                      type="button"
                                      className="btn btn-link tf-muted p-0"
                                      onClick={() => startEditTask(task)}
                                      aria-label={`Edit ${task.title}`}
                                    >
                                      <FiEdit2 size={13} />
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-link text-danger p-0"
                                      onClick={() => handleDeleteTask(task)}
                                      aria-label={`Delete ${task.title}`}
                                    >
                                      <FiTrash2 size={13} />
                                    </button>
                                  </div>
                                </div>

                                <div className="fw-semibold text-white small mb-1">
                                  {task.title}
                                </div>
                                {task.description && (
                                  <div className="tf-muted mb-2" style={{ fontSize: '0.78rem' }}>
                                    {task.description}
                                  </div>
                                )}

                                <div className="small tf-muted mb-2">
                                  {projectNameMap[String(task.projectId)] ||
                                    `Project #${task.projectId}`}
                                  {task.dueDate ? ` · ${task.dueDate}` : ''}
                                </div>

                                <div className="d-flex justify-content-between align-items-center gap-2 pt-2 border-top" style={{ borderColor: 'var(--tf-border)' }}>
                                  <span className="small text-light text-truncate">
                                    {task.assigneeName || 'Unassigned'}
                                  </span>
                                  {allowedStatuses.length > 1 && (
                                    <select
                                      className="form-select form-select-sm tf-select w-auto"
                                      style={{ fontSize: '0.72rem', padding: '2px 24px 2px 6px' }}
                                      value={task.status}
                                      onChange={(e) =>
                                        handleQuickStatusChange(task, e.target.value)
                                      }
                                    >
                                      {allowedStatuses.map((s) => (
                                        <option key={s} value={s}>
                                          {s}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="tf-card p-3">
              {tasks.length === 0 ? (
                <div className="tf-muted small py-3">No tasks match the filters.</div>
              ) : (
                <>
                  <div className="table-responsive">
                    <table className="table tf-table table-hover align-middle">
                      <thead>
                        <tr>
                          <th>Task</th>
                          <th>Project</th>
                          <th>Priority</th>
                          <th>Status</th>
                          <th>Assignee</th>
                          <th>Due</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tasks.map((task) => {
                          const allowedStatuses =
                            ALLOWED_NEXT_STATUSES[task.status] || [task.status];
                          return (
                            <tr key={task.id}>
                              <td className="fw-semibold">{task.title}</td>
                              <td className="small tf-muted">
                                {projectNameMap[String(task.projectId)] ||
                                  `#${task.projectId}`}
                              </td>
                              <td>
                                <span
                                  className={`badge ${
                                    PRIORITY_BADGE[task.priority] || 'bg-secondary'
                                  }`}
                                >
                                  {task.priority}
                                </span>
                              </td>
                              <td>
                                <div className="d-flex align-items-center gap-2">
                                  <span
                                    className={`badge ${
                                      STATUS_BADGE[task.status] || 'bg-secondary'
                                    }`}
                                  >
                                    {task.status}
                                  </span>
                                  {allowedStatuses.length > 1 && (
                                    <select
                                      className="form-select form-select-sm tf-select w-auto"
                                      value={task.status}
                                      onChange={(e) =>
                                        handleQuickStatusChange(task, e.target.value)
                                      }
                                    >
                                      {allowedStatuses.map((s) => (
                                        <option key={s} value={s}>
                                          {s}
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                </div>
                              </td>
                              <td className="small">
                                {task.assigneeName || 'Unassigned'}
                              </td>
                              <td className="small tf-muted">
                                {task.dueDate || '—'}
                              </td>
                              <td className="text-end">
                                <div className="d-inline-flex gap-1">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary text-light"
                                    onClick={() => startEditTask(task)}
                                  >
                                    <FiEdit2 size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDeleteTask(task)}
                                  >
                                    <FiTrash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top" style={{ borderColor: 'var(--tf-border)' }}>
                      <span className="small tf-muted">
                        Page {pageNumber + 1} of {totalPages}
                      </span>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary text-light"
                          disabled={pageNumber <= 0}
                          onClick={() => setPageNumber((p) => p - 1)}
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary text-light"
                          disabled={pageNumber + 1 >= totalPages}
                          onClick={() => setPageNumber((p) => p + 1)}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}