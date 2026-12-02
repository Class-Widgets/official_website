import { useId } from "react";
import { useCopy } from "../lib/copy";
import { Button, Modal } from "./ui/controls";

export function ExternalLinkDialog({
  href,
  title,
  siteTitle,
  description,
  onClose,
  confirmLabel,
  cancelLabel,
  closeLabel,
}: {
  href: string;
  title?: string;
  siteTitle?: string;
  description?: string;
  onClose: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  closeLabel?: string;
}) {
  const { copy } = useCopy();
  const descriptionId = useId();
  return (
    <Modal
      title={title ?? copy.externalLinkTitle}
      closeLabel={closeLabel ?? copy.close}
      onClose={onClose}
      className="modal--external-link"
      ariaDescribedBy={descriptionId}
    >
      <div id={descriptionId} className="external-link-dialog__body">
        {siteTitle && <p className="external-link-dialog__site">{siteTitle}</p>}
        <p className="external-link-dialog__message">
          {description ?? copy.externalLinkDescription}
        </p>
      </div>
      <div className="external-link-dialog__actions">
        <Button
          flat
          className="external-link-dialog__action"
          onClick={onClose}
        >
          {cancelLabel ?? copy.cancel}
        </Button>
        <Button
          primary
          className="external-link-dialog__action"
          href={href}
          target="_blank"
          rel="noreferrer"
          data-external-dialog="false"
          onClick={onClose}
        >
          {confirmLabel ?? copy.continueAction}
        </Button>
      </div>
    </Modal>
  );
}
