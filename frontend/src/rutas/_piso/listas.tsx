import { createFileRoute } from '@tanstack/react-router';
import { PaginaListas } from '@/listas/ui/PaginaListas';

export const Route = createFileRoute('/_piso/listas')({ component: PaginaListas });
