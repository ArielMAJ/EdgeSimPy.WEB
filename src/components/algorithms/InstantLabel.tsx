import { useTranslation } from "react-i18next";
import { Icon, Label, Row } from "@/components/ui";
import type { Algorithm } from "@/lib/api";

/** Next to an instant algorithm. Nothing for the others. */
export function InstantLabel({
  of: { name, isInstant },
  withTip = true,
}: {
  of: Algorithm;
  /** Not inside something that is pressed, as the tip is a button too */
  withTip?: boolean;
}) {
  const { t } = useTranslation();
  if (!isInstant) return null;
  // The word begins the same in every language here
  const isInTheName = name.toLowerCase().includes("instant");
  return (
    <Row gap={5}>
      <Icon name="zap" size={12} />
      <Label
        kind="small"
        tone="muted"
        numberOfLines={1}
        // Screen readers would say it twice
        aria-hidden={isInTheName}
        tip={withTip ? "instant" : undefined}
      >
        {t("algorithms.instant")}
      </Label>
    </Row>
  );
}
