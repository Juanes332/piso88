import { createFileRoute } from '@tanstack/react-router';
import { PaginaSistema } from '@/sistema/ui/PaginaSistema';

export const Route = createFileRoute('/_piso/sistema')({ component: PaginaSistema });
