import api from './api';

export async function getOrganizations() {
  const { data } = await api.get('/api/organizations');
  return data;
}

export async function getOrganizationById(id) {
  const { data } = await api.get(`/api/organizations/${id}`);
  return data;
}

export async function createOrganization(payload) {
  const { data } = await api.post('/api/organizations', payload);
  return data;
}

export async function updateOrganization(id, payload) {
  const { data } = await api.put(`/api/organizations/${id}`, payload);
  return data;
}

export async function deleteOrganization(id) {
  await api.delete(`/api/organizations/${id}`);
}

export async function getOrganizationMembers(organizationId) {
  const { data } = await api.get(`/api/organizations/${organizationId}/members`);
  return data;
}

export async function addOrganizationMember(organizationId, payload) {
  const { data } = await api.post(`/api/organizations/${organizationId}/members`, payload);
  return data;
}

export async function updateMemberRole(organizationId, userId, payload) {
  const { data } = await api.patch(
    `/api/organizations/${organizationId}/members/${userId}/role`,
    payload
  );
  return data;
}

export async function removeOrganizationMember(organizationId, userId) {
  await api.delete(`/api/organizations/${organizationId}/members/${userId}`);
}