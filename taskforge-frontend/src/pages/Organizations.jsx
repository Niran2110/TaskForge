import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiUserPlus, FiUsers } from 'react-icons/fi';
import { getApiErrorMessage } from '../services/api';
import {
  addOrganizationMember,
  createOrganization,
  deleteOrganization,
  getOrganizationMembers,
  getOrganizations,
  removeOrganizationMember,
  updateMemberRole,
} from '../services/organizationService';

const ROLES = ['OWNER', 'ADMIN', 'MEMBER'];

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [orgRefreshKey, setOrgRefreshKey] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const [selectedOrg, setSelectedOrg] = useState(null);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [memberRefreshKey, setMemberRefreshKey] = useState(0);

  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('MEMBER');
  const [addingMember, setAddingMember] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchOrgs() {
      setLoadingOrgs(true);
      setError('');
      try {
        const list = await getOrganizations();
        if (!active) return;
        const items = Array.isArray(list) ? list : [];
        setOrganizations(items);
        setSelectedOrg((prev) => {
          if (!prev) return null;
          return items.find((item) => item.id === prev.id) || null;
        });
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load organizations'));
        }
      } finally {
        if (active) {
          setLoadingOrgs(false);
        }
      }
    }

    fetchOrgs();
    return () => {
      active = false;
    };
  }, [orgRefreshKey]);

  useEffect(() => {
    if (!selectedOrg?.id) {
      return;
    }

    let active = true;

    async function fetchMembers() {
      setLoadingMembers(true);
      try {
        const list = await getOrganizationMembers(selectedOrg.id);
        if (!active) return;
        setMembers(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load organization members'));
        }
      } finally {
        if (active) {
          setLoadingMembers(false);
        }
      }
    }

    fetchMembers();
    return () => {
      active = false;
    };
  }, [selectedOrg?.id, memberRefreshKey]);

  const handleNameChange = (value) => {
    setName(value);
    if (!slugEdited) {
      setSlug(toSlug(value));
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const finalSlug = slug.trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(finalSlug)) {
      setError('Slug must use lowercase letters, numbers, and hyphens only (e.g. acme-corp).');
      return;
    }

    setCreating(true);
    try {
      const created = await createOrganization({
        name: name.trim(),
        slug: finalSlug,
        description: description.trim(),
      });
      setName('');
      setSlug('');
      setSlugEdited(false);
      setDescription('');
      setNotice(`Organization "${created.name}" created.`);
      setOrgRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create organization'));
    } finally {
      setCreating(false);
    }
  };

  const handleSelectOrg = (org) => {
    setSelectedOrg(org);
    setMembers([]);
    setNotice('');
    setError('');
    setMemberRefreshKey((k) => k + 1);
  };

  const handleDeleteOrg = async (org) => {
    if (!window.confirm(`Delete organization "${org.name}"? This cannot be undone.`)) {
      return;
    }
    setError('');
    setNotice('');
    try {
      await deleteOrganization(org.id);
      setNotice(`Organization "${org.name}" deleted.`);
      if (selectedOrg?.id === org.id) {
        setSelectedOrg(null);
        setMembers([]);
      }
      setOrgRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete organization'));
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedOrg) return;
    setError('');
    setNotice('');
    setAddingMember(true);
    try {
      await addOrganizationMember(selectedOrg.id, {
        email: memberEmail.trim(),
        role: memberRole,
      });
      setMemberEmail('');
      setMemberRole('MEMBER');
      setNotice('Member added to organization.');
      setMemberRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add member'));
    } finally {
      setAddingMember(false);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    if (!selectedOrg) return;
    setError('');
    setNotice('');
    try {
      await updateMemberRole(selectedOrg.id, userId, { role: nextRole });
      setNotice('Member role updated.');
      setMemberRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update member role'));
    }
  };

  const handleRemoveMember = async (member) => {
    if (!selectedOrg) return;
    if (!window.confirm(`Remove ${member.displayName || member.email} from ${selectedOrg.name}?`)) {
      return;
    }
    setError('');
    setNotice('');
    try {
      await removeOrganizationMember(selectedOrg.id, member.userId);
      setNotice('Member removed.');
      setMemberRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to remove member'));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h3 className="fw-bold text-white mb-1">Organizations</h3>
        <p className="tf-muted small mb-0">
          Create organizations, manage team members, and assign roles.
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
            <h6 className="fw-semibold text-white mb-3">Create Organization</h6>
            <form onSubmit={handleCreateOrg} noValidate>
              <div className="mb-3">
                <label htmlFor="org-name" className="form-label small tf-muted">
                  Name
                </label>
                <input
                  id="org-name"
                  type="text"
                  className="form-control tf-input"
                  maxLength={150}
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="org-slug" className="form-label small tf-muted">
                  Slug
                </label>
                <input
                  id="org-slug"
                  type="text"
                  className="form-control tf-input"
                  maxLength={100}
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="acme-corp"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="org-desc" className="form-label small tf-muted">
                  Description
                </label>
                <textarea
                  id="org-desc"
                  rows={2}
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
                <span>{creating ? 'Creating...' : 'Create Organization'}</span>
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="tf-card p-3 p-lg-4 mb-4">
            <h6 className="fw-semibold text-white mb-3">Your Organizations</h6>

            {loadingOrgs ? (
              <div className="tf-muted small py-3">Loading organizations...</div>
            ) : organizations.length === 0 ? (
              <div className="tf-muted small py-3">
                No organizations yet. Create one using the form on the left.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table tf-table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Slug</th>
                      <th>Description</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {organizations.map((org) => {
                      const isSelected = selectedOrg?.id === org.id;
                      return (
                        <tr
                          key={org.id}
                          style={
                            isSelected
                              ? { backgroundColor: 'rgba(59, 130, 246, 0.12)' }
                              : undefined
                          }
                        >
                          <td className="fw-semibold text-white">{org.name}</td>
                          <td>
                            <code className="text-info">{org.slug}</code>
                          </td>
                          <td className="tf-muted small">{org.description || '—'}</td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                                onClick={() => handleSelectOrg(org)}
                              >
                                <FiUsers size={14} />
                                <span>Members</span>
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDeleteOrg(org)}
                                aria-label={`Delete ${org.name}`}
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
            )}
          </div>

          {selectedOrg && (
            <div className="tf-card p-3 p-lg-4">
              <h6 className="fw-semibold text-white mb-3">
                Members — {selectedOrg.name}
              </h6>

              <form onSubmit={handleAddMember} className="row g-2 mb-3">
                <div className="col-sm-6">
                  <input
                    type="email"
                    className="form-control form-control-sm tf-input"
                    placeholder="User email"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-3">
                  <select
                    className="form-select form-select-sm tf-select"
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-3">
                  <button
                    type="submit"
                    className="btn btn-sm btn-success w-100 d-flex align-items-center justify-content-center gap-1"
                    disabled={addingMember}
                  >
                    <FiUserPlus size={14} />
                    <span>{addingMember ? 'Adding...' : 'Add'}</span>
                  </button>
                </div>
              </form>

              {loadingMembers ? (
                <div className="tf-muted small py-2">Loading members...</div>
              ) : members.length === 0 ? (
                <div className="tf-muted small py-2">No members found.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table tf-table align-middle">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th className="text-end">Remove</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((member) => (
                        <tr key={member.id ?? member.userId}>
                          <td className="fw-medium text-white">{member.displayName}</td>
                          <td className="tf-muted small">{member.email}</td>
                          <td>
                            <select
                              className="form-select form-select-sm tf-select w-auto"
                              value={member.role}
                              onChange={(e) => handleRoleChange(member.userId, e.target.value)}
                            >
                              {ROLES.map((role) => (
                                <option key={role} value={role}>
                                  {role}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleRemoveMember(member)}
                              aria-label={`Remove ${member.displayName}`}
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}