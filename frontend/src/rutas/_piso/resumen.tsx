import { createFileRoute } from '@tanstack/react-router';
import { PaginaResumen } from '@/resumen/ui/PaginaResumen';

export const Route = createFileRoute('/_piso/resumen')({ component: PaginaResumen });
