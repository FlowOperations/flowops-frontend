export enum TipoUsuario {
  COORDENADOR = 'COORDENADOR',
  GESTOR_PROJETOS = 'GESTOR_PROJETOS',
  COLABORADOR = 'COLABORADOR',
}

export const TIPOS_USUARIO = [
  { value: TipoUsuario.COORDENADOR, label: 'Coordenador', papel: 'COORDENADOR' },
  { value: TipoUsuario.GESTOR_PROJETOS, label: 'Gestor de projetos', papel: 'GESTOR' },
  { value: TipoUsuario.COLABORADOR, label: 'Colaborador', papel: 'FUNCIONARIO' },
] as const;

export function nomePapel(papel: string): string {
  return TIPOS_USUARIO.find((tipo) => tipo.papel === papel)?.label ?? papel;
}
