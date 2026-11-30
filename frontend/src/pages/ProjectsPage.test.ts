import { describe, expect, it } from 'vitest'
import { filterProjects } from '../utils/filterProjects'
import type { Project } from '../types/api'

const projects: Project[] = [
  {
    id: 1,
    title: 'Portal A',
    description: 'Portal institucional',
    detailedDescription: null,
    imageUrl: null,
    githubUrl: null,
    demoUrl: null,
    category: 'Web',
    featured: false,
    displayOrder: 1,
    active: true,
    technologies: [
      { id: 1, name: 'React', category: 'Frontend', icon: null, displayOrder: 1, active: true },
    ],
  },
  {
    id: 2,
    title: 'API B',
    description: 'API de integração',
    detailedDescription: null,
    imageUrl: null,
    githubUrl: null,
    demoUrl: null,
    category: 'Backend',
    featured: false,
    displayOrder: 2,
    active: true,
    technologies: [
      { id: 2, name: 'Java', category: 'Backend', icon: null, displayOrder: 1, active: true },
    ],
  },
]

describe('filterProjects', () => {
  it('combines category and technology filters', () => {
    expect(filterProjects(projects, 'Web', 1).map(({ id }) => id)).toEqual([1])
    expect(filterProjects(projects, 'Web', 2)).toEqual([])
  })

  it('returns all projects when no filters are selected', () => {
    expect(filterProjects(projects, 'all', null)).toEqual(projects)
  })
})
