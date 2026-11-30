import type { Project } from '../types/api'

export function filterProjects(
  projects: Project[],
  category: string,
  technologyId: number | null,
): Project[] {
  return projects.filter((project) => {
    const matchesCategory = category === 'all' || project.category === category
    const matchesTechnology = technologyId === null
      || project.technologies.some((technology) => technology.id === technologyId)
    return matchesCategory && matchesTechnology
  })
}
