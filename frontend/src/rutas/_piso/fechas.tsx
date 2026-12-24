import { createFileRoute } from '@tanstack/react-router';
import { PaginaFechas } from '@/agenda/ui/PaginaFechas';

export const Route = createFileRoute('/_piso/fechas')({ component: PaginaFechas });
