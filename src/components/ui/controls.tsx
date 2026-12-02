import {
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from "react";
import { X } from "lucide-react";

export function Pill({
  children,
  className = "",
  primary = false,
  flat = false,
  panel = false,
  onClickCapture,
  onDragStart,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  primary?: boolean;
  flat?: boolean;
  panel?: boolean;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const dragged = useRef(false);
  const finish = () => {
    const element = surface.current;
    if (!element) return;
    start.current = null;
    element.classList.remove("is-pressed", "pill--dragging");
    element.style.transform = "";
    element.style.setProperty("--glow-opacity", "0");
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (
      event.button !== 0 ||
      (event.target as HTMLElement).closest(":disabled") ||
      (event.target as HTMLElement).closest(".pill") !== event.currentTarget
    )
      return;
    const element = event.currentTarget;
    dragged.current = false;
    start.current = {
      x: event.clientX,
      y: event.clientY,
      pointer: event.pointerId,
    };
    const trigger = (event.target as HTMLElement).closest<HTMLElement>(
      "button, a",
    );
    trigger?.setPointerCapture(event.pointerId);
    element.classList.add("is-pressed");
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--glow-x", `${event.clientX - rect.left}px`);
    element.style.setProperty("--glow-y", `${event.clientY - rect.top}px`);
    element.style.setProperty("--glow-opacity", "1");
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current || start.current.pointer !== event.pointerId) return;
    const element = event.currentTarget;
    const deltaX = event.clientX - start.current.x;
    const deltaY = event.clientY - start.current.y;
    if (deltaX * deltaX + deltaY * deltaY > 64) dragged.current = true;
    const offsetX =
      Math.sign(deltaX) * 6 * (1 - 1 / (1 + Math.abs(deltaX) / 80));
    const offsetY =
      Math.sign(deltaY) * 6 * (1 - 1 / (1 + Math.abs(deltaY) / 80));
    const scale =
      Number(getComputedStyle(element).getPropertyValue("--pill-drag-scale")) ||
      0.08;
    element.classList.add("pill--dragging");
    element.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${1 + scale / (1 + Math.abs(deltaY) / 120)}, ${1 + scale / (1 + Math.abs(deltaX) / 120)})`;
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--glow-x", `${event.clientX - rect.left}px`);
    element.style.setProperty("--glow-y", `${event.clientY - rect.top}px`);
  };
  return (
    <div
      {...props}
      ref={surface}
      className={`pill ${primary ? "pill--primary" : ""} ${flat ? "pill--flat" : ""} ${panel ? "pill--panel" : ""} ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onDragStart={(event) => {
        event.preventDefault();
        onDragStart?.(event);
      }}
      onClickCapture={(event) => {
        if (dragged.current && event.detail > 0) {
          dragged.current = false;
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(event);
      }}
    >
      <span className="pill__bg-layer" aria-hidden="true">
        <span className="pill__glow" />
      </span>
      {children}
    </div>
  );
}

type SharedButtonProps = {
  primary?: boolean;
  flat?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
};
type ButtonProps = SharedButtonProps &
  (
    | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
    | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  );

export function Button({
  primary,
  flat,
  icon,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const content = (
    <>
      {icon && (
        <span className="btn__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children && <span className="btn__text">{children}</span>}
    </>
  );
  return (
    <Pill primary={primary} flat={flat} className={className}>
      {"href" in props && props.href ? (
        <a
          {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}
          draggable={false}
          className={`btn ${!children ? "btn--icon-only" : ""}`}
        >
          {content}
        </a>
      ) : (
        <button
          type="button"
          {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
          className={`btn ${!children ? "btn--icon-only" : ""}`}
        >
          {content}
        </button>
      )}
    </Pill>
  );
}

type NavButtonProps = (
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: never })
  | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
) & { active?: boolean };

export function NavButton({
  active = false,
  children,
  className = "",
  ...props
}: NavButtonProps) {
  const classes = `nav-btn ${active ? "nav-btn--active" : ""} ${className}`;
  if ("href" in props && props.href) {
    return (
      <a
        {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}
        draggable={false}
        className={classes}
      >
        {children}
      </a>
    );
  }
  return (
    <button
      type="button"
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
      className={classes}
    >
      {children}
    </button>
  );
}

export type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  closeLabel: string;
  className?: string;
  ariaDescribedBy?: string;
};

export function Modal({
  title,
  children,
  onClose,
  closeLabel,
  className = "",
  ariaDescribedBy,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [closing, setClosing] = useState(false);
  const titleId = useId();
  const requestClose = () => {
    if (closeTimer.current !== null) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 220);
  };
  const finishClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    onClose();
  };
  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      element?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={`modal ${closing ? "modal--closing" : ""} ${className}`}
      aria-labelledby={titleId}
      aria-describedby={ariaDescribedBy}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && event.animationName === "modal-out") finishClose();
      }}
    >
      <div className="modal__card">
        <div className="modal__topbar">
          <span className="size-10" />
          <h2 id={titleId}>{title}</h2>
          <Button
            flat
            icon={<X size={20} />}
            aria-label={closeLabel}
            onClick={requestClose}
          />
        </div>
        <div className="modal__content">{children}</div>
      </div>
    </dialog>
  );
}

export function Window(props: ModalProps) {
  return (
    <Modal
      {...props}
      className={`modal--panel ${props.className ?? ""}`.trim()}
    />
  );
}

export function Art({
  name,
  width,
  height,
  className = "",
  alt = "",
  style,
}: {
  name: string;
  width?: number;
  height?: number;
  className?: string;
  alt?: string;
  style?: CSSProperties;
}) {
  return (
    <img
      src={`/images/design/${name}`}
      width={width}
      height={height}
      className={className}
      alt={alt}
      style={style}
      loading="lazy"
      draggable="false"
    />
  );
}
