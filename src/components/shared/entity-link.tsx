import { Link } from "react-router-dom";

/** Module IDs that correspond to purchasable modules */
type ModuleId = "students" | "classes" | "attendance" | "grades" | "lessons" | "notes";

/**
 * Check if a module is available. Currently all modules are always available.
 * When per-module purchasing is added, this should check purchase status.
 */
function useModuleAvailable(_moduleId: ModuleId): boolean {
  return true;
}

interface EntityLinkProps {
  moduleId: ModuleId;
  to: string;
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}

/**
 * A Link wrapper that falls back to a plain <span> when the target module
 * is not available (not purchased). Currently all modules are available.
 */
export function EntityLink({ moduleId, to, children, className, onClick }: EntityLinkProps) {
  const available = useModuleAvailable(moduleId);

  if (!available) {
    return <span className={className}>{children}</span>;
  }

  return (
    <Link to={to} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
