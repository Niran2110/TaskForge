import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../services/api';
import { getProjects } from '../services/projectService';
import { getMyTasks, updateTaskStatus } from '../services/taskService';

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

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [direction, setDirection] = useState('desc');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const projectNameMap = Object.fromEntries(
    projects.map((p) => [String(p.id), p.name])
  );

  useEffect(() => {
    let active = true;

    async function fetchMyTasks() {
      setLoading(true);
      setError('');
      try {
        const [taskPage, projPage] = await Promise.all([
          getMyTasks({ page: pageNumber, size: pageSize, sortBy, direction }),
          getProjects({ page: 0, size: 100, sortBy: 'name', direction: 'asc' }).catch(
            () => ({ content: [] })
          ),
        ]);

        if (!active) return;

        setTasks(Array.isArray(taskPage.content) ? taskPage.content : []);
        setPageNumber(taskPage.number ?? 0);
        setTotalElements(taskPage.totalElements ?? 0);
        setTotalPages(taskPage.totalPages ?? 0);
        setProjects(Array.isArray(projPage.content) ? projPage.content : []);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load your tasks'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyTasks();
    return () => {
      active = false;
    };
  }, [pageNumber, pageSize, sortBy, direction, refreshKey]);

  const handleStatusChange = async (task, nextStatus) => {
    if (nextStatus === task.status) return;
    setError('');
    setNotice('');
    try {
      await updateTaskStatus(task.id, { status: nextStatus });
      setNotice(`Task "${task.title}" updated to ${nextStatus}.`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update task status'));
    }
  };

  const visibleTasks = tasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (priorityFilter && t.priority !== priorityFilter) return false;
    return true;
  });

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold text-white mb-1">My Tasks</h3>
        <p className="tf-muted small mb-0">
          Tasks assigned to you across accessible organizations ({totalElements} total).
        </p>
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

      <div className="tf-card p-3 p-lg-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h6 className="fw-semibold text-white mb-0">
            Assigned Tasks ({visibleTasks.length})
          </h6>

          <div className="d-flex flex-wrap gap-2">
            <select
              className="form-select form-select-sm tf-select w-auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              className="form-select form-select-sm tf-select w-auto"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              className="form-select form-select-sm tf-select w-auto"
              value={sortBy}
              onChange={(e) => {
                setPageNumber(0);
                setSortBy(e.target.value);
              }}
              aria-label="Sort my tasks by"
            >
              <option value="createdAt">Created Date</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
            </select>

            <select
              className="form-select form-select-sm tf-select w-auto"
              value={direction}
              onChange={(e) => {
                setPageNumber(0);
                setDirection(e.target.value);
              }}
              aria-label="Sort direction"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="tf-muted small py-3">Loading your tasks...</div>
        ) : visibleTasks.length === 0 ? (
          <div className="tf-muted small py-3">
            No assigned tasks match the selected filters.
          </div>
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
                    <th>Due Date</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTasks.map((task) => {
                    const allowedStatuses =
                      ALLOWED_NEXT_STATUSES[task.status] || [task.status];
                    return (
                      <tr key={task.id}>
                        <td>
                          <div className="fw-semibold text-white">{task.title}</div>
                          {task.description && (
                            <div className="tf-muted small">
                              {task.description}
                            </div>
                          )}
                        </td>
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
                          <span
                            className={`badge ${
                              STATUS_BADGE[task.status] || 'bg-secondary'
                            }`}
                          >
                            {task.status}
                          </span>
                        </td>
                        <td className="small tf-muted">
                          {task.dueDate || '—'}
                        </td>
                        <td>
                          {allowedStatuses.length > 1 ? (
                            <select
                              className="form-select form-select-sm tf-select w-auto"
                              value={task.status}
                              onChange={(e) =>
                                handleStatusChange(task, e.target.value)
                              }
                              aria-label={`Update status for ${task.title}`}
                            >
                              {allowedStatuses.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="tf-muted small">Completed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div
                className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top"
                style={{ borderColor: 'var(--tf-border)' }}
              >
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
    </div>
  );
}