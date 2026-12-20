import {
  Atom,
  Binary,
  Boxes,
  Braces,
  Cloud,
  Container,
  Cpu,
  Cylinder,
  Database,
  FileCode2,
  GitBranch,
  HardDrive,
  Hash,
  LayoutTemplate,
  Layers,
  Network,
  Server,
  Shield,
  Ship,
  Table2,
  Terminal,
  Workflow,
} from 'lucide-react'
import type { LucideProps } from 'lucide-react'

const icons: Record<string, React.ComponentType<LucideProps>> = {
  atom: Atom,
  binary: Binary,
  boxes: Boxes,
  braces: Braces,
  cloud: Cloud,
  container: Container,
  cpu: Cpu,
  cylinder: Cylinder,
  database: Database,
  'file-code': FileCode2,
  'git-branch': GitBranch,
  'hard-drive': HardDrive,
  hash: Hash,
  layers: Layers,
  layout: LayoutTemplate,
  network: Network,
  server: Server,
  shield: Shield,
  ship: Ship,
  table: Table2,
  terminal: Terminal,
  workflow: Workflow,
}

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name] ?? Boxes
  return <Icon {...props} />
}
