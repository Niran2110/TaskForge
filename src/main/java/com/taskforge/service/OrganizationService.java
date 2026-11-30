package com.taskforge.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.taskforge.dto.OrganizationRequest;
import com.taskforge.dto.OrganizationResponse;
import com.taskforge.entity.Organization;
import com.taskforge.entity.OrganizationRole;
import com.taskforge.entity.Project;
import com.taskforge.exception.ResourceConflictException;
import com.taskforge.exception.ResourceNotFoundException;
import com.taskforge.repository.OrganizationMembershipRepository;
import com.taskforge.repository.OrganizationRepository;
import com.taskforge.repository.ProjectRepository;
import com.taskforge.repository.TaskRepository;

@Service
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final OrganizationMembershipService membershipService;
    private final OrganizationAccessService organizationAccessService;
    private final OrganizationMembershipRepository membershipRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public OrganizationService(
            OrganizationRepository organizationRepository,
            OrganizationMembershipService membershipService,
            OrganizationAccessService organizationAccessService,
            OrganizationMembershipRepository membershipRepository,
            ProjectRepository projectRepository,
            TaskRepository taskRepository) {
        this.organizationRepository = organizationRepository;
        this.membershipService = membershipService;
        this.organizationAccessService = organizationAccessService;
        this.membershipRepository = membershipRepository;
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
    }

    @Transactional
    public OrganizationResponse createOrganization(OrganizationRequest request) {
        if (organizationRepository.existsBySlug(request.slug())) {
            throw new ResourceConflictException(
                    "An organization with slug '" + request.slug() + "' already exists.");
        }

        Organization organization = new Organization(
                request.name(),
                request.slug(),
                request.description());

        Organization savedOrganization = organizationRepository.save(organization);
        membershipService.createOwnerMembership(savedOrganization.getId());

        return convertToResponse(savedOrganization);
    }

    @Transactional(readOnly = true)
    public List<OrganizationResponse> getAllOrganizations() {
        List<Long> accessibleIds = organizationAccessService.getAccessibleOrganizationIds();
        if (accessibleIds.isEmpty()) {
            return List.of();
        }

        return organizationRepository.findAllById(accessibleIds)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrganizationResponse getOrganizationById(Long id) {
        organizationAccessService.requireMembership(id);
        Organization organization = findOrganizationEntity(id);
        return convertToResponse(organization);
    }

    @Transactional
    public OrganizationResponse updateOrganization(Long id, OrganizationRequest request) {
        organizationAccessService.requireRole(
                id,
                OrganizationRole.OWNER,
                OrganizationRole.ADMIN);

        Organization existingOrganization = findOrganizationEntity(id);

        boolean slugChanged = !existingOrganization.getSlug().equals(request.slug());
        if (slugChanged && organizationRepository.existsBySlugAndIdNot(request.slug(), id)) {
            throw new ResourceConflictException(
                    "An organization with slug '" + request.slug() + "' already exists.");
        }

        existingOrganization.setName(request.name());
        existingOrganization.setSlug(request.slug());
        existingOrganization.setDescription(request.description());

        Organization updatedOrganization = organizationRepository.save(existingOrganization);
        return convertToResponse(updatedOrganization);
    }

    @Transactional
    public void deleteOrganization(Long id) {
        organizationAccessService.requireRole(id, OrganizationRole.OWNER);

        Organization organization = findOrganizationEntity(id);

        List<Project> projects = projectRepository.findByOrganization_Id(id);
        for (Project project : projects) {
            taskRepository.deleteAll(taskRepository.findByProject_Id(project.getId()));
        }
        projectRepository.deleteAll(projects);
        membershipRepository.deleteAll(membershipRepository.findByOrganization_Id(id));
        organizationRepository.delete(organization);
    }

    private Organization findOrganizationEntity(Long id) {
        return organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Organization not found with ID: " + id));
    }

    private OrganizationResponse convertToResponse(Organization organization) {
        return new OrganizationResponse(
                organization.getId(),
                organization.getName(),
                organization.getSlug(),
                organization.getDescription(),
                organization.getCreatedAt());
    }
}