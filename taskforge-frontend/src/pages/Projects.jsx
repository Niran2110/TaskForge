import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import { getApiErrorMessage } from '../services/api';
import { getOrganizations } from '../services/organizationService';
import {
  createProject,
  deleteProject,
  getProjects,
  getProjectsByOrganization,
  updateProject,
} from '../services/projectService';

export default function Projects() {
  const [organizations, setOrganizations] = useState([]);
  const [orgFilter, setOrgFilter] = useState('ALL');

  const [projects, setProjects] = useState([]);
  const [pageNumber, setPageNumber] = useState(0);
  const [pageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [sortBy, setSortBy] = useState('createdAt');
  const [direction, setDirection] = useState('desc');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingProject, setEditingProject] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const orgNameMap = Object.fromEntries(
    organizations.map((org) => [String(org.id), org.name])
  );

  useEffect(() => {
    let active = true;

    async function fetchOrgs() {
      try {
        const list = await getOrganizations();
        if (!active) return;
        const items = Array.isArray(list) ? list : [];
        setOrganizations(items);
        if (items.length > 0) {
          setOrganizationId((prev) => prev || String(items[0].id));
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load organizations'));
        }
      }
    }

    fetchOrgs();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchProjects() {
      setLoading(true);
      setError('');
      try {
        if (orgFilter !== 'ALL') {
          const list = await getProjectsByOrganization(orgFilter);
          if (!active) return;
          const items = Array.isArray(list) ? list : [];
          setProjects(items);
          setPageNumber(0);
          setTotalElements(items.length);
          setTotalPages(1);
        } else {
          const data = await getProjects({
            page: pageNumber,
            size: pageSize,
            sortBy,
            direction,
          });
          if (!active) return;
          setProjects(Array.isArray(data.content) ? data.content : []);
          setPageNumber(data.number ?? 0);
          setTotalElements(data.totalElements ?? 0);
          setTotalPages(data.totalPages ?? 0);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load projects'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchProjects();
    return () => {
      active = false;
    };
  }, [orgFilter, pageNumber, pageSize, sortBy, direction, refreshKey]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!organizationId) {
      setError('Please select an organization first.');
      return;
    }

    setCreating(true);
    try {
      const created = await createProject({
        name: name.trim(),
        description: description.trim(),
        organizationId: Number(organizationId),
      });
      setName('');
      setDescription('');
      setNotice(`Project "${created.name}" created.`);
      setPageNumber(0);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create project'));
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (project) => {
    setEditingProject(project);
    setEditName(project.name);
    setEditDescription(project.description || '');
    setError('');
    setNotice('');
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    setSavingEdit(true);
    setError('');
    setNotice('');
    try {
      await updateProject(editingProject.id, {
        name: editName.trim(),
        description: editDescription.trim(),
        organizationId: editingProject.organizationId,
      });
      setEditingProject(null);
      setNotice('Project updated.');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update project'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteProject = async (project) => {
    if (!window.confirm(`Delete project "${project.name}"?`)) {
      return;
    }
    setError('');
    setNotice('');
    try {
      await deleteProject(project.id);
      setNotice(`Project "${project.name}" deleted.`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete project'));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold text-white mb-1">Projects</h3>
        <p className="tf-muted small mb-0">
          Create and manage projects within your organizations.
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

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="tf-card p-3 p-lg-4">
            <h6 className="fw-semibold text-white mb-3">Create Project</h6>
            {organizations.length === 0 ? (
              <p className="tf-muted small mb-0">
                Create an organization first before adding projects.
              </p>
            ) : (
              <form onSubmit={handleCreateProject} noValidate>
                <div className="mb-3">
                  <label htmlFor="proj-org" className="form-label small tf-muted">
                    Organization
                  </label>
                  <select
                    id="proj-org"
                    className="form-select tf-select"
                    value={organizationId}
                    onChange={(e) => setOrganizationId(e.target.value)}
                    required
                  >
                    {organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="proj-name" className="form-label small tf-muted">
                    Project Name
                  </label>
                  <input
                    id="proj-name"
                    type="text"
                    className="form-control tf-input"
                    maxLength={150}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="proj-desc" className="form-label small tf-muted">
                    Description
                  </label>
                  <textarea
                    id="proj-desc"
                    rows={3}
                    className="form-control tf-input"
                    maxLength={1000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-1"
                  disabled={creating}
                >
                  <FiPlus size={16} />
                  <span>{creating ? 'Creating...' : 'Create Project'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="col-lg-8">
          <div className="tf-card p-3 p-lg-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h6 className="fw-semibold text-white mb-0">
                Projects ({totalElements})
              </h6>

              <div className="d-flex flex-wrap gap-2">
                <select
                  className="form-select form-select-sm tf-select w-auto"
                  value={orgFilter}
                  onChange={(e) => {
                    setPageNumber(0);
                    setOrgFilter(e.target.value);
                  }}
                  aria-label="Filter by organization"
                >
                  <option value="ALL">All Accessible Organizations</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>

                {orgFilter === 'ALL' && (
                  <>
                    <select
                      className="form-select form-select-sm tf-select w-auto"
                      value={sortBy}
                      onChange={(e) => {
                        setPageNumber(0);
                        setSortBy(e.target.value);
                      }}
                      aria-label="Sort projects by"
                    >
                      <option value="createdAt">Created Date</option>
                      <option value="name">Name</option>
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
                  </>
                )}
              </div>
            </div>

            {editingProject && (
              <form
                onSubmit={handleUpdateProject}
                className="tf-card-elevated p-3 mb-3"
              >
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold text-white">
                    Editing: {editingProject.name}
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-link tf-muted p-0"
                    onClick={() => setEditingProject(null)}
                    aria-label="Cancel edit"
                  >
                    <FiX size={16} />
                  </button>
                </div>
                <div className="row g-2">
                  <div className="col-md-5">
                    <input
                      type="text"
                      className="form-control form-control-sm tf-input"
                      maxLength={150}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-5">
                    <input
                      type="text"
                      className="form-control form-control-sm tf-input"
                      maxLength={1000}
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Description"
                    />
                  </div>
                  <div className="col-md-2">
                    <button
                      type="submit"
                      className="btn btn-sm btn-primary w-100"
                      disabled={savingEdit}
                    >
                      {savingEdit ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {loading ? (
              <div className="tf-muted small py-3">Loading projects...</div>
            ) : projects.length === 0 ? (
              <div className="tf-muted small py-3">No projects found.</div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="table tf-table table-hover align-middle">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Organization</th>
                        <th>Description</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((project) => (
                        <tr key={project.id}>
                          <td className="fw-semibold text-white">{project.name}</td>
                          <td>
                            <span className="badge bg-primary-subtle text-primary">
                              {orgNameMap[String(project.organizationId)] ||
                                `Org #${project.organizationId}`}
                            </span>
                          </td>
                          <td className="tf-muted small">
                            {project.description || '—'}
                          </td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary text-light"
                                onClick={() => startEdit(project)}
                                aria-label={`Edit ${project.name}`}
                              >
                                <FiEdit2 size={14} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDeleteProject(project)}
                                aria-label={`Delete ${project.name}`}
                              >
                                <FiTrash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {orgFilter === 'ALL' && totalPages > 1 && (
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
      </div>
    </div>
  );
}