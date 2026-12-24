import { createFileRoute } from '@tanstack/react-router';
import { PaginaMetas } from '@/metas/ui/PaginaMetas';

export const Route = createFileRoute('/_piso/metas')({ component: PaginaMetas });
