import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { Button, Pill } from "./controls";

type MenuState = "closed" | "opening" | "open" | "closing";

type DropdownOption<T extends string> = {
  value: T;
  label: string;
  lang?: string;
};

type DropdownContentProps<T extends string> =
  | {
      value: T;
      options: readonly DropdownOption<T>[];
      onChange: (value: T) => void;
      menuContent?: never;
    }
  | { menuContent: ReactNode; value?: never; options?: never; onChange?: never };

export function Dropdown<T extends string = string>({
  value,
  options,
  onChange,
  label,
  triggerLabel,
  children,
  icon,
  flat = false,
  align = "end",
  role = "menu",
  className = "",
  triggerClassName = "",
  menuClassName = "",
  menuFooter,
  menuContent,
}: DropdownContentProps<T> & {
  label: string;
  triggerLabel: string;
  children?: ReactNode;
  icon?: ReactNode;
  flat?: boolean;
  align?: "start" | "end" | "center";
  role?: "menu" | "listbox";
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  menuFooter?: ReactNode;
}) {
  const [state, setState] = useState<MenuState>("closed");
  const [portalHost, setPortalHost] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const keepOpenWhileNavigating = useRef(false);
  const keepOpenTimer = useRef<number | null>(null);
  const initialFocus = useRef<"selected" | "first" | "last">("selected");
  const menuId = useId();
  const expanded = state === "opening" || state === "open";

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (root) setPortalHost(root.closest("dialog") ?? document.body);
  }, []);

  const close = useCallback(
    (restoreFocus = false) => {
      if (state === "closed" || state === "closing") return;
      keepOpenWhileNavigating.current = false;
      if (keepOpenTimer.current !== null) {
        window.clearTimeout(keepOpenTimer.current);
        keepOpenTimer.current = null;
      }
      const trigger = rootRef.current?.querySelector<HTMLElement>(".dropdown-trigger");
      trigger?.classList.remove("is-trigger-hidden");
      if (restoreFocus) trigger?.querySelector("button")?.focus({ preventScroll: true });
      setState("closing");
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      closeTimer.current = window.setTimeout(() => {
        menuRef.current?.hidePopover();
        for (const property of ["--move-x", "--move-y", "--scale-x", "--scale-y"]) {
          trigger?.style.removeProperty(property);
        }
        closeTimer.current = null;
        setState("closed");
      }, 180);
    },
    [state],
  );

  const keepOpenForNavigation = useCallback((link: Element) => {
    if (!link.closest("[data-menu-keep-open]")) return false;
    keepOpenWhileNavigating.current = true;
    if (keepOpenTimer.current !== null) window.clearTimeout(keepOpenTimer.current);
    keepOpenTimer.current = window.setTimeout(() => {
      keepOpenWhileNavigating.current = false;
      keepOpenTimer.current = null;
    }, 1000);
    return true;
  }, []);

  useLayoutEffect(() => {
    if (state !== "opening" && state !== "open") return;
    const menu = menuRef.current;
    const trigger = rootRef.current?.querySelector<HTMLElement>(".dropdown-trigger");
    if (!menu || !trigger) return;

    // The native top layer escapes transformed/clipped ancestors. The menu is
    // portaled into the owning dialog (or body) so React continues handling events.
    if (!menu.matches(":popover-open")) menu.showPopover();
    const layout = () => {
      // Pill press/drag and opening animations must not affect measurements.
      const saved = ["transform", "transition"].map((property) => ({
        property,
        value: trigger.style.getPropertyValue(property),
        priority: trigger.style.getPropertyPriority(property),
      }));
      trigger.style.setProperty("transition", "none", "important");
      trigger.style.setProperty("transform", "none", "important");
      const rect = trigger.getBoundingClientRect();
      for (const { property, value: previous, priority } of saved) {
        if (previous) trigger.style.setProperty(property, previous, priority);
        else trigger.style.removeProperty(property);
      }

      const viewport = window.visualViewport;
      const padding = 8;
      const minLeft = (viewport?.offsetLeft ?? 0) + padding;
      const minTop = (viewport?.offsetTop ?? 0) + padding;
      const maxRight =
        (viewport?.offsetLeft ?? 0) + (viewport?.width ?? window.innerWidth) - padding;
      const maxBottom =
        (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight) - padding;
      menu.style.maxWidth = `${Math.max(0, maxRight - minLeft)}px`;
      menu.style.setProperty("--menu-max-height", `${Math.max(0, maxBottom - minTop)}px`);
      const width = menu.offsetWidth;
      const height = menu.offsetHeight;
      const left = Math.max(
        minLeft,
        Math.min(
          align === "start"
            ? rect.left
            : align === "center"
              ? rect.left + (rect.width - width) / 2
              : rect.right - width,
          maxRight - width,
        ),
      );
      // Match the reference Menu: expand in place, aligned to the trigger top.
      const top = Math.max(minTop, Math.min(rect.top, maxBottom - height));
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
      menu.style.setProperty("--origin-x", `${centerX - left}px`);
      menu.style.setProperty("--origin-y", `${centerY - top}px`);
      trigger.style.setProperty("--move-x", `${left + width / 2 - centerX}px`);
      trigger.style.setProperty("--move-y", `${top + height / 2 - centerY}px`);
      trigger.style.setProperty("--scale-x", String(width / (rect.width || 1)));
      trigger.style.setProperty("--scale-y", String(height / (rect.height || 1)));
    };
    layout();
    trigger.classList.add("is-trigger-hidden");
    let secondFrame = 0;
    const firstFrame =
      state === "opening"
        ? requestAnimationFrame(() => {
            secondFrame = requestAnimationFrame(() => {
              setState("open");
              const items = Array.from(
                menu.querySelectorAll<HTMLElement>(
                  '[role="menuitemradio"], [role="menuitem"], [role="option"]',
                ),
              );
              const selected = menu.querySelector<HTMLButtonElement>(
                "[aria-checked=true], [aria-selected=true]",
              );
              const target =
                initialFocus.current === "first"
                  ? items[0]
                  : initialFocus.current === "last"
                    ? items[items.length - 1]
                    : (selected ?? items[0]);
              target?.focus({ preventScroll: true });
            });
          })
        : 0;
    const observer = new ResizeObserver(layout);
    observer.observe(menu);
    observer.observe(trigger);
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      observer.disconnect();
    };
  }, [align, state]);

  useEffect(() => {
    if (!expanded) return;
    const onOutside = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) close();
    };
    const onViewportChange = () => close();
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && menuRef.current?.contains(event.target)) return;
      if (keepOpenWhileNavigating.current) return;
      close();
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onViewportChange);
    window.visualViewport?.addEventListener("resize", onViewportChange);
    window.visualViewport?.addEventListener("scroll", onViewportChange);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onViewportChange);
      window.visualViewport?.removeEventListener("resize", onViewportChange);
      window.visualViewport?.removeEventListener("scroll", onViewportChange);
    };
  }, [close, expanded]);

  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      if (keepOpenTimer.current !== null) window.clearTimeout(keepOpenTimer.current);
    },
    [],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if (event.key === "Tab" && expanded) {
      // Restore the trigger before the browser advances to the next control.
      close(true);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (state === "closed") {
        initialFocus.current =
          event.key === "Home" ? "first" : event.key === "End" ? "last" : "selected";
        setState("opening");
      } else if (state === "open") {
        const items = Array.from(
          menuRef.current?.querySelectorAll<HTMLElement>(
            '[role="menuitemradio"], [role="menuitem"], [role="option"]',
          ) ?? [],
        );
        const index = items.indexOf(document.activeElement as HTMLElement);
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
      }
    }
  };

  const menu = (
    <div
      id={menuId}
      ref={menuRef}
      popover="manual"
      className={`dropdown-menu ${menuClassName} ${state === "open" ? "is-open" : ""} ${state === "closing" ? "menu--closing" : ""}`}
      role={role}
      aria-label={label}
      aria-hidden={!expanded}
      inert={!expanded}
    >
      <Pill panel>
        <div className="menu-content">
          {menuContent ? (
            <div
              onPointerDown={(event) => {
                const link = (event.target as HTMLElement).closest("a");
                if (link) keepOpenForNavigation(link);
              }}
              onClick={(event) => {
                const link = (event.target as HTMLElement).closest("a");
                if (link && keepOpenForNavigation(link)) return;
                if (link) close(true);
              }}
            >
              {menuContent}
            </div>
          ) : (
            <div className="menu-list">
              {options?.map((option) => (
                <button
                  type="button"
                  role={role === "menu" ? "menuitemradio" : "option"}
                  aria-checked={role === "menu" ? value === option.value : undefined}
                  aria-selected={role === "listbox" ? value === option.value : undefined}
                  tabIndex={-1}
                  key={option.value}
                  lang={option.lang}
                  onClick={() => {
                    onChange?.(option.value);
                    close(true);
                  }}
                >
                  <span>{option.label}</span>
                  {value === option.value && <Check size={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
          {menuFooter && (
            <>
              <div className="menu-separator" role="separator" />
              <div className="menu-footer" onClick={() => close()}>
                {menuFooter}
              </div>
            </>
          )}
        </div>
      </Pill>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`dropdown-anchor ${className}`}
      data-menu-open={expanded}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        const target = event.relatedTarget;
        if (keepOpenWhileNavigating.current) return;
        if (!event.currentTarget.contains(target) && !menuRef.current?.contains(target)) close();
      }}
    >
      <Button
        className={`dropdown-trigger ${triggerClassName}`}
        flat={flat}
        icon={icon}
        aria-label={triggerLabel}
        aria-expanded={expanded}
        aria-haspopup={role}
        aria-controls={menuId}
        onClick={() => {
          if (state === "closed") {
            initialFocus.current = "selected";
            setState("opening");
          } else if (expanded) close(true);
        }}
      >
        {children}
      </Button>
      {portalHost ? createPortal(menu, portalHost) : menu}
    </div>
  );
}
