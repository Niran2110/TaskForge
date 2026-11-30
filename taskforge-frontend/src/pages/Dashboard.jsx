import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiFolder,
  FiList,
  FiUserCheck,
} from 'react-icons/fi';
// import { useAuth } from '../context/AuthContext';
import { useAuth } from '../context/useAuth';
import { getApiErrorMessage } from '../services/api';
import { getOrganizations } from '../services/organizationService';
import { getProjects } from '../services/projectService';
import { getMyTasks, getTasks } from '../services/taskService';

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

export default function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    organizations: 0,
    projects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    myTasks: 0,
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [projectsMap, setProjectsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        const [
          orgsRes,
          projPage,
          allTasksPage,
          doneTasksPage,
          myTasksPage,
        ] = await Promise.all([
          getOrganizations().catch(() => []),
          getProjects({ page: 0, size: 100, sortBy: 'createdAt', direction: 'desc' }),
          getTasks({ page: 0, size: 8, sortBy: 'createdAt', direction: 'desc' }),
          getTasks({ status: 'DONE', page: 0, size: 1 }),
          getMyTasks({ page: 0, size: 1 }),
        ]);

        if (!active) return;

        const orgCount = Array.isArray(orgsRes) ? orgsRes.length : 0;
        const projList = Array.isArray(projPage.content) ? projPage.content : [];
        const projCount = projPage.totalElements ?? projList.length;

        const totalTasks = allTasksPage.totalElements ?? 0;
        const completedTasks = doneTasksPage.totalElements ?? 0;
        const pendingTasks = Math.max(0, totalTasks - completedTasks);
        const myTasks = myTasksPage.totalElements ?? 0;

        setStats({
          organizations: orgCount,
          projects: projCount,
          totalTasks,
          completedTasks,
          pendingTasks,
          myTasks,
        });

        setProjectsMap(
          Object.fromEntries(projList.map((p) => [String(p.id), p.name]))
        );
        setRecentTasks(
          Array.isArray(allTasksPage.content) ? allTasksPage.content : []
        );
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load dashboard overview'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: 'Total Organizations',
      value: stats.organizations,
      icon: FiBriefcase,
      tone: 'text-primary bg-primary-subtle',
      to: '/organizations',
    },
    {
      label: 'Active Projects',
      value: stats.projects,
      icon: FiFolder,
      tone: 'text-info bg-info-subtle',
      to: '/projects',
    },
    {
      label: 'Total Tasks',
      value: stats.totalTasks,
      icon: FiList,
      tone: 'text-light bg-secondary-subtle',
      to: '/tasks',
    },
    {
      label: 'Completed Tasks',
      value: stats.completedTasks,
      icon: FiCheckCircle,
      tone: 'text-success bg-success-subtle',
      to: '/tasks',
    },
    {
      label: 'Pending Tasks',
      value: stats.pendingTasks,
      icon: FiClock,
      tone: 'text-warning bg-warning-subtle',
      to: '/tasks',
    },
    {
      label: 'Assigned to Me',
      value: stats.myTasks,
      icon: FiUserCheck,
      tone: 'text-primary bg-primary-subtle',
      to: '/my-tasks',
    },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold text-white mb-1">Dashboard Overview</h3>
          <p className="tf-muted small mb-0">
            Welcome back{user?.displayName ? `, ${user.displayName}` : ''}. Plan, track, and ship across your workspace.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/projects" className="btn btn-outline-light btn-sm">
            + New Project
          </Link>
          <Link to="/tasks" className="btn btn-primary btn-sm">
            + New Task
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="tf-muted small py-4">Loading workspace metrics...</div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {statCards.map(({ label, value, icon: Icon, tone, to }) => (
              <div key={label} className="col-sm-6 col-xl-4">
                <Link to={to} className="text-decoration-none">
                  <div className="tf-card h-100 p-3">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tf-muted small">{label}</div>
                        <div className="fs-2 fw-bold text-white mt-1">{value}</div>
                      </div>
                      <div
                        className={`rounded-circle d-flex align-items-center justify-content-center ${tone}`}
                        style={{ width: '46px', height: '46px' }}
                      >
                        <Icon size={20} />
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          <div className="tf-card p-3 p-lg-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-semibold text-white mb-0">Recent Tasks</h6>
              <Link to="/tasks" className="small text-primary text-decoration-none">
                View all tasks
              </Link>
            </div>

            {recentTasks.length === 0 ? (
              <div className="tf-muted small py-2">
                No tasks yet. Create a project and add your first task.
              </div>
            ) : (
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
                    </tr>
                  </thead>
                  <tbody>
                    {recentTasks.map((task) => (
                      <tr key={task.id}>
                        <td className="fw-semibold">{task.title}</td>
                        <td className="small tf-muted">
                          {projectsMap[String(task.projectId)] ||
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
                        <td className="small">
                          {task.assigneeName || 'Unassigned'}
                        </td>
                        <td className="small tf-muted">
                          {task.dueDate || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}