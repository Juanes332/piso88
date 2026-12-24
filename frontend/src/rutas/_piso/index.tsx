import { createFileRoute } from '@tanstack/react-router';
import { PaginaHoy } from '@/hoy/ui/PaginaHoy';

export const Route = createFileRoute('/_piso/')({ component: PaginaHoy });
