export interface Project {
  id: number;
  title: string;
  idea: string;
  screenplay?: string;
  characters?: string;
  productionPlan?: string;
  createdAt: string;
}

export interface CreateProjectRequest {
  title: string;
  idea: string;
}
