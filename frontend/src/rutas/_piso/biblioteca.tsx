import { createFileRoute } from '@tanstack/react-router';
import { PaginaBiblioteca } from '@/biblioteca/ui/PaginaBiblioteca';

export const Route = createFileRoute('/_piso/biblioteca')({ component: PaginaBiblioteca });
