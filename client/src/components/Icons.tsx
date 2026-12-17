import {
  Briefcase,
  Building2,
  Code2,
  Globe2,
  Scissors,
  Sprout,
} from 'lucide-react';
import type { BusinessDivision } from '../types';

export function DivisionIcon({
  iconKey,
  size = 24,
}: {
  iconKey: BusinessDivision['iconKey'] | string;
  size?: number;
}) {
  switch (iconKey) {
    case 'code':
      return <Code2 size={size} />;
    case 'scissors':
      return <Scissors size={size} />;
    case 'sprout':
      return <Sprout size={size} />;
    case 'briefcase':
      return <Briefcase size={size} />;
    case 'globe':
      return <Globe2 size={size} />;
    default:
      return <Building2 size={size} />;
  }
}

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active',
  NEW: 'New',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
};

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === 'ACTIVE' || status === 'RESOLVED'
      ? 'badge-success'
      : status === 'IN_PROGRESS'
        ? 'badge-info'
        : 'badge-gold';

  return (
    <span className={`status-badge ${tone}`}>
      {STATUS_LABELS[status] || 'Active'}
    </span>
  );
}
