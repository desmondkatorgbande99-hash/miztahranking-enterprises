import {
  ClipboardCheck,
  FlaskConical,
  Leaf,
  Package,
  Sprout,
  Tractor,
  Wheat,
} from 'lucide-react';
import type { AgriDepartment } from '../data/departments';

export function DeptIcon({
  iconKey,
  size = 20,
}: {
  iconKey: AgriDepartment['iconKey'] | string;
  size?: number;
}) {
  switch (iconKey) {
    case 'poultry':
      return <Leaf size={size} />;
    case 'chemicals':
      return <FlaskConical size={size} />;
    case 'machinery':
      return <Tractor size={size} />;
    case 'produce':
      return <Wheat size={size} />;
    case 'farming':
      return <Sprout size={size} />;
    case 'processing':
      return <Package size={size} />;
    default:
      return <ClipboardCheck size={size} />;
  }
}
