import { useEffect } from "react";
import  "../css/toast.css";
import { CheckIcon, OctagonAlertIcon, ShieldAlert } from "lucide-react";


type ToastProps = {
  variant?: "success" | "danger" | "warning";
  children: React.ReactNode;
  duration?: number; // tiempo en ms
  onClose: () => void;
};

export default function Toast({
  variant = "success",
  children,
  duration = 3000,
  onClose,
}: ToastProps) {

  const icons = {
  success: <CheckIcon />,
  danger: <ShieldAlert />,
  warning: <OctagonAlertIcon />,
};

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={`toast toast-${variant}`} role="alert" aria-live="assertive">
      <div className="toast-icon">{icons[variant]}</div>
      <div className="toast-message">{children}</div>
    </div>
  );
}
