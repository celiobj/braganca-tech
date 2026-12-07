import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { APIClient } from "./api-client.mjs";

test("administrator CRUD persists projects, technologies, services, experiences, and profile", async (t) => {
  const anonymous = new APIClient();
  assert.equal((await anonymous.request("/api/admin/projects")).status, 401);

  const admin = new APIClient();
  await admin.loginAsAdmin();
  const csrf = await admin.fetchCSRF();
  assert.ok(csrf);
  const missingCSRF = await admin.request("/api/admin/technologies", {
    method: "POST",
    body: { name: "Rejected", category: "Backend", displayOrder: 900, active: true },
  });
  assert.equal(missingCSRF.status, 403);
  const suffix = randomUUID();
  const created = [];
  let originalProfile;

  t.after(async () => {
    const token = await admin.fetchCSRF();
    for (const item of created.reverse()) {
      const response = await admin.request(`${item.path}/${item.id}`, {
        method: "DELETE",
        csrf: true,
      });
      assert.equal(response.status, 204, `cleanup ${item.path}/${item.id}`);
    }
    if (originalProfile) {
      const response = await admin.request("/api/admin/profile", {
        method: "PUT",
        csrf: true,
        body: originalProfile,
      });
      assert.equal(response.status, 200);
    }
    assert.ok(token);
  });

  const technologiesPath = "/api/admin/technologies";
  const technology = await admin.request(technologiesPath, {
    method: "POST",
    csrf: true,
    body: { name: `Go-${suffix}`, category: "Backend", icon: "go", displayOrder: 901, active: true },
  });
  assert.equal(technology.status, 201);
  created.push({ path: technologiesPath, id: technology.body.id });
  const technologyList = await admin.request(`${technologiesPath}?page=0&size=100`);
  assert.ok(technologyList.body.content.some((item) => item.id === technology.body.id));
  const updatedTechnology = await admin.request(`${technologiesPath}/${technology.body.id}`, {
    method: "PUT",
    csrf: true,
    body: { name: `Go-updated-${suffix}`, category: "Backend", icon: "go", displayOrder: 902, active: true },
  });
  assert.equal(updatedTechnology.status, 200);
  assert.equal(updatedTechnology.body.name, `Go-updated-${suffix}`);

  const servicesPath = "/api/admin/services";
  const service = await admin.request(servicesPath, {
    method: "POST",
    csrf: true,
    body: { name: `Phase10 service ${suffix}`, description: "Temporary service", icon: "code", displayOrder: 901, active: true },
  });
  assert.equal(service.status, 201);
  created.push({ path: servicesPath, id: service.body.id });
  const serviceList = await admin.request(`${servicesPath}?page=0&size=100`);
  assert.ok(serviceList.body.content.some((item) => item.id === service.body.id));
  const updatedService = await admin.request(`${servicesPath}/${service.body.id}`, {
    method: "PUT",
    csrf: true,
    body: { name: `Phase10 service updated ${suffix}`, description: "Updated temporary service", icon: "code", displayOrder: 902, active: true },
  });
  assert.equal(updatedService.status, 200);
  assert.equal(updatedService.body.name, `Phase10 service updated ${suffix}`);

  const experiencesPath = "/api/admin/experiences";
  const experience = await admin.request(experiencesPath, {
    method: "POST",
    csrf: true,
    body: {
      company: `Phase10 ${suffix}`,
      position: "Integration test",
      description: "Temporary experience",
      startDate: "2025-01-01",
      current: false,
      displayOrder: 901,
    },
  });
  assert.equal(experience.status, 201);
  created.push({ path: experiencesPath, id: experience.body.id });
  const experienceList = await admin.request(experiencesPath);
  assert.ok(experienceList.body.some((item) => item.id === experience.body.id));
  const updatedExperience = await admin.request(`${experiencesPath}/${experience.body.id}`, {
    method: "PUT",
    csrf: true,
    body: {
      company: `Phase10 updated ${suffix}`,
      position: "Integration test updated",
      description: "Updated temporary experience",
      startDate: "2025-02-01",
      current: false,
      displayOrder: 902,
    },
  });
  assert.equal(updatedExperience.status, 200);
  assert.equal(updatedExperience.body.company, `Phase10 updated ${suffix}`);

  const projectsPath = "/api/admin/projects";
  const project = await admin.request(projectsPath, {
    method: "POST",
    csrf: true,
    body: {
      title: `Phase10 project ${suffix}`,
      description: "Temporary project",
      detailedDescription: "Project persistence validation.",
      category: "Backend",
      featured: true,
      displayOrder: 901,
      active: true,
      technologyIds: [technology.body.id],
    },
  });
  assert.equal(project.status, 201);
  created.push({ path: projectsPath, id: project.body.id });
  const projectList = await admin.request(`${projectsPath}?page=0&size=100`);
  assert.ok(projectList.body.content.some((item) => item.id === project.body.id));
  const updatedProject = await admin.request(`${projectsPath}/${project.body.id}`, {
    method: "PUT",
    csrf: true,
    body: {
      title: `Phase10 project updated ${suffix}`,
      description: "Updated temporary project",
      detailedDescription: "Updated persistence validation.",
      category: "Backend",
      featured: false,
      displayOrder: 902,
      active: true,
      technologyIds: [technology.body.id],
    },
  });
  assert.equal(updatedProject.status, 200);
  assert.equal(updatedProject.body.title, `Phase10 project updated ${suffix}`);

  const profile = await admin.request("/api/public/profile");
  assert.equal(profile.status, 200);
  originalProfile = {
    companyName: profile.body.companyName,
    slogan: profile.body.slogan,
    description: profile.body.description,
    about: profile.body.about,
    email: profile.body.email,
    phone: profile.body.phone,
    linkedinUrl: profile.body.linkedinUrl,
    githubUrl: profile.body.githubUrl,
    logoUrl: profile.body.logoUrl,
  };
  const updatedProfile = await admin.request("/api/admin/profile", {
    method: "PUT",
    csrf: true,
    body: { ...originalProfile, companyName: `BRAGANÇA TECH ${suffix}` },
  });
  assert.equal(updatedProfile.status, 200);
  assert.equal((await admin.request("/api/public/profile")).body.companyName, `BRAGANÇA TECH ${suffix}`);
});
